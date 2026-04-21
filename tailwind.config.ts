import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 深夜の海 — the soul of the map
        sea: {
          abyss:  '#050d1a', // 深淵
          deep:   '#0a1628', // 深夜
          mid:    '#0f2540', // 月明かり
          light:  '#1a3a5c', // 夜明け前
          dawn:   '#1e4d7a', // 払暁
        },
        // 酒の琥珀 — the color of aged shochu
        amber: {
          abyss:  '#1a0800',
          deep:   '#3d1a00',
          mid:    '#7a3a00',
          glow:   '#c47a00',
          gold:   '#d4a400', // 欠航＝熟成のゴールド
          light:  '#f0c060',
          pale:   '#f7e0a0',
        },
        // 凪の碧 — calm teal of a windless sea
        teal: {
          deep:   '#0a2e26',
          mid:    '#0d4a3a',
          glow:   '#2a7a6a',
          light:  '#4ab8a0',
          pale:   '#80d4c0',
        },
        // 霧のヴェール — fog overlay
        fog: {
          dark:   '#1a2535',
          mid:    '#687895',
          light:  '#a0b2c8',
          pale:   '#d4e0ec',
          white:  '#eef4fa',
        },
      },
      fontFamily: {
        // 詩的な日本語フォント
        sans: ['var(--font-sans)', 'Noto Sans JP', 'sans-serif'],
        // 住民票・ヴィンテージ用
        mono: ['var(--font-mono)', 'Noto Sans Mono', 'monospace'],
      },
      backgroundImage: {
        'ocean-depth': 'radial-gradient(ellipse at 50% 0%, #1a3a5c 0%, #0a1628 40%, #050d1a 100%)',
        'amber-ferment': 'radial-gradient(ellipse at 50% 100%, #7a3a00 0%, #1a0800 60%, #050d1a 100%)',
        'fog-layer': 'linear-gradient(180deg, rgba(26,37,53,0.8) 0%, transparent 100%)',
        'island-glow-teal': 'radial-gradient(circle, rgba(42,122,106,0.4) 0%, transparent 70%)',
        'island-glow-gold': 'radial-gradient(circle, rgba(212,164,0,0.4) 0%, transparent 70%)',
        'island-glow-storm': 'radial-gradient(circle, rgba(122,58,0,0.4) 0%, transparent 70%)',
      },
      animation: {
        'pulse-teal':    'pulse-teal 2.5s ease-in-out infinite',
        'pulse-gold':    'pulse-gold 3.5s ease-in-out infinite',
        'pulse-storm':   'pulse-storm 1.8s ease-in-out infinite',
        'pulse-fog':     'pulse-fog 5s ease-in-out infinite',
        'wave-drift':    'wave-drift 8s ease-in-out infinite',
        'fog-drift':     'fog-drift 12s ease-in-out infinite alternate',
        'shimmer':       'shimmer 3s ease-in-out infinite',
        'typewriter':    'typewriter 2s steps(40) forwards',
        'maturity-fill': 'maturity-fill 2s ease-out forwards',
        'breathe':       'breathe 4s ease-in-out infinite',
        'tide':          'tide 6s ease-in-out infinite',
      },
      keyframes: {
        'pulse-teal': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%':       { opacity: '1',   transform: 'scale(1.3)' },
        },
        'pulse-gold': {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)',   boxShadow: '0 0 8px rgba(212,164,0,0.3)' },
          '50%':       { opacity: '1',   transform: 'scale(1.4)', boxShadow: '0 0 24px rgba(212,164,0,0.8)' },
        },
        'pulse-storm': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%':       { opacity: '1',   transform: 'scale(1.5)' },
        },
        'pulse-fog': {
          '0%, 100%': { opacity: '0.3' },
          '50%':       { opacity: '0.7' },
        },
        'wave-drift': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%':       { transform: 'translateY(-4px) rotate(0.5deg)' },
          '66%':       { transform: 'translateY(2px) rotate(-0.3deg)' },
        },
        'fog-drift': {
          '0%':   { transform: 'translateX(-5%) translateY(0%)', opacity: '0.3' },
          '100%': { transform: 'translateX(5%) translateY(-2%)',  opacity: '0.6' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'maturity-fill': {
          '0%':   { width: '0%' },
          '100%': { width: 'var(--fill-width)' },
        },
        'breathe': {
          '0%, 100%': { opacity: '0.7', transform: 'scale(1)' },
          '50%':       { opacity: '1',   transform: 'scale(1.02)' },
        },
        'tide': {
          '0%, 100%': { transform: 'scaleX(1)    scaleY(1)' },
          '50%':       { transform: 'scaleX(1.02) scaleY(0.98)' },
        },
      },
      boxShadow: {
        'island-teal':  '0 0 20px rgba(42,122,106,0.6), 0 0 40px rgba(42,122,106,0.3)',
        'island-gold':  '0 0 20px rgba(212,164,0,0.6),  0 0 40px rgba(212,164,0,0.3)',
        'island-storm': '0 0 20px rgba(122,58,0,0.6),   0 0 40px rgba(122,58,0,0.3)',
        'island-fog':   '0 0 16px rgba(128,144,168,0.4)',
        'card-glow':    '0 0 40px rgba(10,22,40,0.8), inset 0 1px 0 rgba(255,255,255,0.05)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
export default config
