'use client'

// ────────────────────────────────────────────────────────────
//  useTrafficStatus — 運航情報をライブ取得するフック
//
//  /api/traffic を叩き、Island[] の operations.status を
//  ライブデータで上書きした配列を返す。
//  取得失敗時は静的な ISLANDS データをそのまま返す。
// ────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import type { Island } from '@/types'
import type { IslandTrafficStatus } from '@/lib/trafficScraper'

interface UseTrafficStatusResult {
  islands:     Island[]
  loading:     boolean
  error:       string | null
  lastUpdated: string | null
  isLive:      boolean
}

export function useTrafficStatus(baseIslands: Island[]): UseTrafficStatusResult {
  const [liveStatuses, setLiveStatuses] = useState<IslandTrafficStatus[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState<string | null>(null)
  const [lastUpdated,  setLastUpdated]  = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/traffic')
      .then(r => r.json())
      .then((data: { ok: boolean; statuses: IslandTrafficStatus[]; fetchedAt: string; error?: string }) => {
        if (data.ok && data.statuses.length > 0) {
          setLiveStatuses(data.statuses)
          setLastUpdated(data.fetchedAt)
        } else {
          setError(data.error ?? '取得できませんでした')
        }
      })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false))
  }, [])

  // ライブデータで islands の operations を上書き
  const islands: Island[] = baseIslands.map(island => {
    const live = liveStatuses.find(s => s.islandId === island.id)
    if (!live) return island

    return {
      ...island,
      operations: {
        ...island.operations,
        status: live.status === 'unknown' ? island.operations.status : live.status,
        reason: live.reason ?? island.operations.reason,
      },
    }
  })

  return {
    islands,
    loading,
    error,
    lastUpdated,
    isLive: liveStatuses.length > 0,
  }
}
