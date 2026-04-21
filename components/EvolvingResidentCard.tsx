'use client'

// ────────────────────────────────────────────────────────────
//  EvolvingResidentCard — 熟成する住民票
//
//  このカードは「待った時間」「呑んだ回数」「繋がった島数」を
//  可視化する、ユーザーの生きた記録である。
//
//  待てば待つほど、呑めば呑むほど、カードは「熟成」し、
//  その表面に深みが増していく。
// ────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import type { UserResidentCard, ResidentRank } from '@/types'
import { RANK_LABELS } from '@/types'

// ── ランク別のビジュアルテーマ ────────────────────────────────
const RANK_THEME: Record<ResidentRank, {
  cardBg:    string
  borderGlow: string
  rankColor: string
  inkColor:  string
  patina:    number // 0–1, 表面の「古び」感
}> = {
  'island-curious': {
    cardBg:    'linear-gradient(145deg, #0f2540 0%, #0a1628 100%)',
    borderGlow: '#1a3a5c',
    rankColor:  '#4ab8a0',
    inkColor:   '#c8d4e0',
    patina:     0.0,
  },
  'sea-watcher': {
    cardBg:    'linear-gradient(145deg, #0f2d40 0%, #0a1e30 100%)',
    borderGlow: '#2a7a6a',
    rankColor:  '#4ab8a0',
    inkColor:   '#c8d4e0',
    patina:     0.2,
  },
  'waiting-devotee': {
    cardBg:    'linear-gradient(145deg, #1a1800 0%, #0d1200 100%)',
    borderGlow: '#d4a400',
    rankColor:  '#f0c060',
    inkColor:   '#e0cfa0',
    patina:     0.5,
  },
  'brew-pilgrim': {
    cardBg:    'linear-gradient(145deg, #1a1000 0%, #0d0800 100%)',
    borderGlow: '#c47a00',
    rankColor:  '#f0a040',
    inkColor:   '#e8c880',
    patina:     0.75,
  },
  'deep-root': {
    cardBg:    'linear-gradient(145deg, #1a0a00 0%, #0a0500 100%)',
    borderGlow: '#d4a400',
    rankColor:  '#f7e0a0',
    inkColor:   '#f0d070',
    patina:     1.0,
  },
}

// ── 熟成度プログレスバー ─────────────────────────────────────
function MaturityBar({ level, color }: { level: number; color: string }) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 300)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="relative h-2 rounded-full overflow-hidden bg-sea-abyss/80">
      {/* バーの充填 */}
      <div
        className="absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ease-out"
        style={{
          width:      animated ? `${level}%` : '0%',
          background: `linear-gradient(90deg, ${color}60, ${color})`,
          boxShadow:  `0 0 6px ${color}80`,
        }}
      />
      {/* スキャンライン（熟成感のエフェクト）*/}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: 'repeating-linear-gradient(90deg, transparent 0px, transparent 3px, rgba(0,0,0,0.3) 3px, rgba(0,0,0,0.3) 4px)',
        }}
      />
    </div>
  )
}

// ── 欠航待機タイマー表示 ────────────────────────────────────
function WaitingClock({ days }: { days: number }) {
  const [colon, setColon] = useState(true)

  useEffect(() => {
    const t = setInterval(() => setColon(v => !v), 800)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="font-mono text-center">
      <p className="text-[10px] text-amber-gold/50 tracking-widest mb-1">累積待機</p>
      <p className="text-2xl text-amber-gold/90 leading-none">
        {String(Math.floor(days / 24)).padStart(2, '0')}
        <span style={{ opacity: colon ? 1 : 0.2 }}>:</span>
        {String(days % 24).padStart(2, '0')}
        <span className="text-xs ml-1 opacity-50">h</span>
      </p>
    </div>
  )
}

// ── カード表面の「経年パティナ」効果 ─────────────────────────
// SSR/Client ハイドレーション一致のため固定値を使用
const PATINA_SCRATCHES = [
  { top: 12,  left: 8,  width: 55, rotate: 32  },
  { top: 35,  left: 60, width: 28, rotate: 148 },
  { top: 58,  left: 22, width: 70, rotate: 75  },
  { top: 72,  left: 80, width: 35, rotate: 110 },
  { top: 20,  left: 45, width: 42, rotate: 165 },
  { top: 85,  left: 15, width: 60, rotate: 20  },
  { top: 48,  left: 70, width: 25, rotate: 88  },
  { top: 90,  left: 50, width: 48, rotate: 55  },
]

function PatinaOverlay({ level }: { level: number }) {
  if (level < 0.1) return null

  return (
    <>
      {/* スクラッチテクスチャ */}
      <div
        className="absolute inset-0 pointer-events-none rounded-xl overflow-hidden"
        style={{ opacity: level * 0.15 }}
      >
        {PATINA_SCRATCHES.map((s, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              top:        `${s.top}%`,
              left:       `${s.left}%`,
              width:      `${s.width}px`,
              height:     '1px',
              background: 'rgba(212,164,0,0.4)',
              transform:  `rotate(${s.rotate}deg)`,
            }}
          />
        ))}
      </div>
      {/* コーナーの焼け感 */}
      <div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 100% 100%, rgba(122,58,0,${level * 0.25}), transparent 60%)`,
        }}
      />
    </>
  )
}

// ── ドリンク記録ミニ一覧 ────────────────────────────────────
function DrinkHistory({ records }: { records: UserResidentCard['drinksRecorded'] }) {
  const recent = records.slice(-3).reverse()

  if (recent.length === 0) {
    return (
      <p className="text-[10px] text-fog-mid/40 font-mono text-center py-2">
        — 記録なし —
      </p>
    )
  }

  return (
    <div className="space-y-1">
      {recent.map(rec => (
        <div key={rec.id} className="flex items-center gap-2 text-[10px] font-mono">
          <div className="w-1 h-1 rounded-full bg-amber-gold/60 flex-shrink-0" />
          <span className="text-fog-light/70 truncate">{rec.sakeName}</span>
          <span className="text-fog-mid/40 flex-shrink-0 ml-auto">
            {new Date(rec.date).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── メインコンポーネント ──────────────────────────────────────
interface EvolvingResidentCardProps {
  card: UserResidentCard
}

export function EvolvingResidentCard({ card }: EvolvingResidentCardProps) {
  const theme      = RANK_THEME[card.rank]
  const rankInfo   = RANK_LABELS[card.rank]
  const [flip, setFlip] = useState(false)

  return (
    <div className="relative" style={{ perspective: '1000px' }}>
      {/* 外側グロー */}
      <div
        className="absolute inset-0 rounded-xl blur-xl opacity-30 pointer-events-none"
        style={{ background: theme.borderGlow }}
      />

      {/* カード本体 */}
      <div
        className="relative rounded-xl border overflow-hidden cursor-pointer select-none"
        style={{
          background:  theme.cardBg,
          borderColor: `${theme.borderGlow}40`,
          boxShadow:   `0 0 30px ${theme.borderGlow}20, inset 0 1px 0 rgba(255,255,255,0.04)`,
          transform:   flip ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transition:  'transform 0.6s ease',
          transformStyle: 'preserve-3d',
        }}
        onClick={() => setFlip(f => !f)}
      >
        {/* ── 表面 ── */}
        <div style={{ backfaceVisibility: 'hidden' }}>
          {/* パティナオーバーレイ */}
          <PatinaOverlay level={theme.patina} />

          {/* ヘッダー */}
          <div
            className="px-4 pt-4 pb-3 border-b"
            style={{ borderBottomColor: `${theme.borderGlow}20` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p
                  className="text-[9px] font-mono tracking-[0.2em] mb-1"
                  style={{ color: `${theme.rankColor}80` }}
                >
                  BREW-ROOTS · DIGITAL 住民票
                </p>
                <p
                  className="text-xl font-light"
                  style={{
                    color:      theme.rankColor,
                    textShadow: `0 0 8px ${theme.borderGlow}`,
                  }}
                >
                  {rankInfo.ja}
                </p>
                <p
                  className="text-[9px] font-mono tracking-widest mt-0.5"
                  style={{ color: `${theme.rankColor}50` }}
                >
                  {rankInfo.en.toUpperCase()}
                </p>
              </div>

              {/* 住民票ナンバー */}
              <div className="text-right">
                <p
                  className="text-[8px] font-mono"
                  style={{ color: `${theme.inkColor}40` }}
                >
                  #
                </p>
                <p
                  className="text-sm font-mono"
                  style={{ color: `${theme.inkColor}60` }}
                >
                  {card.userId.slice(0, 8).toUpperCase()}
                </p>
              </div>
            </div>
          </div>

          {/* 熟成度バー */}
          <div className="px-4 py-3">
            <div className="flex items-center justify-between mb-2">
              <p
                className="text-[9px] font-mono tracking-widest"
                style={{ color: `${theme.rankColor}60` }}
              >
                熟成度
              </p>
              <p
                className="text-sm font-mono"
                style={{ color: theme.rankColor }}
              >
                {card.maturityLevel}<span className="text-[10px] opacity-60">%</span>
              </p>
            </div>
            <MaturityBar level={card.maturityLevel} color={theme.rankColor} />
          </div>

          {/* 統計 */}
          <div className="px-4 py-2 grid grid-cols-3 gap-2 text-center">
            {[
              { label: '呑んだ記録', value: card.drinksRecorded.length, unit: '本' },
              { label: '繋がった島', value: card.islandsConnected.length, unit: '島' },
              { label: '住民票の日齢', value: card.cardAgeDays, unit: '日' },
            ].map(({ label, value, unit }) => (
              <div key={label}>
                <p
                  className="text-base font-mono"
                  style={{ color: theme.rankColor }}
                >
                  {value}
                  <span
                    className="text-[9px] ml-0.5"
                    style={{ color: `${theme.rankColor}60` }}
                  >
                    {unit}
                  </span>
                </p>
                <p
                  className="text-[8px] font-mono mt-0.5"
                  style={{ color: `${theme.inkColor}40` }}
                >
                  {label}
                </p>
              </div>
            ))}
          </div>

          {/* 待機クロック */}
          <div
            className="mx-4 mb-3 px-3 py-2 rounded-lg border"
            style={{
              background:  `${theme.borderGlow}08`,
              borderColor: `${theme.borderGlow}20`,
            }}
          >
            <WaitingClock days={card.totalWaitingDays} />
            <p
              className="text-[8px] font-mono text-center mt-1"
              style={{ color: `${theme.inkColor}30` }}
            >
              欠航中の待機時間（共に島を想った時間）
            </p>
          </div>

          {/* フリップヒント */}
          <p
            className="text-[8px] font-mono text-center pb-3"
            style={{ color: `${theme.inkColor}20` }}
          >
            タップで記録を見る →
          </p>
        </div>
      </div>

      {/* 裏面：飲んだ記録 */}
      <div
        className="
          absolute inset-0 rounded-xl border overflow-hidden
          flex flex-col px-4 py-4
        "
        style={{
          background:      theme.cardBg,
          borderColor:     `${theme.borderGlow}40`,
          backfaceVisibility: 'hidden',
          transform:       'rotateY(180deg)',
        }}
      >
        <p
          className="text-[9px] font-mono tracking-widest mb-3"
          style={{ color: `${theme.rankColor}60` }}
        >
          DRINK LOG — 最近の記録
        </p>
        <DrinkHistory records={card.drinksRecorded} />

        {/* 島との繋がりリスト */}
        <div className="mt-4">
          <p
            className="text-[9px] font-mono tracking-widest mb-2"
            style={{ color: `${theme.rankColor}60` }}
          >
            CONNECTED ISLANDS
          </p>
          <div className="flex flex-wrap gap-1">
            {card.islandsConnected.map(id => (
              <span
                key={id}
                className="text-[9px] px-2 py-0.5 rounded-full font-mono"
                style={{
                  background:  `${theme.borderGlow}15`,
                  color:       `${theme.rankColor}aa`,
                  border:      `1px solid ${theme.borderGlow}30`,
                }}
              >
                {id}
              </span>
            ))}
          </div>
        </div>

        {/* テロワール共鳴 */}
        <div className="mt-auto pt-4 border-t" style={{ borderTopColor: `${theme.borderGlow}20` }}>
          <p
            className="text-[10px] italic leading-relaxed"
            style={{ color: `${theme.inkColor}50` }}
          >
            「ゆらぎを恐れるな。それが島酒の本質だ。」
          </p>
        </div>
      </div>
    </div>
  )
}
