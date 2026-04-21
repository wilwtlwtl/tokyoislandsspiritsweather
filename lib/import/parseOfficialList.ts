// ────────────────────────────────────────────────────────────
//  ステップ2: ルート1・2 データ整形ユーティリティ
//
//  公式サイト・PDFからコピーしたテキストを
//  Store 型のJSON構造に変換するクリーニング関数群。
//
//  使い方:
//    import { parseOfficialStoreText } from '@/lib/import/parseOfficialList'
//    const stores = parseOfficialStoreText(rawText, { route: 1, sourceType: 'official_gi_list' })
//
//  変換ロジックはヒューリスティックなので、
//  出力は必ず人手レビューを経てから stores.json にマージする。
// ────────────────────────────────────────────────────────────

import type { Store, DataRoute, RouteSourceType, IslandId } from '@/types/store'

// ── 入力オプション ────────────────────────────────────────────

export interface ParseOptions {
  route:        DataRoute
  sourceType:   RouteSourceType
  sourceUrl?:   string
  collectedBy?: string
  /** 変換後に全レコードへ設定するデフォルト推し島 */
  defaultFeaturedIsland?: IslandId
}

// ── パーサー内部ユーティリティ ────────────────────────────────

/** UUID v4 相当のシンプルなID生成（Node/Browser 両対応）*/
function generateId(prefix: string = 'store'): string {
  const hex = Array.from({ length: 12 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')
  return `${prefix}-${hex}`
}

/** 現在時刻を ISO 8601 で返す */
function now(): string {
  return new Date().toISOString()
}

// ── 住所パーサー ──────────────────────────────────────────────

/**
 * 住所文字列から都道府県・市区町村を抽出する。
 * 例: "東京都渋谷区恵比寿2-14-5" → { prefecture: "東京都", city: "渋谷区" }
 */
function parseAddress(address: string): {
  prefecture: string
  city:       string
  normalized: string
} {
  // 都道府県パターン
  const prefMatch = address.match(/^(東京都|北海道|(?:..?)府|(?:..?)県)/)
  const prefecture = prefMatch ? prefMatch[1] : '不明'

  // 市区町村パターン（都道府県の直後）
  const cityMatch = address
    .replace(prefecture, '')
    .match(/^((?:..?)[市区町村郡])/)
  const city = cityMatch ? cityMatch[1] : '不明'

  // 正規化（全角数字→半角、余分な空白除去）
  const normalized = address
    .replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\s+/g, ' ')
    .trim()

  return { prefecture, city, normalized }
}

// ── テキストブロック分割 ──────────────────────────────────────

/**
 * コピペテキストを店舗単位のブロックに分割する。
 *
 * 対応フォーマット:
 *   A) 各店舗が空行区切り
 *   B) 番号付きリスト（1. 店名 / 2. 店名 ...）
 *   C) 区切り線（--- や === など）
 */
function splitIntoBlocks(rawText: string): string[] {
  const text = rawText.trim()

  // B: 番号付きリスト
  if (/^\d+[\.\)、]/.test(text)) {
    return text
      .split(/(?=\d+[\.\)、])/)
      .map(b => b.trim())
      .filter(Boolean)
  }

  // C: 区切り線
  if (/^[-=＝─]{3,}/m.test(text)) {
    return text
      .split(/^[-=＝─]{3,}$/m)
      .map(b => b.trim())
      .filter(Boolean)
  }

  // A: 空行区切り（デフォルト）
  return text
    .split(/\n{2,}/)
    .map(b => b.trim())
    .filter(Boolean)
}

// ── 1ブロック → Store 変換 ────────────────────────────────────

/**
 * テキストブロック1件を Store オブジェクトに変換する。
 *
 * 抽出ルール（順番に試みる）:
 *   - 1行目 or 「店名:」ラベルを店名と見なす
 *   - 「東京都」「大阪府」等を含む行を住所と見なす
 *   - 「TEL:」「Tel.」等を含む行を電話番号と見なす
 *   - 「http」「https」を含む行をWebサイトと見なす
 *   - 「@」を含み「.」を含まない文字列をInstagram/Twitterと見なす
 */
function blockToStore(
  block:   string,
  options: ParseOptions,
  index:   number
): Store {
  const lines = block
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

  // ── 店名抽出 ──────────────────────────────────────────────
  let name = ''
  const nameLineIdx = lines.findIndex(l =>
    /^(店名|名称|施設名)\s*[:：]/.test(l)
  )
  if (nameLineIdx >= 0) {
    name = lines[nameLineIdx].replace(/^(店名|名称|施設名)\s*[:：]\s*/, '')
  } else {
    // 番号付きリストの番号を除去して先頭行を使用
    name = lines[0].replace(/^\d+[\.\)、]\s*/, '').trim()
  }

  // ── 住所抽出 ──────────────────────────────────────────────
  const addressLine = lines.find(l =>
    /東京都|大阪|京都|神奈川|埼玉|千葉|〒|\d{3}-\d{4}/.test(l) &&
    !/^TEL|^Tel|^電話/.test(l)
  )
  const rawAddress = addressLine
    ? addressLine.replace(/^住所\s*[:：]\s*/, '').trim()
    : ''
  const { prefecture, city, normalized: address } = parseAddress(rawAddress || '住所未取得（要補完）')

  // ── 電話番号抽出 ──────────────────────────────────────────
  const phoneLine = lines.find(l => /TEL|Tel|電話|℡|\d{2,4}-\d{2,4}-\d{4}/.test(l))
  const phone = phoneLine
    ? phoneLine.replace(/^(TEL|Tel|電話|℡)\s*[:：]?\s*/, '').match(/[\d-+()（）]+/)?.[0]
    : undefined

  // ── URL抽出 ───────────────────────────────────────────────
  const urlLine = lines.find(l => /https?:\/\//.test(l))
  const website = urlLine ? urlLine.match(/https?:\/\/[^\s]+/)?.[0] : undefined

  // ── SNS抽出 ───────────────────────────────────────────────
  const snsLine = lines.find(l => /@[A-Za-z0-9_.]+/.test(l) && !/https?/.test(l))
  const instagram = snsLine ? snsLine.match(/@[A-Za-z0-9_.]+/)?.[0] : undefined

  // ── 推し島抽出（テキスト内の島名マッチ）─────────────────
  const ISLAND_KEYWORDS: [string, IslandId][] = [
    ['青ヶ島', 'aogashima'], ['青酎',   'aogashima'],
    ['八丈島', 'hachijojima'],
    ['三宅島', 'miyakejima'],
    ['大島',   'oshima'],
    ['御蔵島', 'mikurajima'],
    ['神津島', 'kozushima'],
    ['新島',   'niijima'],
    ['式根島', 'shikinejima'],
    ['利島',   'toshima'],
    ['父島',   'chichijima'],
    ['母島',   'hahajima'],
  ]
  let featuredIslandId: IslandId | undefined = options.defaultFeaturedIsland
  for (const [keyword, islandId] of ISLAND_KEYWORDS) {
    if (block.includes(keyword)) {
      featuredIslandId = islandId
      break
    }
  }

  const ts = now()

  return {
    id: generateId(`store-r${options.route}`),
    name:       name || `（名称未取得 #${index + 1}）`,
    category:   'liquor_store', // デフォルト。人手で修正する
    address,
    prefecture,
    city,
    coordinates: {
      lat:      null,  // ジオコーディング待ち
      lng:      null,
      geocoded: false,
    },
    isOfficialPartner: options.route === 1,
    featuredIslandId,
    stockInfo: [],
    phone:     phone    ?? undefined,
    website:   website  ?? undefined,
    instagram: instagram ?? undefined,
    dataSource: {
      route:       options.route,
      sourceType:  options.sourceType,
      sourceUrl:   options.sourceUrl,
      collectedAt: ts,
      collectedBy: options.collectedBy ?? 'system',
      rawText:     block,
      verified:    false,
    },
    createdAt: ts,
    updatedAt: ts,
    isActive:  true,
    adminNotes: [
      '⚠ 自動変換レコード。以下を確認してください:',
      '  [ ] 店名・住所が正しいか',
      '  [ ] カテゴリ (restaurant/izakaya/bar/liquor_store) を設定',
      '  [ ] 座標補完 (geocodeStores スクリプト実行)',
      '  [ ] 在庫情報 (stockInfo) を追加',
      options.route === 1 ? '  [ ] officialCertNumber を入力' : '',
    ].filter(Boolean).join('\n'),
  }
}

// ── メイン変換関数 ────────────────────────────────────────────

/**
 * 公式サイト・PDF等からコピーしたテキストを
 * Store[] に一括変換する。
 *
 * @param rawText  コピーした生テキスト
 * @param options  収集ルート・ソース情報
 * @returns        変換済み Store[] （座標は null のまま）
 *
 * @example
 * const stores = parseOfficialStoreText(`
 *   1. 銀座 島酒の店
 *   東京都中央区銀座1-1-1
 *   TEL: 03-1234-5678
 *   https://example.jp
 *
 *   2. 渋谷 島酒バー
 *   東京都渋谷区道玄坂2-2-2
 * `, {
 *   route: 1,
 *   sourceType: 'official_gi_list',
 *   sourceUrl: 'https://gi-tokyo-shima.jp/stores',
 * })
 */
export function parseOfficialStoreText(
  rawText:  string,
  options:  ParseOptions
): Store[] {
  const blocks = splitIntoBlocks(rawText)
  return blocks.map((block, i) => blockToStore(block, options, i))
}

// ── 既存 JSON へのマージユーティリティ ──────────────────────

/**
 * 変換済み Store[] を既存の StoresJsonRoot 形式にマージする。
 * 重複（同一 name + address）は追加しない。
 *
 * Node.js スクリプト（scripts/importFromText.ts）から呼び出す想定。
 */
export function mergeIntoStoresJson(
  existing: { stores: Store[]; [k: string]: unknown },
  incoming: Store[]
): { stores: Store[]; addedCount: number; skippedCount: number } {
  const existingKeys = new Set(
    existing.stores.map(s => `${s.name}|${s.address}`)
  )

  let addedCount   = 0
  let skippedCount = 0
  const merged = [...existing.stores]

  for (const store of incoming) {
    const key = `${store.name}|${store.address}`
    if (existingKeys.has(key)) {
      skippedCount++
      console.warn(`[merge] スキップ（重複）: ${store.name}`)
    } else {
      merged.push(store)
      existingKeys.add(key)
      addedCount++
    }
  }

  return { stores: merged, addedCount, skippedCount }
}

// ── 座標補完プレースホルダー一覧 ─────────────────────────────

/**
 * 座標未補完のレコードを一覧する（ジオコーディング実行前の確認用）。
 */
export function listUngeocoded(stores: Store[]): {
  id: string
  name: string
  address: string
}[] {
  return stores
    .filter(s => !s.coordinates.geocoded)
    .map(s => ({ id: s.id, name: s.name, address: s.address }))
}
