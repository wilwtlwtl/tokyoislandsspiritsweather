'use client'

// ────────────────────────────────────────────────────────────
//  NarrativeBanner — 「今、呑むべき理由」を1行の詩として表示
//
//  このコンポーネントは画面の最上部に固定される。
//  アルゴリズムが選んだ一行が、波のように現れ、
//  しばらくの間ユーザーの目に宿り、そして次へ移る。
// ────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react'
import type { GeneratedNarrative } from '@/types'

interface NarrativeBannerProps {
  narratives: GeneratedNarrative[]
  /** ローテーション間隔 (ms) デフォルト8秒 */
  interval?: number
}

const TYPE_BADGE: Record<GeneratedNarrative['type'], { label: string; colorClass: string }> = {
  'synchro':       { label: 'SYNCHRO',       colorClass: 'text-teal-light border-teal-glow' },
  'counter-support': { label: '今こそ吞む時', colorClass: 'text-amber-gold border-amber-gold' },
  'vintage-call':  { label: 'VINTAGE',       colorClass: 'text-fog-pale  border-fog-mid'   },
  'tide-turn':     { label: 'TIDE',          colorClass: 'text-sea-dawn  border-sea-dawn'  },
  'ambient':       { label: '今の島',        colorClass: 'text-fog-light border-fog-dark'  },
}

export function NarrativeBanner({ narratives, interval = 8000 }: NarrativeBannerProps) {
  const [index, setIndex]     = useState(0)
  const [visible, setVisible] = useState(true)
  const [dots, setDots]       = useState(0)

  const current = narratives[index % narratives.length]

  // ── ローテーション ──────────────────────────────────────────
  const advance = useCallback(() => {
    setVisible(false)
    setTimeout(() => {
      setIndex(i => i + 1)
      setVisible(true)
    }, 600)
  }, [])

  useEffect(() => {
    const timer = setInterval(advance, interval)
    return () => clearInterval(timer)
  }, [advance, interval])

  // ── 待機中のドット演出（欠航応援の場合）────────────────────
  useEffect(() => {
    if (current?.type !== 'counter-support') return
    const t = setInterval(() => setDots(d => (d + 1) % 4), 700)
    return () => clearInterval(t)
  }, [current?.type])

  if (!current) return null

  const badge = TYPE_BADGE[current.type]
  const isCounterSupport = current.type === 'counter-support'

  return (
    <div
      className="
        sticky top-0 z-50
        border-b border-sea-light/20
        backdrop-blur-md
      "
      style={{
        background: isCounterSupport
          ? 'linear-gradient(135deg, rgba(26,8,0,0.92) 0%, rgba(10,22,40,0.95) 100%)'
          : 'linear-gradient(135deg, rgba(10,22,40,0.92) 0%, rgba(5,13,26,0.95) 100%)',
      }}
    >
      {/* ── 上部の薄い琥珀ライン ── */}
      <div
        className="h-px w-full"
        style={{
          background: isCounterSupport
            ? 'linear-gradient(90deg, transparent, #d4a400, #c47a00, transparent)'
            : 'linear-gradient(90deg, transparent, #2a7a6a, #1a3a5c, transparent)',
        }}
      />

      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* ── タイプバッジ ── */}
        <span
          className={`
            flex-shrink-0
            text-[10px] font-mono tracking-widest
            border rounded-sm px-2 py-0.5
            opacity-80
            ${badge.colorClass}
          `}
        >
          {badge.label}
        </span>

        {/* ── メインコピー ── */}
        <div
          className="flex-1 overflow-hidden"
          style={{
            transition: 'opacity 0.6s ease, transform 0.6s ease',
            opacity:    visible ? 1 : 0,
            transform:  visible ? 'translateY(0)' : 'translateY(-4px)',
          }}
        >
          <p
            className="
              text-sm md:text-base
              font-light tracking-wide
              leading-relaxed
              truncate
            "
            style={{
              color: isCounterSupport ? '#f0c060' : '#c8d4e0',
              textShadow: isCounterSupport
                ? '0 0 12px rgba(212,164,0,0.4)'
                : '0 0 12px rgba(42,122,106,0.3)',
            }}
          >
            {current.headline}
            {isCounterSupport && (
              <span className="text-amber-gold/60 ml-1">
                {'・'.repeat(dots)}
              </span>
            )}
          </p>
          <p className="text-[10px] mt-0.5 font-mono" style={{ color: '#8fa4bc' }}>
            {current.subtext}
          </p>
        </div>

        {/* ── 手動進む ── */}
        <button
          onClick={advance}
          className="
            flex-shrink-0
            text-fog-mid/40 hover:text-fog-light/70
            text-xs font-mono
            transition-colors duration-200
            ml-2
          "
          aria-label="次のナラティブへ"
        >
          →
        </button>
      </div>

      {/* ── 下部プログレスバー ── */}
      <ProgressBar
        key={index}
        duration={interval}
        color={isCounterSupport ? '#d4a400' : '#2a7a6a'}
      />
    </div>
  )
}

// ── プログレスバー ────────────────────────────────────────────
function ProgressBar({ duration, color }: { duration: number; color: string }) {
  return (
    <div className="h-px w-full bg-sea-deep/60 overflow-hidden">
      <div
        className="h-full"
        style={{
          background: color,
          width: '100%',
          transformOrigin: 'left',
          animation: `progress-shrink ${duration}ms linear forwards`,
        }}
      />
      <style jsx>{`
        @keyframes progress-shrink {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>
    </div>
  )
}
