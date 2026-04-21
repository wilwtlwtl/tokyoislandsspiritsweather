// ────────────────────────────────────────────────────────────
//  trafficScraper — 東京都「島へのアクセス」運航情報スクレイパー
//
//  ソース: https://www.islandaccess.metro.tokyo.lg.jp/traffic/
//  HTML 構造:
//    <div id="Oshima" ...>
//      <div class="info__detail-title">大島</div>
//      ...
//      <div class="child_detail-status">
//        <img src="...icon_circle.svg" alt="運航">    ← 運航
//        <img src="...icon_cross.svg"  alt="欠航・運休"> ← 欠航
//        <img src="...icon_caution.svg" alt="条件付運航"> ← 条件付
//      </div>
//      ...
//    </div>
//    <div id="Toshima" ...> ... </div>
// ────────────────────────────────────────────────────────────

const SOURCE_URL = 'https://www.islandaccess.metro.tokyo.lg.jp/traffic/'
const REVALIDATE_SECONDS = 1800 // 30分

// ── 型定義 ────────────────────────────────────────────────────
export type LiveIslandStatus = 'operating' | 'cancelled' | 'delayed' | 'irregular' | 'unknown'

export interface IslandTrafficStatus {
  islandId:           string
  islandName:         string
  status:             LiveIslandStatus
  cancelledFlights:   number
  operatingFlights:   number
  conditionalFlights: number
  reason?:            string
  fetchedAt:          string
  sourceUrl:          string
}

export interface TrafficFetchResult {
  ok:        boolean
  statuses:  IslandTrafficStatus[]
  fetchedAt: string
  error?:    string
}

// ── 島ID マッピング（サイトのid属性 → 内部islandId）────────────
const SECTION_ID_MAP: Record<string, { islandId: string; islandName: string }> = {
  'Oshima':      { islandId: 'oshima',      islandName: '大島' },
  'Toshima':     { islandId: 'toshima',     islandName: '利島' },
  'Niijima':     { islandId: 'niijima',     islandName: '新島' },
  'Shikinejima': { islandId: 'shikinejima', islandName: '式根島' },
  'Kozushima':   { islandId: 'kozushima',   islandName: '神津島' },
  'Miyakejima':  { islandId: 'miyakejima',  islandName: '三宅島' },
  'Mikurashima': { islandId: 'mikurajima',  islandName: '御蔵島' },
  'Hachijojima': { islandId: 'hachijojima', islandName: '八丈島' },
  'Aogashima':   { islandId: 'aogashima',   islandName: '青ヶ島' },
  'Chichijima':  { islandId: 'chichijima',  islandName: '父島' },
  'Hahajima':    { islandId: 'hahajima',    islandName: '母島' },
}

// ── HTML パース ───────────────────────────────────────────────
function parseTrafficHtml(html: string, fetchedAt: string): IslandTrafficStatus[] {
  const results: IslandTrafficStatus[] = []

  // id="Oshima" などの div で島ごとにセクション分割
  // 例: id="Oshima" ... id="Toshima" の間が大島のセクション
  const allSectionIds = Object.keys(SECTION_ID_MAP)

  for (const sectionId of allSectionIds) {
    const island = SECTION_ID_MAP[sectionId]

    // このセクション開始位置
    const startIdx = html.indexOf(`id="${sectionId}"`)
    if (startIdx === -1) continue

    // 次のセクション開始位置（または末尾）
    let endIdx = html.length
    for (const otherId of allSectionIds) {
      if (otherId === sectionId) continue
      const pos = html.indexOf(`id="${otherId}"`, startIdx + 1)
      if (pos !== -1 && pos < endIdx) endIdx = pos
    }

    const section = html.slice(startIdx, endIdx)

    // child_detail-status 内のアイコン alt 属性だけをカウント
    // （ナビゲーションのアイコンは child_detail-status 外なので混入しない）
    const statusBlockPattern = /class="child_detail-status[^"]*">([\s\S]*?)<\/div>/g
    let blockMatch: RegExpExecArray | null

    let cancelledFlights   = 0
    let operatingFlights   = 0
    let conditionalFlights = 0
    const remarkTexts: string[] = []

    while ((blockMatch = statusBlockPattern.exec(section)) !== null) {
      const block = blockMatch[1]
      // alt 属性は島によって "テキスト" など不統一のため、SVGファイル名で判定
      if (block.includes('icon_cross.svg')) {
        cancelledFlights++
      } else if (block.includes('icon_circle.svg')) {
        operatingFlights++
      } else if (block.includes('icon_caution.svg')) {
        conditionalFlights++
      }
      // "ー"（ダッシュ）はその便のサービスなし → カウントしない
    }

    // 備考テキスト収集（ルビなし・短いもの）
    const remarkPattern = /class="remark"[^>]*>([^<]{4,40})</g
    let rm: RegExpExecArray | null
    while ((rm = remarkPattern.exec(section)) !== null) {
      remarkTexts.push(rm[1].trim())
    }

    // ステータス判定
    // 「運航便が1つでもあれば島は繋がっている」が基本方針
    const total = cancelledFlights + operatingFlights + conditionalFlights
    let status: LiveIslandStatus

    if (total === 0) {
      status = 'unknown'
    } else if (operatingFlights > 0 && cancelledFlights === 0 && conditionalFlights === 0) {
      status = 'operating'        // 全便正常運航
    } else if (operatingFlights > 0) {
      status = 'delayed'          // 運航便あり・一部欠航/条件付混在
    } else if (conditionalFlights > 0 && cancelledFlights === 0) {
      status = 'irregular'        // 条件付のみ（運航便なし）
    } else {
      status = 'cancelled'        // 運航便・条件付なし = 全便欠航
    }

    results.push({
      islandId:           island.islandId,
      islandName:         island.islandName,
      status,
      cancelledFlights,
      operatingFlights,
      conditionalFlights,
      reason:             remarkTexts[0],
      fetchedAt,
      sourceUrl:          SOURCE_URL,
    })
  }

  return results
}

// ── メイン取得関数（サーバーサイドのみ）─────────────────────
export async function fetchIslandTrafficStatus(): Promise<TrafficFetchResult> {
  const fetchedAt = new Date().toISOString()

  try {
    const res = await fetch(SOURCE_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
      headers: {
        'User-Agent':      'BREW-ROOTS/1.0 (Tokyo island sake info)',
        'Accept-Language': 'ja,ja-JP',
        'Accept':          'text/html',
      },
    })

    if (!res.ok) {
      return { ok: false, statuses: [], fetchedAt, error: `HTTP ${res.status} ${res.statusText}` }
    }

    const html     = await res.text()
    const statuses = parseTrafficHtml(html, fetchedAt)

    if (statuses.length === 0) {
      return { ok: false, statuses: [], fetchedAt, error: 'パース結果が0件。HTMLの構造が変わった可能性があります。' }
    }

    return { ok: true, statuses, fetchedAt }
  } catch (e) {
    return {
      ok:       false,
      statuses: [],
      fetchedAt,
      error:    e instanceof Error ? e.message : String(e),
    }
  }
}
