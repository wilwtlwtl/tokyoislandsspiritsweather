import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TOKYO ISLANDS NODE : BREW-ROOTS',
  description: '東京11島の「今」と内地を繋ぐ島酒・青酎プラットフォーム。不便さを豊かさに、ゆらぎを価値に。',
  keywords: ['青酎', '島酒', '東京諸島', '青ヶ島', '八丈島', '島焼酎', '関係人口'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className="min-h-screen antialiased"
        style={{ background: '#050d1a', color: '#c8d4e0' }}
      >
        {children}
      </body>
    </html>
  )
}
