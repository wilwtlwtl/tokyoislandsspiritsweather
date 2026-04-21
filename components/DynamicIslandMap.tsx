'use client'

// ────────────────────────────────────────────────────────────
//  DynamicIslandMap — 東京11島の「今」を映す動的地図
//
//  地図は単なる座標の集合ではない。
//  嵐なら琥珀色に燃え、凪なら深い碧に沈む。
//  各島のパルスは鼓動であり、その速さが島の今を語る。
// ────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import type { Island, StorePin, OperationalStatus, WeatherCondition } from '@/types'

// ── SVG ビューポート定数 ──────────────────────────────────────
const VB_W = 500
const VB_H = 920

// ── 島の状態からビジュアル設定を導出 ────────────────────────

function getIslandVisuals(island: Island): {
  color:        string
  pulseColor:   string
  glowRadius:   number
  pulseClass:   string
  radius:       number
  borderColor:  string
} {
  const st = island.operations.status
  const wx = island.weather.condition

  // 欠航 → ゴールド（熟成の色）
  if (st === 'cancelled') {
    return {
      color:       '#d4a400',
      pulseColor:  '#f0c060',
      glowRadius:  24,
      pulseClass:  'animate-pulse-gold',
      radius:      7,
      borderColor: '#7a3a00',
    }
  }

  // 嵐 → 琥珀深紅
  if (wx === 'storm') {
    return {
      color:       '#c47a00',
      pulseColor:  '#f0a000',
      glowRadius:  20,
      pulseClass:  'animate-pulse-storm',
      radius:      6,
      borderColor: '#7a3a00',
    }
  }

  // 霧・遅延 → スレートゴールド
  if (wx === 'fog' || st === 'delayed') {
    return {
      color:       '#8090a8',
      pulseColor:  '#c8d4e0',
      glowRadius:  16,
      pulseClass:  'animate-pulse-fog',
      radius:      5,
      borderColor: '#3a4a60',
    }
  }

  // 凪・運航中 → 碧
  return {
    color:       '#2a7a6a',
    pulseColor:  '#4ab8a0',
    glowRadius:  18,
    pulseClass:  'animate-pulse-teal',
    radius:      6,
    borderColor: '#0d4a3a',
  }
}

// ── 全体マップのトーンを導出（最もドラマチックな島に引きずられる）

function getMapTone(islands: Island[]): {
  bgGradient:   string
  ambientColor: string
  fogOpacity:   number
} {
  const hasCancelled = islands.some(i => i.operations.status === 'cancelled')
  const hasStorm     = islands.some(i => i.weather.condition === 'storm')
  const hasFog       = islands.some(i => i.weather.condition === 'fog')

  if (hasCancelled || hasStorm) {
    return {
      bgGradient:   'radial-gradient(ellipse at 50% 20%, #3d1a00 0%, #1a0800 40%, #050d1a 100%)',
      ambientColor: '#7a3a00',
      fogOpacity:   0.15,
    }
  }
  if (hasFog) {
    return {
      bgGradient:   'radial-gradient(ellipse at 50% 0%, #1a2535 0%, #0a1628 40%, #050d1a 100%)',
      ambientColor: '#3a4a60',
      fogOpacity:   0.3,
    }
  }
  return {
    bgGradient:   'radial-gradient(ellipse at 50% 0%, #1a3a5c 0%, #0a1628 40%, #050d1a 100%)',
    ambientColor: '#1a3a5c',
    fogOpacity:   0.05,
  }
}

// ── 島同士を繋ぐ航路ライン ────────────────────────────────────

function IslandRouteLines({ islands }: { islands: Island[] }) {
  const sorted = [...islands].sort(
    (a, b) => a.mapPos.y - b.mapPos.y
  )

  const pathPoints = sorted.map(i => `${i.mapPos.x},${i.mapPos.y}`).join(' ')

  return (
    <polyline
      points={pathPoints}
      fill="none"
      stroke="rgba(42,122,106,0.15)"
      strokeWidth="1"
      strokeDasharray="4 6"
      className="animate-breathe"
    />
  )
}

// ── 内地（東京）ピン ──────────────────────────────────────────
function TokyoMarker() {
  return (
    <g>
      {/* 内地グロー */}
      <circle cx={245} cy={38} r={22}
        fill="rgba(192,180,160,0.04)"
        className="animate-breathe" />
      {/* マーカー本体 */}
      <circle cx={245} cy={38} r={5}
        fill="rgba(200,212,224,0.9)"
        stroke="rgba(200,212,224,0.3)"
        strokeWidth="1.5"
      />
      {/* ラベル */}
      <text x={256} y={35} fontSize="9"
        fill="rgba(200,212,224,0.7)"
        fontFamily="monospace"
        letterSpacing="1">
        東京
      </text>
      <text x={256} y={44} fontSize="7"
        fill="rgba(200,212,224,0.4)"
        fontFamily="monospace">
        TOKYO
      </text>
    </g>
  )
}

// ── 取扱店舗ピン ──────────────────────────────────────────────
function StorePins({ stores, activeIslandId }: {
  stores:        StorePin[]
  activeIslandId?: string
}) {
  return (
    <>
      {stores
        .filter(s => !activeIslandId || s.stockedIslandIds.includes(activeIslandId))
        .map(store => (
          <g key={store.id}>
            {/* 繋がりの強さに応じたパルスリング */}
            <circle
              cx={store.mapPos.x}
              cy={store.mapPos.y}
              r={6 * store.connectionStrength + 3}
              fill="none"
              stroke="rgba(42,122,106,0.3)"
              strokeWidth="1"
              className="animate-pulse-teal"
            />
            {/* ピン本体 */}
            <circle
              cx={store.mapPos.x}
              cy={store.mapPos.y}
              r={3}
              fill="#4ab8a0"
              opacity={0.9}
            />
            {/* 店名（マイクロテキスト）*/}
            <text
              x={store.mapPos.x + 5}
              y={store.mapPos.y + 3}
              fontSize="6"
              fill="rgba(74,184,160,0.7)"
              fontFamily="monospace"
            >
              {store.name.slice(0, 6)}
            </text>
          </g>
        ))}
    </>
  )
}

// ── 島ピン単体 ────────────────────────────────────────────────
function IslandPinSVG({
  island,
  isActive,
  onClick,
}: {
  island:   Island
  isActive: boolean
  onClick:  () => void
}) {
  const vis = getIslandVisuals(island)
  // 青ヶ島は特別扱い（最重要の島）
  const isAogashima = island.id === 'aogashima'
  const r = isAogashima ? vis.radius + 2 : vis.radius

  return (
    <g
      className="cursor-pointer"
      onClick={onClick}
      style={{ filter: isActive ? 'brightness(1.4)' : undefined }}
    >
      {/* 最外グロー */}
      <circle
        cx={island.mapPos.x}
        cy={island.mapPos.y}
        r={vis.glowRadius}
        fill={`${vis.color}18`}
      />
      {/* パルスリング */}
      <circle
        cx={island.mapPos.x}
        cy={island.mapPos.y}
        r={r + 8}
        fill="none"
        stroke={vis.pulseColor}
        strokeWidth="1.5"
        opacity={0.5}
        className={vis.pulseClass}
      />
      {/* セカンドパルスリング（欠航時のみ）*/}
      {island.operations.status === 'cancelled' && (
        <circle
          cx={island.mapPos.x}
          cy={island.mapPos.y}
          r={r + 16}
          fill="none"
          stroke={vis.pulseColor}
          strokeWidth="0.5"
          opacity={0.25}
          className="animate-pulse-gold"
          style={{ animationDelay: '1s' }}
        />
      )}
      {/* 島本体 */}
      <circle
        cx={island.mapPos.x}
        cy={island.mapPos.y}
        r={r}
        fill={vis.color}
        stroke={vis.borderColor}
        strokeWidth="1.5"
        style={{
          filter: `drop-shadow(0 0 ${isActive ? 10 : 5}px ${vis.color})`,
        }}
      />
      {/* 青ヶ島 特別マーク（二重カルデラ）*/}
      {isAogashima && (
        <circle
          cx={island.mapPos.x}
          cy={island.mapPos.y}
          r={r - 3}
          fill="none"
          stroke={vis.pulseColor}
          strokeWidth="0.8"
          opacity={0.6}
        />
      )}
      {/* 島名ラベル */}
      <text
        x={island.mapPos.x + r + 5}
        y={island.mapPos.y + 4}
        fontSize={isAogashima ? '9' : '8'}
        fill={isActive ? vis.pulseColor : `${vis.color}cc`}
        fontFamily="monospace"
        letterSpacing="0.5"
        style={{
          textShadow: `0 0 4px ${vis.color}`,
        }}
      >
        {island.name}
      </text>
      {/* 欠航バッジ */}
      {island.operations.status === 'cancelled' && (
        <text
          x={island.mapPos.x + r + 5}
          y={island.mapPos.y + 14}
          fontSize="6.5"
          fill="rgba(212,164,0,0.7)"
          fontFamily="monospace"
          letterSpacing="0.5"
        >
          欠航{island.operations.cancelledDays ? ` ${island.operations.cancelledDays}日目` : ''}
        </text>
      )}
    </g>
  )
}

// ── 島詳細ツールチップ ────────────────────────────────────────
function IslandTooltip({ island, onClose }: { island: Island; onClose: () => void }) {
  const vis   = getIslandVisuals(island)
  const sake  = island.sake[0]

  return (
    <div
      className="
        absolute left-1/2 bottom-4 -translate-x-1/2
        w-72 z-20
        rounded-lg overflow-hidden
        border
      "
      style={{
        background:  'rgba(5,13,26,0.92)',
        borderColor: `${vis.color}40`,
        backdropFilter: 'blur(12px)',
        boxShadow:   `0 0 24px ${vis.color}20, inset 0 1px 0 rgba(255,255,255,0.05)`,
      }}
    >
      {/* ヘッダー */}
      <div
        className="px-4 py-3 flex items-start justify-between border-b border-sea-light/10"
        style={{ borderBottomColor: `${vis.color}20` }}
      >
        <div>
          <p className="text-xs font-mono text-fog-mid/60 tracking-widest mb-0.5">
            {island.nameEn.toUpperCase()} · {island.distanceFromTokyo}km
          </p>
          <h3
            className="text-lg font-light"
            style={{ color: vis.pulseColor, textShadow: `0 0 8px ${vis.color}` }}
          >
            {island.name}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-fog-mid/40 hover:text-fog-light text-xs mt-1 transition-colors"
        >
          ✕
        </button>
      </div>

      {/* 気象 & 運航 */}
      <div className="px-4 py-2 grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-fog-mid/50 font-mono mb-0.5">天気</p>
          <p style={{ color: vis.color }}>{island.weather.poeticDescription.slice(0, 28)}…</p>
        </div>
        <div>
          <p className="text-fog-mid/50 font-mono mb-0.5">航路</p>
          <p style={{ color: island.operations.status === 'cancelled' ? '#d4a400' : vis.color }}>
            {island.operations.status === 'cancelled' && '欠航 — '}
            {island.operations.status === 'operating' && '運航中 · '}
            {island.operations.status === 'delayed' && '遅延 · '}
            {island.operations.status === 'irregular' && '条件付き · '}
            {island.operations.reason ?? island.operations.nextDeparture ?? ''}
          </p>
        </div>
      </div>

      {/* 島酒情報 */}
      {sake && (
        <div
          className="px-4 py-3 border-t border-sea-light/10"
          style={{ borderTopColor: `${vis.color}20` }}
        >
          <p className="text-[10px] font-mono text-fog-mid/50 tracking-widest mb-1">
            {sake.type}
          </p>
          <p className="text-sm" style={{ color: vis.pulseColor }}>
            {sake.name}
          </p>
          <p className="text-xs text-fog-light/60 mt-1 leading-relaxed line-clamp-2">
            {island.terroir.resonance}
          </p>
        </div>
      )}

      {/* テロワール */}
      <div className="px-4 pb-3 flex flex-wrap gap-1">
        {island.terroir.primaryFlavors.slice(0, 3).map(f => (
          <span
            key={f}
            className="text-[10px] px-2 py-0.5 rounded-full font-mono"
            style={{
              background:  `${vis.color}15`,
              color:       `${vis.color}cc`,
              border:      `1px solid ${vis.color}30`,
            }}
          >
            {f}
          </span>
        ))}
      </div>
    </div>
  )
}

// ── メインコンポーネント ──────────────────────────────────────
interface DynamicIslandMapProps {
  islands: Island[]
  stores:  StorePin[]
}

export function DynamicIslandMap({ islands, stores }: DynamicIslandMapProps) {
  const [activeIsland, setActiveIsland] = useState<Island | null>(null)
  const [tick, setTick] = useState(0)

  const tone = getMapTone(islands)

  // 海の鼓動（わずかな周期変化）
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden border border-sea-light/10"
      style={{
        minHeight: '520px',
        background: tone.bgGradient,
        boxShadow: '0 0 60px rgba(5,13,26,0.8), inset 0 1px 0 rgba(255,255,255,0.04)',
        transition: 'background 2s ease',
      }}
    >
      {/* ── 霧レイヤー ── */}
      <div
        className="absolute inset-0 pointer-events-none animate-fog-drift"
        style={{
          background: `radial-gradient(ellipse 80% 40% at 50% 30%, ${tone.ambientColor}${Math.round(tone.fogOpacity * 255).toString(16).padStart(2, '0')}, transparent)`,
        }}
      />

      {/* ── 深海テクスチャ（SVGノイズ）── */}
      <svg
        className="absolute inset-0 w-full h-full opacity-5 pointer-events-none"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="200" height="200" filter="url(#noise)" opacity="1" />
      </svg>

      {/* ── メインSVGマップ ── */}
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        className="w-full animate-tide"
        style={{ maxHeight: '700px' }}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* 海の深み グラデーション */}
          <radialGradient id="seaDepth" cx="50%" cy="10%" r="80%">
            <stop offset="0%"   stopColor={tone.ambientColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor="#050d1a"           stopOpacity="0" />
          </radialGradient>

          {/* 島グロー フィルター */}
          <filter id="islandGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 背景の海の揺れ */}
        <rect
          x="0" y="0"
          width={VB_W} height={VB_H}
          fill="url(#seaDepth)"
        />

        {/* 海流ライン（アンビエント）*/}
        {[100, 200, 320, 430].map(x => (
          <path
            key={x}
            d={`M ${x} 0 Q ${x + 30} 200 ${x - 20} 400 Q ${x + 40} 600 ${x} 920`}
            fill="none"
            stroke="rgba(42,122,106,0.06)"
            strokeWidth="1"
            className="animate-wave-drift"
            style={{ animationDelay: `${x / 100}s` }}
          />
        ))}

        {/* 航路ライン */}
        <IslandRouteLines islands={islands} />

        {/* 東京マーカー */}
        <TokyoMarker />

        {/* 内地取扱店舗ピン */}
        <StorePins stores={stores} activeIslandId={activeIsland?.id} />

        {/* 11島ピン */}
        {islands.map(island => (
          <IslandPinSVG
            key={island.id}
            island={island}
            isActive={activeIsland?.id === island.id}
            onClick={() =>
              setActiveIsland(prev => (prev?.id === island.id ? null : island))
            }
          />
        ))}

        {/* 距離スケール */}
        <g transform={`translate(${VB_W - 80}, ${VB_H - 30})`}>
          <line x1="0" y1="0" x2="40" y2="0"
            stroke="rgba(200,212,224,0.25)" strokeWidth="1" />
          <line x1="0" y1="-3" x2="0" y2="3"
            stroke="rgba(200,212,224,0.25)" strokeWidth="1" />
          <line x1="40" y1="-3" x2="40" y2="3"
            stroke="rgba(200,212,224,0.25)" strokeWidth="1" />
          <text x="20" y="-6" textAnchor="middle"
            fontSize="6.5" fill="rgba(200,212,224,0.4)" fontFamily="monospace">
            ≈ 300km
          </text>
        </g>

        {/* コンパス（詩的）*/}
        <g transform={`translate(20, ${VB_H - 50})`} opacity={0.3}>
          <text x="0" y="0" fontSize="7" fill="#c8d4e0" fontFamily="monospace">N↑</text>
        </g>
      </svg>

      {/* ── 島詳細ツールチップ ── */}
      {activeIsland && (
        <IslandTooltip
          island={activeIsland}
          onClose={() => setActiveIsland(null)}
        />
      )}

      {/* ── 凡例 ── */}
      <div className="absolute top-3 right-3 flex flex-col gap-1 text-[9px] font-mono">
        {[
          { color: '#4ab8a0', label: '運航中' },
          { color: '#8090a8', label: '遅延・霧' },
          { color: '#d4a400', label: '欠航（熟成）' },
          { color: '#c47a00', label: '嵐' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: color, boxShadow: `0 0 4px ${color}` }}
            />
            <span style={{ color: `${color}99` }}>{label}</span>
          </div>
        ))}
      </div>

      {/* ── フッターに「青酎聖地」注釈 ── */}
      <div className="absolute bottom-2 left-3 text-[8px] font-mono text-amber-gold/40">
        ● 青ヶ島 — 青酎の聖地
      </div>
    </div>
  )
}
