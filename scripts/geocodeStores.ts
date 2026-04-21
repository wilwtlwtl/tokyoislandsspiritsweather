#!/usr/bin/env npx ts-node
// ────────────────────────────────────────────────────────────
//  geocodeStores.ts — 座標一括補完スクリプト
//
//  stores.json の coordinates.geocoded === false なレコードを
//  Nominatim (無料・APIキー不要) でジオコーディングし、
//  結果を stores.json に書き戻す。
//
//  実行方法:
//    npx ts-node scripts/geocodeStores.ts
//    npx ts-node scripts/geocodeStores.ts --dry-run   # 書き込まず結果だけ表示
//    npx ts-node scripts/geocodeStores.ts --provider google  # Google Maps使用
//
//  Nominatim 利用規約:
//    - 1秒に1リクエスト以下 (スクリプト内で自動スロットリング)
//    - User-Agent に連絡先を含めること (NOMINATIM_USER_AGENT 環境変数で設定)
//
//  Google Maps 利用時:
//    - GOOGLE_MAPS_API_KEY 環境変数に APIキーを設定
// ────────────────────────────────────────────────────────────

import * as fs   from 'fs'
import * as path from 'path'
import * as https from 'https'

// ── 定数・設定 ────────────────────────────────────────────────

const STORES_JSON_PATH = path.resolve(__dirname, '../data/stores.json')

/** Nominatim の利用規約上、最低1秒のインターバルが必要 */
const NOMINATIM_INTERVAL_MS = 1200

const NOMINATIM_USER_AGENT =
  process.env.NOMINATIM_USER_AGENT ??
  'brew-roots-geocoder/1.0 (contact@example.com)'

const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY ?? ''

// ── 型定義 ────────────────────────────────────────────────────

interface Coordinates {
  lat:        number | null
  lng:        number | null
  geocoded:   boolean
  geocodedAt?: string
  geocoder?:  string
}

interface Store {
  id:          string
  name:        string
  address:     string
  coordinates: Coordinates
  adminNotes?: string
  updatedAt:   string
  [key: string]: unknown
}

interface StoresJson {
  schemaVersion: string
  lastUpdated:   string
  totalCount:    number
  stores:        Store[]
}

interface GeocodeResult {
  lat:      number
  lng:      number
  display:  string
  provider: string
}

// ── HTTP GET ユーティリティ ───────────────────────────────────

function httpGet(url: string, headers: Record<string, string> = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers }, res => {
      let body = ''
      res.on('data', chunk => (body += chunk))
      res.on('end', () => resolve(body))
    })
    req.on('error', reject)
    req.setTimeout(10000, () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
  })
}

/** 指定ミリ秒スリープ */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// ── Nominatim ジオコーダー ────────────────────────────────────

async function geocodeNominatim(address: string): Promise<GeocodeResult | null> {
  const encoded = encodeURIComponent(address)
  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?q=${encoded}&format=json&limit=1&addressdetails=0`

  try {
    const body = await httpGet(url, {
      'User-Agent': NOMINATIM_USER_AGENT,
      'Accept-Language': 'ja,en',
    })
    const results: Array<{ lat: string; lon: string; display_name: string }> =
      JSON.parse(body)

    if (!results.length) return null

    return {
      lat:      parseFloat(results[0].lat),
      lng:      parseFloat(results[0].lon),
      display:  results[0].display_name,
      provider: 'nominatim',
    }
  } catch (e) {
    console.error(`  [Nominatim] エラー: ${(e as Error).message}`)
    return null
  }
}

// ── Google Maps ジオコーダー ──────────────────────────────────

async function geocodeGoogle(address: string): Promise<GeocodeResult | null> {
  if (!GOOGLE_API_KEY) {
    console.error('  [Google] GOOGLE_MAPS_API_KEY が設定されていません')
    return null
  }

  const encoded = encodeURIComponent(address)
  const url =
    `https://maps.googleapis.com/maps/api/geocode/json` +
    `?address=${encoded}&language=ja&key=${GOOGLE_API_KEY}`

  try {
    const body  = await httpGet(url)
    const json  = JSON.parse(body)

    if (json.status !== 'OK' || !json.results?.length) {
      console.warn(`  [Google] status=${json.status}: ${address}`)
      return null
    }

    const loc = json.results[0].geometry.location
    return {
      lat:      loc.lat,
      lng:      loc.lng,
      display:  json.results[0].formatted_address,
      provider: 'google',
    }
  } catch (e) {
    console.error(`  [Google] エラー: ${(e as Error).message}`)
    return null
  }
}

// ── フォールバック付きジオコード ──────────────────────────────

/**
 * 住所を段階的に短くしながらリトライする。
 * 例: "東京都杉並区X町3-14-23" → "東京都杉並区X町" → "東京都杉並区"
 */
async function geocodeWithFallback(
  store:    Store,
  provider: 'nominatim' | 'google'
): Promise<GeocodeResult | null> {
  const geocodeFn = provider === 'google' ? geocodeGoogle : geocodeNominatim

  // 1. フルアドレスで試みる
  let result = await geocodeFn(store.address)
  if (result) return result

  // 2. 番地を除いた住所で試みる（"東京都〇〇区△△2-3-4" → "東京都〇〇区△△"）
  const withoutBanchi = store.address.replace(/\d+[-－]\d+[-－]?\d*$/, '').trim()
  if (withoutBanchi !== store.address) {
    console.warn(`  ↳ フルアドレス失敗。短縮版で再試行: "${withoutBanchi}"`)
    if (provider === 'nominatim') await sleep(NOMINATIM_INTERVAL_MS)
    result = await geocodeFn(withoutBanchi)
    if (result) return result
  }

  // 3. 店名 + 都市名で試みる
  const cityFallback = `${store.name} ${store.address.split(/[区市]/)[0]}${store.address.match(/[区市]/)?.[0] ?? ''}`
  console.warn(`  ↳ 短縮版も失敗。店名+地域で再試行: "${cityFallback}"`)
  if (provider === 'nominatim') await sleep(NOMINATIM_INTERVAL_MS)
  return await geocodeFn(cityFallback)
}

// ── メイン処理 ────────────────────────────────────────────────

async function main() {
  const args     = process.argv.slice(2)
  const dryRun   = args.includes('--dry-run')
  const provider = (args.includes('--provider') &&
    args[args.indexOf('--provider') + 1] === 'google')
    ? 'google'
    : 'nominatim'

  console.log('━'.repeat(60))
  console.log('  BREW-ROOTS 座標一括補完スクリプト')
  console.log(`  プロバイダー: ${provider}`)
  console.log(`  モード: ${dryRun ? 'Dry Run（書き込みなし）' : '本番'}`)
  console.log('━'.repeat(60))

  // JSON読み込み
  const raw:  StoresJson = JSON.parse(fs.readFileSync(STORES_JSON_PATH, 'utf-8'))
  const targets = raw.stores.filter(s => !s.coordinates.geocoded)

  console.log(`\n対象: ${targets.length}件 / 全${raw.stores.length}件\n`)

  if (targets.length === 0) {
    console.log('✅ 未補完レコードはありません。')
    return
  }

  // スキップ理由が明らかなレコードを事前報告
  const skippable = targets.filter(s =>
    !s.address ||
    s.address === 'オンラインショップ' ||
    s.address === 'オンライン' ||
    s.prefecture === 'オンライン'
  )
  if (skippable.length > 0) {
    console.log(`⏩ スキップ（オンライン店舗・住所なし）: ${skippable.length}件`)
    skippable.forEach(s => console.log(`   - ${s.name}`))
    console.log()
  }

  const toGeocode = targets.filter(
    s => !skippable.find(sk => sk.id === s.id)
  )

  // ── ジオコーディングループ ──────────────────────────────────
  const results: Array<{
    store:   Store
    result:  GeocodeResult | null
    skipped: boolean
  }> = []

  for (let i = 0; i < toGeocode.length; i++) {
    const store = toGeocode[i]
    console.log(`[${i + 1}/${toGeocode.length}] ${store.name}`)
    console.log(`   住所: ${store.address}`)

    const geocoded = await geocodeWithFallback(store, provider)

    if (geocoded) {
      console.log(`   ✅ ${geocoded.lat}, ${geocoded.lng}`)
      console.log(`      (${geocoded.display.slice(0, 60)})`)
      results.push({ store, result: geocoded, skipped: false })
    } else {
      console.warn(`   ❌ ジオコーディング失敗 — 手動確認が必要`)
      results.push({ store, result: null, skipped: false })
    }

    // Nominatim レート制限遵守
    if (provider === 'nominatim' && i < toGeocode.length - 1) {
      await sleep(NOMINATIM_INTERVAL_MS)
    }
  }

  // ── 結果サマリー ───────────────────────────────────────────
  const succeeded = results.filter(r => r.result !== null).length
  const failed    = results.filter(r => r.result === null).length

  console.log('\n' + '━'.repeat(60))
  console.log(`  結果: 成功 ${succeeded}件 / 失敗 ${failed}件 / スキップ ${skippable.length}件`)
  console.log('━'.repeat(60))

  if (failed > 0) {
    console.log('\n⚠️  手動確認が必要なレコード:')
    results
      .filter(r => r.result === null)
      .forEach(r => console.log(`  - ${r.store.name} (${r.store.address})`))
  }

  if (dryRun) {
    console.log('\n[Dry Run] stores.json への書き込みをスキップしました。')
    return
  }

  // ── stores.json 更新 ──────────────────────────────────────
  const now = new Date().toISOString()

  for (const { store, result } of results) {
    const target = raw.stores.find(s => s.id === store.id)
    if (!target) continue

    if (result) {
      target.coordinates = {
        lat:        result.lat,
        lng:        result.lng,
        geocoded:   true,
        geocodedAt: now,
        geocoder:   result.provider,
      }
      // adminNotes からジオコーディング待ちの注記を削除
      if (target.adminNotes) {
        target.adminNotes = target.adminNotes
          .replace(/座標未補完。?[^\n]*/g, '')
          .replace(/座標要補完[^\n]*/g, '')
          .trim()
      }
    } else {
      // 失敗した場合は adminNotes に記録
      target.adminNotes = [
        target.adminNotes ?? '',
        `⚠️ ジオコーディング失敗 (${now}) — 手動座標入力が必要`,
      ].filter(Boolean).join('\n')
    }

    target.updatedAt = now
  }

  // スキップレコードのメモ更新
  for (const store of skippable) {
    const target = raw.stores.find(s => s.id === store.id)
    if (!target) continue
    target.adminNotes = [
      target.adminNotes ?? '',
      'オンライン店舗のため座標補完をスキップ',
    ].filter(Boolean).join('\n').trim()
  }

  raw.lastUpdated = now

  // バックアップ作成
  const backupPath = STORES_JSON_PATH.replace('.json', `.backup-${Date.now()}.json`)
  fs.copyFileSync(STORES_JSON_PATH, backupPath)
  console.log(`\n📦 バックアップ作成: ${path.basename(backupPath)}`)

  // 書き込み
  fs.writeFileSync(STORES_JSON_PATH, JSON.stringify(raw, null, 2), 'utf-8')
  console.log(`✅ stores.json を更新しました（${succeeded}件の座標を補完）`)
}

main().catch(err => {
  console.error('Fatal:', err)
  process.exit(1)
})
