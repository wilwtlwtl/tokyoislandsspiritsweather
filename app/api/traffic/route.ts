// ────────────────────────────────────────────────────────────
//  GET /api/traffic
//
//  東京都「島へのアクセス」から取得した運航情報を返す。
//  Next.js の fetch キャッシュにより30分ごとにソースを再取得。
//  エラー時は { ok: false, statuses: [] } を返す（クライアントは
//  フォールバックとして constants/islandContext.ts の静的データを使う）。
// ────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server'
import { fetchIslandTrafficStatus } from '@/lib/trafficScraper'

// Next.js Route Segment Config — 30分ごとに ISR 再検証
export const revalidate = 1800

export async function GET() {
  const result = await fetchIslandTrafficStatus()

  return NextResponse.json(result, {
    headers: {
      // ブラウザキャッシュは5分、CDNは30分
      'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=300',
    },
  })
}
