'use client'

import { useState, useEffect, useMemo } from 'react'
import { NarrativeBanner }      from '@/components/NarrativeBanner'
import { DynamicIslandMap }     from '@/components/DynamicIslandMap'
import { StoreMapWrapper }      from '@/components/StoreMapWrapper'
import { ISLANDS, ALL_STORES }  from '@/constants/islandContext'
import { useTrafficStatus }     from '@/hooks/useTrafficStatus'
import {
  generateNarrativeQueue,
  getCurrentTimeOfDay,
  getCurrentSeason,
} from '@/lib/narrativeGenerator'
import type { NarrativeContext } from '@/types'
import storesData from '@/data/stores.json'
import islandBreweriesData from '@/data/islandBreweries.json'
import type { Store } from '@/types/store'
import type { Island } from '@/types'

// ── 蔵元・銘柄型 ─────────────────────────────────────────────
interface BrandEntry    { name: string; type: string; note: string }
interface BreweryEntry  { name: string; nameReading: string; description: string; brands: BrandEntry[] }
const ISLAND_BREWERIES = islandBreweriesData.islands as Record<string, { breweries: BreweryEntry[] }>

// ── ステータス設定 ────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; color: string; priority: number }> = {
  cancelled: { label: '欠航',     color: '#d4a400', priority: 0 },
  irregular: { label: '条件付き', color: '#c47a00', priority: 1 },
  delayed:   { label: '一部欠航', color: '#8090a8', priority: 2 },
  operating: { label: '運航中',   color: '#4ab8a0', priority: 3 },
  unknown:   { label: '不明',     color: '#4a5a70', priority: 4 },
}

// ── 島別ステータスリスト（2列グリッド）────────────────────────
function IslandStatusList({ islands }: { islands: Island[] }) {
  const sorted = useMemo(
    () => [...islands].sort((a, b) =>
      (STATUS_CONFIG[a.operations.status]?.priority ?? 9) -
      (STATUS_CONFIG[b.operations.status]?.priority ?? 9)
    ),
    [islands]
  )

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ background: 'rgba(5,13,26,0.8)', borderColor: 'rgba(26,58,92,0.35)' }}
    >
      <div className="grid grid-cols-2">
        {sorted.map((island, idx) => {
          const cfg       = STATUS_CONFIG[island.operations.status] ?? STATUS_CONFIG.unknown
          const cancelled = island.operations.status === 'cancelled'
          const irregular = island.operations.status === 'irregular'
          const isRight   = idx % 2 === 1

          return (
            <div
              key={island.id}
              className="flex items-center gap-2 px-3 py-2"
              style={{
                borderBottom: idx < sorted.length - 2 ? '1px solid rgba(26,58,92,0.2)' : 'none',
                borderLeft:   isRight ? '1px solid rgba(26,58,92,0.2)' : 'none',
                background:   cancelled ? 'rgba(212,164,0,0.05)' : 'transparent',
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{
                  background: cfg.color,
                  boxShadow:  cancelled ? `0 0 5px ${cfg.color}` : `0 0 3px ${cfg.color}80`,
                }}
              />
              <span
                className="text-xs font-light flex-shrink-0"
                style={{ color: cancelled ? cfg.color : 'rgba(200,212,224,0.75)' }}
              >
                {island.name}
              </span>
              <span
                className="text-[9px] font-mono truncate"
                style={{ color: `${cfg.color}99` }}
              >
                {(cancelled || irregular) ? `${cfg.label} ⚡` : cfg.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── 島マップ（縮小・展開可能）────────────────────────────────
function IslandMapCollapsible({ islands }: { islands: Island[] }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{ borderColor: 'rgba(26,58,92,0.3)' }}
    >
      {/* マップ本体 — 縮小時は上部のみ表示 */}
      <div
        className="overflow-hidden transition-all duration-500"
        style={{ maxHeight: expanded ? '640px' : '140px' }}
      >
        <DynamicIslandMap islands={islands} stores={ALL_STORES} />
      </div>

      {/* 展開トグル */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full py-1.5 flex items-center justify-center gap-1.5 text-[9px] font-mono tracking-widest"
        style={{
          color:      'rgba(128,144,168,0.5)',
          background: 'rgba(5,13,26,0.9)',
          borderTop:  '1px solid rgba(26,58,92,0.2)',
        }}
      >
        <span>{expanded ? '▲ 地図を閉じる' : '▼ 地図を広げる'}</span>
      </button>
    </div>
  )
}

// ── ブリッジセクション ────────────────────────────────────────
function BridgeSection({ islands }: { islands: Island[] }) {
  const cancelled = islands.filter(i => i.operations.status === 'cancelled')
  const irregular = islands.filter(i => i.operations.status === 'irregular')
  const blocked   = [...cancelled, ...irregular]

  const copy = useMemo(() => {
    if (blocked.length === 0) return '遠い島の酒が、この街で飲める。'
    const names = blocked.map(i => i.name).join('・')
    return `${names}は行けない。だから今夜、この街で飲む。`
  }, [blocked])

  return (
    <div className="relative py-6 px-4">
      {/* 横線 */}
      <div
        className="absolute top-1/2 left-4 right-4 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(212,164,0,0.3), transparent)' }}
      />
      {/* コピー */}
      <div className="relative flex justify-center">
        <p
          className="text-xs font-mono tracking-widest px-4"
          style={{
            color:      '#d4a400',
            background: '#050d1a',
            textShadow: '0 0 12px rgba(212,164,0,0.4)',
          }}
        >
          {copy}
        </p>
      </div>
    </div>
  )
}

// ── 店舗マップセクション ──────────────────────────────────────
function StoreMapSection({ islands }: { islands: Island[] }) {
  const mappableStores = (storesData.stores as Store[]).filter(
    s => s.coordinates.geocoded &&
         s.coordinates.lat !== null &&
         s.coordinates.lng !== null &&
         s.prefecture !== 'オンライン'
  )
  const cancelledIslandIds = islands
    .filter(i => i.operations.status === 'cancelled' || i.operations.status === 'irregular')
    .map(i => i.id)

  const hasBlocked = cancelledIslandIds.length > 0

  return (
    <div className="space-y-3">
      {/* セクションヘッダー */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-mono tracking-widest uppercase"
          style={{ color: hasBlocked ? '#d4a400' : 'rgba(128,144,168,0.6)' }}>
          {hasBlocked ? '⚡ 欠航中の島の酒が飲める店' : '島酒取扱店舗'}
        </h2>
        <p className="text-[9px] font-mono text-fog-mid/40">
          ピンをタップで詳細
        </p>
      </div>

      <StoreMapWrapper stores={storesData.stores as Store[]} cancelledIslandIds={cancelledIslandIds} />
      <StoreListCompact stores={mappableStores} cancelledIslandIds={cancelledIslandIds} />
    </div>
  )
}

// ── 店舗一覧（コンパクト）────────────────────────────────────
const ISLAND_LABEL: Record<string, string> = {
  aogashima: '青ヶ島', hachijojima: '八丈島', miyakejima: '三宅島',
  oshima: '大島',  mikurajima: '御蔵島',  kozushima: '神津島',
  niijima: '新島', shikinejima: '式根島',  toshima: '利島',
  hahajima: '母島', chichijima: '父島',
}

function StoreListCompact({
  stores,
  cancelledIslandIds,
}: {
  stores: Store[]
  cancelledIslandIds: string[]
}) {
  // 欠航島の取扱店を上位に
  const sorted = useMemo(() => {
    if (cancelledIslandIds.length === 0) return stores
    return [...stores].sort((a, b) => {
      const aHit = a.stockInfo?.some(s => cancelledIslandIds.includes(s.islandId)) ? 0 : 1
      const bHit = b.stockInfo?.some(s => cancelledIslandIds.includes(s.islandId)) ? 0 : 1
      return aHit - bHit
    })
  }, [stores, cancelledIslandIds])

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ background: 'rgba(10,22,40,0.6)', borderColor: 'rgba(26,58,92,0.3)' }}
    >
      <div className="px-4 pt-3 pb-2 flex items-center justify-between">
        <p className="text-[9px] font-mono tracking-widest text-fog-mid/50">
          STORE LIST
        </p>
        <p className="text-[9px] font-mono text-fog-mid/30">
          {stores.length}店舗
        </p>
      </div>
      <div className="divide-y" style={{ borderColor: 'rgba(26,58,92,0.15)' }}>
        {sorted.map(store => {
          const isCancelledStore = store.stockInfo?.some(s =>
            cancelledIslandIds.includes(s.islandId)
          )
          const color = isCancelledStore
            ? '#d4a400'
            : store.featuredIslandId === 'aogashima'
            ? '#d4a400'
            : store.isOfficialPartner
            ? '#4ab8a0'
            : '#c47a00'

          return (
            <div
              key={store.id}
              className="flex items-center gap-3 px-4 py-2.5"
              style={{
                background: isCancelledStore ? 'rgba(212,164,0,0.03)' : 'transparent',
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: color, boxShadow: `0 0 4px ${color}` }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-light truncate" style={{ color }}>
                  {isCancelledStore && <span className="mr-1">⚡</span>}
                  {store.name}
                </p>
                <p className="text-[9px] text-fog-mid/40 truncate">
                  {store.address.slice(0, 20)}
                </p>
              </div>
              {store.featuredIslandId && (
                <span
                  className="text-[9px] font-mono flex-shrink-0 px-1.5 py-0.5 rounded border"
                  style={{ color, borderColor: `${color}30`, background: `${color}10` }}
                >
                  {ISLAND_LABEL[store.featuredIslandId] ?? store.featuredIslandId}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── 蔵元・銘柄紹介セクション ─────────────────────────────────
function BrewerySection({ islandId }: { islandId: string }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const data = ISLAND_BREWERIES[islandId]
  if (!data || data.breweries.length === 0) return null

  const breweries = data.breweries.filter(b => b.brands.length > 0 || b.description)

  return (
    <div className="space-y-2 mb-3">
      <p className="text-[9px] font-mono tracking-widest" style={{ color: 'rgba(212,164,0,0.4)' }}>
        BREWERY &amp; BRANDS
      </p>
      {breweries.map((brewery, idx) => (
        <div
          key={brewery.name}
          className="rounded-lg border overflow-hidden"
          style={{ borderColor: 'rgba(212,164,0,0.12)', background: 'rgba(212,164,0,0.03)' }}
        >
          {/* 蔵元ヘッダー（タップで展開）*/}
          <button
            className="w-full text-left px-3 py-2 flex items-center justify-between gap-2"
            onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs font-light truncate" style={{ color: 'rgba(240,192,96,0.85)' }}>
                {brewery.name}
              </p>
              {brewery.brands.length > 0 && (
                <p className="text-[9px] font-mono truncate mt-0.5" style={{ color: 'rgba(212,164,0,0.45)' }}>
                  {brewery.brands.map(b => b.name).join(' · ')}
                </p>
              )}
            </div>
            <span className="text-[9px] flex-shrink-0" style={{ color: 'rgba(212,164,0,0.35)' }}>
              {openIdx === idx ? '▲' : '▼'}
            </span>
          </button>

          {/* 展開: 蔵元説明 + 銘柄一覧 */}
          {openIdx === idx && (
            <div className="px-3 pb-3 space-y-2">
              <p className="text-[10px] leading-relaxed" style={{ color: 'rgba(200,180,120,0.65)' }}>
                {brewery.description}
              </p>
              {brewery.brands.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {brewery.brands.map(brand => (
                    <div
                      key={brand.name}
                      className="rounded px-2.5 py-2 border"
                      style={{ borderColor: 'rgba(212,164,0,0.08)', background: 'rgba(0,0,0,0.2)' }}
                    >
                      <div className="flex items-center gap-2 mb-0.5">
                        <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: '#d4a400' }} />
                        <p className="text-xs font-light" style={{ color: '#f0c060' }}>
                          {brand.name}
                        </p>
                        <span
                          className="text-[8px] font-mono px-1.5 py-0.5 rounded"
                          style={{ color: 'rgba(212,164,0,0.5)', background: 'rgba(212,164,0,0.08)' }}
                        >
                          {brand.type}
                        </span>
                      </div>
                      <p className="text-[10px] leading-relaxed pl-3" style={{ color: 'rgba(200,180,120,0.6)' }}>
                        {brand.note}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── 欠航島スポットライト（動的）─────────────────────────────
const ISLAND_EN_ID: Record<string, string> = {
  aogashima: 'AOGASHIMA', hachijojima: 'HACHIJOJIMA', miyakejima: 'MIYAKEJIMA',
  oshima: 'OSHIMA', mikurajima: 'MIKURAJIMA', kozushima: 'KOZUSHIMA',
  niijima: 'NIIJIMA', shikinejima: 'SHIKINEJIMA', toshima: 'TOSHIMA',
  hahajima: 'HAHAJIMA', chichijima: 'CHICHIJIMA',
}

const ISLAND_SAKE_LABEL: Record<string, string> = {
  aogashima: '青酎の聖地', hachijojima: '焼酎の島', miyakejima: '三宅島焼酎',
  oshima: '大島焼酎', mikurajima: '御蔵島焼酎', kozushima: '神津島焼酎',
  niijima: '新島焼酎', shikinejima: '式根島の酒', toshima: '利島の酒',
  hahajima: '母島の酒', chichijima: '父島の酒',
}

function CancelledIslandSpotlight({ island }: { island: Island }) {
  const isCancelled = island.operations.status === 'cancelled'
  const isIrregular = island.operations.status === 'irregular'
  const enId     = ISLAND_EN_ID[island.id]   ?? island.id.toUpperCase()
  const sakeLabel= ISLAND_SAKE_LABEL[island.id] ?? '島の酒'

  const titleText = isCancelled
    ? `${island.name}は今日も欠航`
    : isIrregular
    ? `${island.name}は条件付き運航`
    : `${island.name}の酒を飲む`

  return (
    <div
      className="rounded-xl border overflow-hidden relative"
      style={{
        background:  'linear-gradient(145deg, #1a0a00, #0d0500)',
        borderColor: 'rgba(212,164,0,0.25)',
        boxShadow:   '0 0 30px rgba(212,164,0,0.08)',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(122,58,0,0.2), transparent 70%)' }}
      />
      <div className="relative px-4 py-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[9px] font-mono tracking-widest text-amber-gold/50 mb-1">
              {enId} · {sakeLabel}
            </p>
            <h3
              className="text-base font-light"
              style={{ color: '#f0c060', textShadow: '0 0 8px rgba(212,164,0,0.5)' }}
            >
              {titleText}
            </h3>
          </div>
          {isCancelled && (island.operations.cancelledDays ?? 0) > 0 && (
            <div
              className="text-center px-3 py-1.5 rounded-lg border animate-pulse-gold"
              style={{ borderColor: 'rgba(212,164,0,0.4)', background: 'rgba(212,164,0,0.08)' }}
            >
              <p className="text-xl font-mono" style={{ color: '#d4a400' }}>
                {island.operations.cancelledDays ?? 0}
              </p>
              <p className="text-[8px] font-mono text-amber-gold/50">日目</p>
            </div>
          )}
        </div>
        {/* 蔵元・銘柄紹介 */}
        <BrewerySection islandId={island.id} />
        {island.connectedStores.length > 0 && (
          <div className="mt-3 pt-3 border-t" style={{ borderTopColor: 'rgba(212,164,0,0.1)' }}>
            <p className="text-[9px] font-mono text-amber-gold/40 tracking-widest mb-2">
              内地の取扱店舗
            </p>
            {island.connectedStores.slice(0, 2).map(s => (
              <div key={s.id} className="flex items-center gap-2 text-[10px] py-1">
                <div className="w-1 h-1 rounded-full animate-pulse-gold flex-shrink-0" style={{ background: '#d4a400' }} />
                <span className="text-fog-light/70">{s.name}</span>
                <span className="text-fog-mid/40 ml-auto truncate max-w-[80px]">{s.address.slice(0, 10)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── 欠航島カルーセル（全欠航島を自動ループ）─────────────────
const CAROUSEL_INTERVAL_MS = 6000

function CancelledIslandCarousel({ islands }: { islands: Island[] }) {
  const targets = useMemo(() => {
    const cancelled = islands.filter(i => i.operations.status === 'cancelled')
    const irregular = islands.filter(i => i.operations.status === 'irregular')
    const pool = cancelled.length > 0 ? cancelled : irregular
    if (pool.length > 0) return pool
    // フォールバック: 青ヶ島
    const aoga = islands.find(i => i.id === 'aogashima')
    return aoga ? [aoga] : []
  }, [islands])

  const [activeIdx, setActiveIdx] = useState(0)

  // 複数島ある場合のみ自動ループ
  useEffect(() => {
    if (targets.length <= 1) return
    const t = setInterval(() => {
      setActiveIdx(prev => (prev + 1) % targets.length)
    }, CAROUSEL_INTERVAL_MS)
    return () => clearInterval(t)
  }, [targets])

  // targetsが変わったらインデックスをリセット
  useEffect(() => { setActiveIdx(0) }, [targets])

  if (targets.length === 0) return null

  const current = targets[activeIdx]

  return (
    <div className="space-y-2">
      <CancelledIslandSpotlight island={current} />

      {/* ドットインジケーター（2島以上の時のみ）*/}
      {targets.length > 1 && (
        <div className="flex items-center justify-center gap-2 py-1">
          {targets.map((island, idx) => (
            <button
              key={island.id}
              onClick={() => setActiveIdx(idx)}
              className="transition-all duration-300"
              style={{
                width:      idx === activeIdx ? '16px' : '6px',
                height:     '6px',
                borderRadius: '3px',
                background: idx === activeIdx ? '#d4a400' : 'rgba(212,164,0,0.25)',
              }}
              aria-label={island.name}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── メインページ ──────────────────────────────────────────────
export default function BrewRootsPage() {
  const { islands: liveIslands, isLive, lastUpdated, loading: trafficLoading } = useTrafficStatus(ISLANDS)

  const [narratives, setNarratives] = useState<import('@/types').GeneratedNarrative[]>([])
  useEffect(() => {
    const ctx: NarrativeContext = {
      islands:      liveIslands,
      timeOfDay:    getCurrentTimeOfDay(),
      season:       getCurrentSeason(),
      userWeather:  'rain',
      userLocation: { lat: 35.68, lon: 139.69, city: '東京' },
    }
    setNarratives(generateNarrativeQueue(ctx, 8))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLive])

  const [clockStr, setClockStr] = useState('')
  useEffect(() => {
    const update = () => {
      const now = new Date()
      setClockStr(now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #050d1a 0%, #03080f 100%)' }}>

      {/* ── キャッチコピー（ナラティブバナー）── */}
      <NarrativeBanner narratives={narratives} interval={9000} />

      {/* ── ヘッダー ── */}
      <header className="px-4 pt-5 pb-3 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div
              className="w-1 h-5 rounded-full"
              style={{ background: 'linear-gradient(180deg, #d4a400, #2a7a6a)', boxShadow: '0 0 8px rgba(212,164,0,0.5)' }}
            />
            <h1 className="text-base font-light tracking-[0.15em] uppercase" style={{ color: '#c8d4e0' }}>
              TOKYO ISLANDS NODE
            </h1>
          </div>
          <p className="text-xs font-light tracking-widest ml-3" style={{ color: '#d4a400', textShadow: '0 0 8px rgba(212,164,0,0.4)', letterSpacing: '0.3em' }}>
            BREW-ROOTS
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-lg font-mono tracking-wider" style={{ color: 'rgba(200,212,224,0.6)' }}>{clockStr}</p>
          <p className="text-[9px] font-mono text-fog-mid/40">
            {new Date().toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' })}
          </p>
        </div>
      </header>

      <main className="px-4 pb-10 space-y-0">

        {/* ══════════════════════════════════════
            理由ゾーン: 島の今
        ══════════════════════════════════════ */}
        <section className="space-y-3 pt-2 pb-1">
          {/* ゾーンラベル */}
          <div className="flex items-center gap-3">
            <p className="text-[9px] font-mono tracking-widest text-fog-mid/40 uppercase">
              島の今 · Live Status
            </p>
            {trafficLoading ? (
              <span className="text-[9px] font-mono text-fog-mid/30">取得中...</span>
            ) : isLive ? (
              <span className="text-[9px] font-mono" style={{ color: '#4ab8a080' }}>
                ● LIVE
                {lastUpdated && (
                  <span className="text-fog-mid/30 ml-1">
                    {new Date(lastUpdated).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}更新
                  </span>
                )}
              </span>
            ) : (
              <span className="text-[9px] font-mono text-fog-mid/30">⚠ デモ</span>
            )}
          </div>

          {/* 島マップ（縮小・補助的表示）*/}
          <IslandMapCollapsible islands={liveIslands} />

          {/* 島別ステータスリスト */}
          <IslandStatusList islands={liveIslands} />
        </section>

        {/* ══════════════════════════════════════
            ブリッジ: 欠航→飲む の接続コピー
        ══════════════════════════════════════ */}
        <BridgeSection islands={liveIslands} />

        {/* ══════════════════════════════════════
            行動ゾーン: 島酒が飲める店
        ══════════════════════════════════════ */}
        <section className="space-y-3">
          <StoreMapSection islands={liveIslands} />
        </section>

        {/* ══════════════════════════════════════
            欠航島スポットライト（全欠航島ループ）
        ══════════════════════════════════════ */}
        <section className="pt-4">
          <CancelledIslandCarousel islands={liveIslands} />
        </section>

      </main>

      {/* ── フッター ── */}
      <footer className="border-t px-4 py-6" style={{ borderTopColor: 'rgba(26,58,92,0.3)' }}>
        <p className="text-[9px] font-mono text-fog-mid/30 leading-relaxed mb-1">
          BREW-ROOTS · TOKYO ISLANDS NODE<br />
          © 2026 · 東京11島の「今」と内地を繋ぐ関係人口プラットフォーム
        </p>
        <p className="text-[9px] font-mono" style={{ color: 'rgba(212,164,0,0.35)' }}>
          {(() => {
            const cancelled = liveIslands.filter(i => i.operations.status === 'cancelled')
            if (cancelled.length === 0) return '島の酒は今日も醸されつづける。'
            return `${cancelled.map(i => i.name).join('・')}は今日も欠航だった。だが酒は醸されつづける。`
          })()}
        </p>
      </footer>
    </div>
  )
}
