'use client'

// ────────────────────────────────────────────────────────────
//  StoreMap — Leaflet + OpenStreetMap による店舗マップ
//  完全無料・APIキー不要
//
//  Next.js App Router では Leaflet は SSR 非対応のため
//  このコンポーネントは dynamic import (ssr:false) 経由で呼ぶこと。
//  → app/page.tsx で StoreMapWrapper を使用している。
// ────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react'
import type { Map as LeafletMap } from 'leaflet'
import type { Store } from '@/types/store'

// ── 定数 ─────────────────────────────────────────────────────

/** マップ初期中心（東京駅付近）*/
const TOKYO_CENTER: [number, number] = [35.681, 139.767]
const DEFAULT_ZOOM = 11

// ── 推し島ラベル ──────────────────────────────────────────────
const ISLAND_LABEL: Record<string, string> = {
  aogashima:   '青ヶ島',
  hachijojima: '八丈島',
  miyakejima:  '三宅島',
  oshima:      '大島',
  mikurajima:  '御蔵島',
  kozushima:   '神津島',
  niijima:     '新島',
  shikinejima: '式根島',
  toshima:     '利島',
  chichijima:  '父島',
  hahajima:    '母島',
}

// ── カテゴリラベル ────────────────────────────────────────────
const CATEGORY_LABEL: Record<string, string> = {
  liquor_store: '酒販店',
  izakaya:      '居酒屋',
  bar:          'バー',
  restaurant:   '飲食店',
  online_store: 'オンライン',
  island_direct:'直販',
  hotel:        'ホテル',
}

// ── マーカーカラー設定 ────────────────────────────────────────
// Route 1 公式 → 碧（teal）  Route 2 ブログ → 琥珀（amber）
// 推し島が青ヶ島  → ゴールド
function getMarkerColor(store: Store): {
  fill: string; stroke: string; label: string
} {
  if (store.featuredIslandId === 'aogashima') {
    return { fill: '#d4a400', stroke: '#7a3a00', label: '#fff8e0' }
  }
  if (store.isOfficialPartner) {
    return { fill: '#2a7a6a', stroke: '#0d4a3a', label: '#e0f8f4' }
  }
  return { fill: '#c47a00', stroke: '#7a3a00', label: '#fff4e0' }
}

// ── SVGマーカーアイコン生成 ───────────────────────────────────
function createSvgIcon(store: Store, isCancelledHighlight = false) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const L = require('leaflet')
  const { fill, stroke } = getMarkerColor(store)
  const isAochu = store.featuredIslandId === 'aogashima'

  // 欠航ハイライト時は外側にパルスリングを追加
  const pulseRing = isCancelledHighlight ? `
    <circle cx="14" cy="13" r="13" fill="none" stroke="#d4a400" stroke-width="1.5" opacity="0.8"
      style="animation:pulse-ring 1.5s ease-in-out infinite"/>` : ''

  // 瓶形シルエットのSVGピン
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42"
      style="overflow:visible;">
      <defs>
        <filter id="glow-${store.id}">
          <feGaussianBlur stdDeviation="1.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <style>
          @keyframes pulse-ring {
            0%, 100% { opacity: 0.8; r: 13; }
            50%       { opacity: 0.2; r: 16; }
          }
        </style>
      </defs>
      ${pulseRing}
      <!-- ピン本体 -->
      <path d="M14 2 C7 2 2 7 2 13 C2 22 14 36 14 36 C14 36 26 22 26 13 C26 7 21 2 14 2Z"
        fill="${fill}" stroke="${stroke}" stroke-width="1.5" filter="url(#glow-${store.id})"/>
      <!-- 中央アイコン: 青ヶ島は二重丸、それ以外は丸 -->
      <circle cx="14" cy="13" r="${isAochu ? 5 : 4.5}" fill="white" opacity="0.9"/>
      ${isAochu ? `<circle cx="14" cy="13" r="2.5" fill="${fill}"/>` : ''}
      ${isCancelledHighlight && !isAochu ? `<text x="14" y="17" text-anchor="middle" font-size="6" fill="${fill}">!</text>` : ''}
    </svg>`

  return L.divIcon({
    html: svg,
    className: '',
    iconSize:   [32, 42],
    iconAnchor: [16, 40],
    popupAnchor:[0, -40],
  })
}

// ── ポップアップ HTML 生成 ────────────────────────────────────
function buildPopupHtml(store: Store, cancelledIslandIds: string[] = []): string {
  const { fill, label } = getMarkerColor(store)
  const routeBadge = store.isOfficialPartner
    ? `<span style="background:${fill};color:${label};padding:1px 6px;border-radius:3px;font-size:10px;font-family:monospace;">公式認定</span>`
    : `<span style="background:#7a3a00;color:#fff4e0;padding:1px 6px;border-radius:3px;font-size:10px;font-family:monospace;">Route 2</span>`

  const islandBadges = store.stockInfo
    .slice(0, 3)
    .map(s => {
      const name = ISLAND_LABEL[s.islandId] ?? s.islandId
      const lvlColor = s.stockLevel === 'rich' ? '#2a7a6a'
        : s.stockLevel === 'normal'  ? '#1a3a5c'
        : s.stockLevel === 'limited' ? '#7a3a00' : '#4a4a4a'
      return `<span style="background:${lvlColor};color:#e8eef4;padding:1px 5px;border-radius:3px;font-size:10px;margin-right:3px;">${name}</span>`
    }).join('')

  // 欠航中の島の酒バッジ
  const cancelledStockedIslands = store.stockInfo
    .filter(s => cancelledIslandIds.includes(s.islandId))
    .map(s => ISLAND_LABEL[s.islandId] ?? s.islandId)
  const cancelledBadge = cancelledStockedIslands.length > 0
    ? `<div style="background:rgba(212,164,0,0.15);border:1px solid rgba(212,164,0,0.5);border-radius:4px;padding:4px 8px;margin-top:6px;display:flex;align-items:center;gap:5px;">
        <span style="font-size:12px;">⚡</span>
        <span style="color:#d4a400;font-size:10px;font-weight:bold;">欠航中の島の酒あり</span>
        <span style="color:#c8a030;font-size:10px;">— ${cancelledStockedIslands.join('・')}</span>
       </div>`
    : ''

  const phone   = store.phone   ? `<div style="color:#8090a8;font-size:11px;margin-top:3px;">📞 ${store.phone}</div>` : ''
  const website = store.website ? `<div style="margin-top:4px;"><a href="${store.website}" target="_blank" style="color:#4ab8a0;font-size:11px;">🔗 Webサイト</a></div>` : ''
  const comment = store.featuredIslandComment
    ? `<div style="color:#c8d4e0;font-size:11px;margin-top:5px;line-height:1.5;border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">${store.featuredIslandComment}</div>`
    : ''

  return `
    <div style="
      background:#0a1628;color:#c8d4e0;
      border-radius:8px;padding:10px 12px;
      min-width:210px;max-width:260px;
      font-family:sans-serif;line-height:1.4;
    ">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;margin-bottom:6px;">
        <div style="font-size:14px;font-weight:300;color:#f0c060;flex:1;">${store.name}</div>
        ${routeBadge}
      </div>
      <div style="color:#8090a8;font-size:11px;margin-bottom:4px;">${CATEGORY_LABEL[store.category] ?? store.category}</div>
      <div style="color:#c8d4e0;font-size:11px;">${store.address}</div>
      ${phone}
      <div style="margin-top:6px;">${islandBadges}</div>
      ${cancelledBadge}
      ${comment}
      ${website}
    </div>`
}

// ── フィルターパネル ──────────────────────────────────────────
interface FilterState {
  route:     'all' | '1' | '2' | '3'
  island:    string
  cancelled: boolean
}

function FilterPanel({
  filter, onChange, islandOptions,
}: {
  filter: FilterState
  onChange: (f: FilterState) => void
  islandOptions: string[]
}) {
  return (
    <div
      className="flex flex-wrap gap-2 p-3 rounded-lg border border-sea-light/20"
      style={{ background: 'rgba(10,22,40,0.85)', backdropFilter: 'blur(8px)' }}
    >
      {/* ルートフィルター */}
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-mono text-fog-mid/50">ソース:</span>
        {(['all','1','2','3'] as const).map(r => (
          <button
            key={r}
            onClick={() => onChange({ ...filter, route: r })}
            className="text-[10px] font-mono px-2 py-0.5 rounded border transition-all"
            style={{
              borderColor: filter.route === r ? '#2a7a6a' : 'rgba(42,122,106,0.2)',
              background:  filter.route === r ? 'rgba(42,122,106,0.2)' : 'transparent',
              color:       filter.route === r ? '#4ab8a0' : '#8090a8',
            }}
          >
            {r === 'all' ? 'すべて' : `Route ${r}`}
          </button>
        ))}
      </div>

      {/* 島フィルター */}
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-mono text-fog-mid/50">推し島:</span>
        <select
          value={filter.island}
          onChange={e => onChange({ ...filter, island: e.target.value })}
          className="text-[10px] font-mono px-2 py-0.5 rounded border"
          style={{
            background:  'rgba(10,22,40,0.9)',
            borderColor: 'rgba(42,122,106,0.3)',
            color:       '#c8d4e0',
          }}
        >
          <option value="">すべての島</option>
          {islandOptions.map(id => (
            <option key={id} value={id}>{ISLAND_LABEL[id] ?? id}</option>
          ))}
        </select>
      </div>

      {/* 欠航フィルター */}
      <button
        onClick={() => onChange({ ...filter, cancelled: !filter.cancelled })}
        className="text-[10px] font-mono px-2 py-0.5 rounded border transition-all flex items-center gap-1"
        style={{
          borderColor: filter.cancelled ? '#d4a400' : 'rgba(212,164,0,0.2)',
          background:  filter.cancelled ? 'rgba(212,164,0,0.15)' : 'transparent',
          color:       filter.cancelled ? '#d4a400' : '#8090a8',
        }}
      >
        <span>⚡</span>
        <span>欠航中の島の酒</span>
      </button>
    </div>
  )
}

// ── 凡例 ─────────────────────────────────────────────────────
function MapLegend() {
  return (
    <div
      className="absolute bottom-8 left-3 z-[1000] rounded-lg border border-sea-light/20 p-2.5 space-y-1.5 text-[10px] font-mono"
      style={{ background: 'rgba(10,22,40,0.88)', backdropFilter: 'blur(8px)' }}
    >
      {[
        { color: '#d4a400', label: '推し島：青ヶ島（青酎）' },
        { color: '#4ab8a0', label: 'Route 1 公式認定店' },
        { color: '#c47a00', label: 'Route 2 ブログ・EC発見' },
        { color: '#d4a400', label: '⚡ 欠航中の島の酒あり', pulse: true },
      ].map(({ color, label, pulse }) => (
        <div key={label} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full flex-shrink-0 relative">
            <div className="w-3 h-3 rounded-full"
              style={{ background: pulse ? 'transparent' : color, boxShadow: pulse ? 'none' : `0 0 5px ${color}`, border: pulse ? `1.5px solid ${color}` : 'none' }} />
          </div>
          <span style={{ color: `${color}cc` }}>{label}</span>
        </div>
      ))}
      <div className="pt-1 border-t border-sea-light/10 text-fog-mid/40">
        © OpenStreetMap contributors
      </div>
    </div>
  )
}

// ── メインコンポーネント ──────────────────────────────────────
interface StoreMapProps {
  stores: Store[]
  cancelledIslandIds?: string[]
}

export default function StoreMap({ stores, cancelledIslandIds = [] }: StoreMapProps) {
  const mapRef      = useRef<LeafletMap | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<FilterState>({ route: 'all', island: '', cancelled: cancelledIslandIds.length > 0 })
  const [activeCount, setActiveCount] = useState(0)

  // cancelledIslandIds が変わったとき cancelled フィルターを同期
  useEffect(() => {
    setFilter(prev => ({ ...prev, cancelled: cancelledIslandIds.length > 0 }))
  }, [cancelledIslandIds.length])

  // 表示可能な店舗（座標あり）
  const mappableStores = stores.filter(
    s => s.coordinates.geocoded &&
         s.coordinates.lat !== null &&
         s.coordinates.lng !== null &&
         s.prefecture !== 'オンライン'
  )

  // フィルター後の店舗
  const filteredStores = mappableStores.filter(s => {
    if (filter.route !== 'all' && String(s.dataSource.route) !== filter.route) return false
    if (filter.island && s.featuredIslandId !== filter.island) return false
    if (filter.cancelled && !s.stockInfo.some(si => cancelledIslandIds.includes(si.islandId))) return false
    return true
  })

  // 推し島の選択肢（重複排除）
  const islandOptions = Array.from(new Set(
    mappableStores.map(s => s.featuredIslandId).filter(Boolean) as string[]
  ))

  // ── Leaflet 初期化 ──────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const L = require('leaflet')

    // 二重初期化防止
    if (mapRef.current) {
      mapRef.current.remove()
      mapRef.current = null
    }

    const map = L.map(containerRef.current, {
      center:  TOKYO_CENTER,
      zoom:    DEFAULT_ZOOM,
      zoomControl: true,
    })
    mapRef.current = map

    // OpenStreetMap タイル（無料・APIキー不要）
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // ── マーカー更新 ────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const L = require('leaflet')
    const map = mapRef.current

    // 既存マーカーを全削除
    map.eachLayer((layer: unknown) => {
      if ((layer as { options?: { pane?: string } }).options?.pane === 'markerPane') {
        map.removeLayer(layer as Parameters<typeof map.removeLayer>[0])
      }
    })

    // フィルター後の店舗にマーカーを追加
    filteredStores.forEach(store => {
      const lat = store.coordinates.lat!
      const lng = store.coordinates.lng!
      const isCancelledHighlight = store.stockInfo.some(si => cancelledIslandIds.includes(si.islandId))

      const marker = L.marker([lat, lng], {
        icon: createSvgIcon(store, isCancelledHighlight),
        zIndexOffset: isCancelledHighlight ? 100 : 0,
      })

      marker.bindPopup(buildPopupHtml(store, cancelledIslandIds), {
        maxWidth:  270,
        className: 'brew-roots-popup',
      })

      marker.addTo(map)
    })

    setActiveCount(filteredStores.length)

    // 全マーカーが見えるようにズーム調整（初回のみ）
    if (filteredStores.length > 0) {
      const coords = filteredStores.map(s => [s.coordinates.lat!, s.coordinates.lng!])
      map.fitBounds(coords as [number,number][], { padding: [40, 40], maxZoom: 13 })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, filteredStores.length, cancelledIslandIds.join(',')])

  return (
    <div className="space-y-2">
      {/* フィルター */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <FilterPanel
          filter={filter}
          onChange={setFilter}
          islandOptions={islandOptions}
        />
        <div className="text-[10px] font-mono text-fog-mid/50">
          {activeCount} 件を表示 / 全{mappableStores.length}件
        </div>
      </div>

      {/* マップ本体 */}
      <div className="relative rounded-xl overflow-hidden border border-sea-light/15"
        style={{ boxShadow: '0 0 40px rgba(5,13,26,0.6)' }}>
        <div
          ref={containerRef}
          style={{ height: '520px', width: '100%', background: '#0a1628' }}
        />
        <MapLegend />
      </div>
    </div>
  )
}
