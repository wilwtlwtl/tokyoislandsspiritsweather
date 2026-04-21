// ────────────────────────────────────────────────────────────
//  BREW-ROOTS — ナラティブ生成エンジン
//
//  このモジュールは、島の「今」を読み取り、
//  ユーザーの心を動かす言葉を生成する詩的アルゴリズムである。
//
//  二つの核心的モード：
//  [シンクロ]       — 内地と島が同じ空の下にある共感
//  [逆張り応援]     — 島が閉ざされた今こそ、内地で文化を灯す義理
// ────────────────────────────────────────────────────────────

import type {
  Island,
  NarrativeContext,
  GeneratedNarrative,
  WeatherCondition,
  TimeOfDay,
  Season,
} from '@/types'

// ── 詩的フレーズバンク ────────────────────────────────────────

const SYNCHRO_RAIN: string[] = [
  '今、あなたと{island}は同じ雨の中にいる。',
  '{island}の雨音が、あなたの窓を叩いている。',
  '同じ空の下で降っている雨。その距離を、青酎が埋める。',
  '雨は内地と島を繋ぐ、見えない橋である。',
  '{island}と同じ雨粒を受けている今夜、一杯どうですか。',
]

const SYNCHRO_STORM: string[] = [
  '嵐は、{island}とあなたを同時に揺らしている。',
  '今夜の風は{island}から吹いてくる。その力を、杯に受けろ。',
  '{island}の海が唸っている。内地の今夜も、揺れてみよう。',
]

const SYNCHRO_CALM: string[] = [
  '今夜、{island}の海も静かだ。その凪を、舌に乗せよう。',
  'この穏やかさは、{island}と今、共鳴している。',
  '凪の夜は島と内地の距離が最も縮まる。青酎を開けよう。',
]

const SYNCHRO_FOG: string[] = [
  '霧の向こうに{island}がある。あなたの部屋も、今夜は霧の中。',
  '{island}と同じ霧の中にいる。視界の先に何を見るか。',
]

// ── 逆張り応援（欠航・嵐時）──────────────────────────────────
const COUNTER_SUPPORT_CANCELLED: string[] = [
  '{island}が今日も欠航した。{days}日目。その分だけ、内地で文化を灯そう。',
  '船が出ない今日、{island}の青酎は内地の店で時間を重ねている。',
  '欠航は終わりじゃない。熟成の始まりだ。{island}の酒を開けよう。',
  '{days}日、{island}へ繋がる海が閉じている。だからこそ今夜、内地の灯を消すな。',
  '{island}は嵐の中。でも青酎は今夜、あなたの隣にある。',
  'カルデラの底で、それでも酒は醸されている。{island}、{days}日目の欠航。',
  '島が動けない夜は、島の文化をこちらで守る番だ。',
  'ヘリも船も飛ばない{island}の今夜。その孤独と、一緒に呑もう。',
  '{days}日ぶりに変わらない{island}の空。不変という名の、深い味がする。',
]

const COUNTER_SUPPORT_STORM: string[] = [
  '{island}の嵐が5日目に入った。島の酒に、その野性を感じよう。',
  '波高{wave}m。{island}へ渡る者を今夜、海が許さない。内地でその魂を飲め。',
  '{island}が嵐に包まれている今、島の力を内地に伝える責任がある。',
  '嵐の夜の青酎は、普段の三倍うまい。{island}の今夜が証明している。',
]

// ── ヴィンテージ呼びかけ ─────────────────────────────────────
const VINTAGE_CALL: string[] = [
  '今年の{island}、{character}',
  '{island}のヴィンテージは、今年だけの言葉を持っている。',
  '毎年変わる青酎は、毎年新しい人生だ。今年の{island}に会いに行こう。',
  'ゆらぎを恐れるな。{island}の酒は、ゆらぎが本質だ。',
]

// ── 時間帯・季節による環境ナラティブ ────────────────────────
const AMBIENT: string[] = [
  '今夜の{timeLabel}、島は何を醸しているだろう。',
  '{seasonLabel}の{island}、その空気ごと一杯に閉じ込めた。',
  '遠くて近い、近くて遠い。それが島酒の正体だ。',
  '飲む、ということは、その土地に行くことだ。',
  '一升瓶の中に、{island}までの海が入っている。',
]

// ── サブテキストバンク ───────────────────────────────────────
const SUBTEXT_CANCELLED =
  '内地の取扱店で在庫をご確認ください。欠航中の今こそ、島の文化を支える時。'
const SUBTEXT_STORM =
  '嵐の中でも、島の酒は内地で息をしています。'
const SUBTEXT_SYNCHRO =
  '同じ空の下、島と繋がる一杯。'
const SUBTEXT_VINTAGE =
  'ヴィンテージごとの個性こそが、青酎の誇りです。'
const SUBTEXT_AMBIENT =
  '東京から358km先、青ヶ島の今夜。'

// ── ヘルパー関数 ──────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{${key}}`
  )
}

function getTimeLabel(t: TimeOfDay): string {
  const map: Record<TimeOfDay, string> = {
    dawn:       '夜明け',
    morning:    '朝',
    afternoon:  '午後',
    evening:    '夕暮れ',
    night:      '夜',
    'deep-night': '深夜',
  }
  return map[t]
}

function getSeasonLabel(s: Season): string {
  const map: Record<Season, string> = {
    spring: '春の',
    summer: '夏の',
    autumn: '秋の',
    winter: '冬の',
  }
  return map[s]
}

// ── ナラティブ選択ロジック ────────────────────────────────────

/**
 * 最もドラマチックな島を選ぶ優先度：
 * 1. 欠航中の島（欠航日数が多いほど優先）
 * 2. 嵐の島
 * 3. 霧・悪天候の島
 * 4. シンクロ可能な島
 * 5. 最も遠い島（青ヶ島優先）
 */
function selectFocusIsland(islands: Island[]): Island {
  const cancelled = islands
    .filter(i => i.operations.status === 'cancelled')
    .sort((a, b) => (b.operations.cancelledDays ?? 0) - (a.operations.cancelledDays ?? 0))
  if (cancelled.length > 0) return cancelled[0]

  const storm = islands.filter(i => i.weather.condition === 'storm')
  if (storm.length > 0) return storm[Math.floor(Math.random() * storm.length)]

  const fog = islands.filter(i => i.weather.condition === 'fog')
  if (fog.length > 0) return fog[Math.floor(Math.random() * fog.length)]

  // 青ヶ島をデフォルトに
  return islands.find(i => i.id === 'aogashima') ?? islands[0]
}

/**
 * ユーザーの天気と島の天気が「シンクロ」しているか判定
 */
function isSynchro(
  userWeather: WeatherCondition | undefined,
  island: Island
): boolean {
  if (!userWeather) return false
  const iw = island.weather.condition
  // rain↔rain / storm↔storm / fog↔fog / calm↔calm が一致
  if (userWeather === iw) return true
  // 「雨」と「嵐」は近いシンクロとして扱う
  if (userWeather === 'rain' && iw === 'storm') return true
  if (userWeather === 'storm' && iw === 'rain') return true
  return false
}

// ── メイン生成関数 ────────────────────────────────────────────

/**
 * 現在のコンテキストから最も感情的に適切なナラティブを生成する
 */
export function generateNarrative(ctx: NarrativeContext): GeneratedNarrative {
  const focus = selectFocusIsland(ctx.islands)
  const timeLabel = getTimeLabel(ctx.timeOfDay)
  const seasonLabel = getSeasonLabel(ctx.season)

  const vars = {
    island:    focus.name,
    days:      focus.operations.cancelledDays ?? 1,
    wave:      focus.weather.waveHeight.toFixed(1),
    character: focus.terroir.currentYearCharacter.slice(0, 30),
    timeLabel,
    seasonLabel,
  }

  // ─ パターン1: 逆張り応援（欠航）────────────────────────────
  if (focus.operations.status === 'cancelled') {
    return {
      headline:      interpolate(pick(COUNTER_SUPPORT_CANCELLED), vars),
      subtext:       SUBTEXT_CANCELLED,
      type:          'counter-support',
      targetIslandId: focus.id,
      emotionalTone: 'defiance',
    }
  }

  // ─ パターン2: 逆張り応援（嵐）──────────────────────────────
  if (focus.weather.condition === 'storm' && focus.operations.status !== 'operating') {
    return {
      headline:      interpolate(pick(COUNTER_SUPPORT_STORM), vars),
      subtext:       SUBTEXT_STORM,
      type:          'counter-support',
      targetIslandId: focus.id,
      emotionalTone: 'defiance',
    }
  }

  // ─ パターン3: シンクロ ──────────────────────────────────────
  if (isSynchro(ctx.userWeather, focus)) {
    const synchroBank: Record<string, string[]> = {
      rain:    SYNCHRO_RAIN,
      storm:   SYNCHRO_STORM,
      calm:    SYNCHRO_CALM,
      fog:     SYNCHRO_FOG,
      cloudy:  SYNCHRO_RAIN, // 曇天は雨に近い共感
    }
    const bank = synchroBank[ctx.userWeather ?? 'calm'] ?? SYNCHRO_CALM
    return {
      headline:      interpolate(pick(bank), vars),
      subtext:       SUBTEXT_SYNCHRO,
      type:          'synchro',
      targetIslandId: focus.id,
      emotionalTone: 'empathy',
    }
  }

  // ─ パターン4: ヴィンテージ呼びかけ（30%の確率で挿入）────────
  if (Math.random() < 0.3) {
    return {
      headline:      interpolate(pick(VINTAGE_CALL), vars),
      subtext:       SUBTEXT_VINTAGE,
      type:          'vintage-call',
      targetIslandId: focus.id,
      emotionalTone: 'reverence',
    }
  }

  // ─ パターン5: アンビエント ──────────────────────────────────
  return {
    headline:      interpolate(pick(AMBIENT), vars),
    subtext:       SUBTEXT_AMBIENT,
    type:          'ambient',
    targetIslandId: focus.id,
    emotionalTone: 'longing',
  }
}

/**
 * 複数のナラティブをプリフェッチし、ローテーションに備える
 */
export function generateNarrativeQueue(
  ctx: NarrativeContext,
  count: number = 5
): GeneratedNarrative[] {
  return Array.from({ length: count }, () => generateNarrative(ctx))
}

/**
 * 現在の時刻から TimeOfDay を判定する
 */
export function getCurrentTimeOfDay(): TimeOfDay {
  const h = new Date().getHours()
  if (h >= 5  && h <  8) return 'dawn'
  if (h >= 8  && h < 12) return 'morning'
  if (h >= 12 && h < 17) return 'afternoon'
  if (h >= 17 && h < 20) return 'evening'
  if (h >= 20 && h < 24) return 'night'
  return 'deep-night'
}

/**
 * 現在の月から Season を判定する
 */
export function getCurrentSeason(): Season {
  const m = new Date().getMonth() + 1
  if (m >= 3 && m <= 5)  return 'spring'
  if (m >= 6 && m <= 8)  return 'summer'
  if (m >= 9 && m <= 11) return 'autumn'
  return 'winter'
}
