// ────────────────────────────────────────────────────────────
//  BREW-ROOTS — 型定義
//  島の「ゆらぎ」をデータで表現するための型システム
// ────────────────────────────────────────────────────────────

/** 島の気象状態 */
export type WeatherCondition =
  | 'calm'   // 凪
  | 'cloudy' // 曇天
  | 'rain'   // 雨
  | 'storm'  // 嵐
  | 'fog';   // 霧

/** 航路の運航状態 */
export type OperationalStatus =
  | 'operating'  // 運航中
  | 'delayed'    // 遅延
  | 'cancelled'  // 欠航（＝熟成の時間）
  | 'irregular'; // 条件付き運航

/** 島の「今の気分」— アプリ全体の空気感を決定する */
export type IslandMood =
  | 'serene'   // 静謐・凪
  | 'wild'     // 野性・嵐
  | 'brewing'  // 醸造・湿った空気
  | 'dormant'; // 休眠・霧

/** ガブリエラ・マショーリ氏の知見を格納するテロワール情報 */
export interface TerriorCharacteristics {
  /** 島酒の一次フレーバープロファイル */
  primaryFlavors: string[];
  /** 野生酵母の存在感 */
  wildYeastPresence: 'high' | 'medium' | 'low';
  /** 発酵に関する詩的なノート */
  fermentationNotes: string;
  /** ヴィンテージごとの味の振れ幅 */
  vintageVariability: 'extreme' | 'high' | 'moderate' | 'stable';
  /** 今年のヴィンテージが持つ固有の個性 */
  currentYearCharacter: string;
  /** 酒の魂を一言で表す詩的な共鳴語 */
  resonance: string;
}

/** 地形プロファイル */
export interface TerrainProfile {
  /** 最高標高 */
  maxElevation: string;
  /** 火山島かどうか */
  volcanic: boolean;
  /** 森林被覆率 (%) */
  forestCoverage: number;
  /** 海岸線のタイプ */
  coastlineType: 'cliffed' | 'sandy' | 'mixed';
}

/** 気象ステータス（リアルタイムAPIからの想定） */
export interface WeatherStatus {
  condition: WeatherCondition;
  /** 風速 km/h */
  windSpeed: number;
  /** 波高 m */
  waveHeight: number;
  /** 視程 km */
  visibility: number;
  /** 詩的な気象描写 */
  poeticDescription: string;
  lastUpdated: Date;
}

/** 航路運航情報 */
export interface OperationalInfo {
  status: OperationalStatus;
  operator: string;
  nextDeparture?: string;
  /** 欠航・遅延の理由 */
  reason?: string;
  /** 欠航継続日数 */
  cancelledDays?: number;
}

/** 内地（東京）の取扱店舗ピン */
export interface StorePin {
  id: string;
  name: string;
  address: string;
  /** 在庫のある島のID */
  stockedIslandIds: string[];
  lat: number;
  lon: number;
  /** 島との繋がりの強さ 0–1 */
  connectionStrength: number;
  /** マップ上のSVG座標（正規化）*/
  mapPos: { x: number; y: number };
}

/** 島の完全なデータ構造 */
export interface Island {
  id: string;
  /** 日本語名 */
  name: string;
  /** 読み仮名 */
  nameReading: string;
  /** 英語名 */
  nameEn: string;
  lat: number;
  lon: number;
  /** 人口 */
  population: number;
  /** 面積 km² */
  area: number;
  /** 東京からの距離 km */
  distanceFromTokyo: number;
  /** アクセス手段と所要時間 */
  accessDescription: string;

  // ── 醸造・酒 ──────────────────────────────
  /** 島酒の銘柄情報 */
  sake: {
    name: string;
    type: '島焼酎' | '青酎' | '八丈島焼酎' | '島酒';
    producer: string;
    /** 酒の物語 */
    story: string;
  }[];

  // ── テロワール（マショーリ氏のフレームワーク）───
  terroir: TerriorCharacteristics;

  // ── 地形 ──────────────────────────────────
  terrain: TerrainProfile;

  // ── ライブデータ ──────────────────────────
  weather: WeatherStatus;
  operations: OperationalInfo;

  // ── ナラティブ要素 ────────────────────────
  /** 島の神話・物語 */
  lore: string;
  /** 今の島の気分 */
  currentMood: IslandMood;

  // ── ビジュアル設定 ────────────────────────
  /** SVGマップ上のXY座標（0–500, 0–900スケール）*/
  mapPos: { x: number; y: number };
  /** プライマリグロー色 */
  glowColor: string;
  /** アクセントカラー */
  accentColor: string;

  // ── 内地との繋がり ────────────────────────
  connectedStores: StorePin[];
}

// ── ユーザー住民票 ──────────────────────────────────────────

export type ResidentRank =
  | 'island-curious'    // 島に興味を持ちはじめた人
  | 'sea-watcher'       // 海を眺め続ける人
  | 'waiting-devotee'   // 欠航を共に待ちつづける人
  | 'brew-pilgrim'      // 醸造の巡礼者
  | 'deep-root';        // 深根 — 完全なる島人

export const RANK_LABELS: Record<ResidentRank, { ja: string; en: string; threshold: number }> = {
  'island-curious':  { ja: '島想い',     en: 'Island Curious',  threshold: 0   },
  'sea-watcher':     { ja: '潮待ち人',   en: 'Sea Watcher',     threshold: 10  },
  'waiting-devotee': { ja: '欠航の番人', en: 'Waiting Devotee', threshold: 30  },
  'brew-pilgrim':    { ja: '醸造の旅人', en: 'Brew Pilgrim',    threshold: 60  },
  'deep-root':       { ja: '深根',       en: 'Deep Root',       threshold: 100 },
}

export interface DrinkRecord {
  id: string;
  islandId: string;
  sakeName: string;
  date: Date;
  notes?: string;
  /** 記録時の島の天気 */
  weatherAtTime?: WeatherCondition;
  /** 記録時の運航状態 */
  operationalStatusAtTime?: OperationalStatus;
}

/** ユーザーの住民票データ */
export interface UserResidentCard {
  userId: string;
  rank: ResidentRank;
  /** 欠航中にアプリを開いた累積日数 */
  totalWaitingDays: number;
  /** 呑んだ記録 */
  drinksRecorded: DrinkRecord[];
  /** 繋がりを持った島のID一覧 */
  islandsConnected: string[];
  /** 住民票の年齢（初回利用からの日数）*/
  cardAgeDays: number;
  /** 熟成度 0–100 */
  maturityLevel: number;
  lastUpdated: Date;
}

// ── ナラティブ生成コンテキスト ──────────────────────────────

export type TimeOfDay = 'dawn' | 'morning' | 'afternoon' | 'evening' | 'night' | 'deep-night';
export type Season    = 'spring' | 'summer' | 'autumn' | 'winter';

/** narrativeGenerator.ts に渡すコンテキスト */
export interface NarrativeContext {
  userWeather?:   WeatherCondition;
  userLocation?:  { lat: number; lon: number; city: string };
  islands:        Island[];
  timeOfDay:      TimeOfDay;
  season:         Season;
}

/** 生成されたナラティブ */
export interface GeneratedNarrative {
  /** 1行の詩的キャッチコピー */
  headline: string;
  /** サブテキスト */
  subtext:  string;
  /** ナラティブの種別 */
  type: 'synchro' | 'counter-support' | 'vintage-call' | 'tide-turn' | 'ambient';
  /** 対象の島ID（ある場合）*/
  targetIslandId?: string;
  /** 感情的トーン */
  emotionalTone: 'empathy' | 'defiance' | 'reverence' | 'longing' | 'celebration';
}
