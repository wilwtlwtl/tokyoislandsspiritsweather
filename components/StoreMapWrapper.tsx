'use client'

// ────────────────────────────────────────────────────────────
//  StoreMapWrapper — Leaflet の SSR 問題を回避するラッパー
//
//  Leaflet は window/document に依存するため、
//  Next.js App Router での SSR 時にクラッシュする。
//  dynamic import + ssr:false で クライアント専用レンダリングにする。
// ────────────────────────────────────────────────────────────

import dynamic from 'next/dynamic'
import type { Store } from '@/types/store'

// SSR を完全に無効化して読み込む
const StoreMap = dynamic(() => import('@/components/StoreMap'), {
  ssr: false,
  loading: () => (
    <div
      className="w-full rounded-xl border border-sea-light/15 flex items-center justify-center"
      style={{ height: '520px', background: '#0a1628' }}
    >
      <div className="text-center space-y-3">
        {/* 波紋ローディング */}
        <div className="relative w-12 h-12 mx-auto">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="absolute inset-0 rounded-full border border-teal-glow/40"
              style={{
                animation: `pulse-teal 2s ease-in-out ${i * 0.6}s infinite`,
              }}
            />
          ))}
          <div
            className="absolute inset-0 m-auto w-3 h-3 rounded-full"
            style={{ background: '#2a7a6a', boxShadow: '0 0 8px #2a7a6a' }}
          />
        </div>
        <p className="text-[11px] font-mono text-fog-mid/50">
          マップを読み込んでいます...
        </p>
      </div>
    </div>
  ),
})

interface StoreMapWrapperProps {
  stores: Store[]
  cancelledIslandIds?: string[]
}

export function StoreMapWrapper({ stores, cancelledIslandIds }: StoreMapWrapperProps) {
  return <StoreMap stores={stores} cancelledIslandIds={cancelledIslandIds} />
}
