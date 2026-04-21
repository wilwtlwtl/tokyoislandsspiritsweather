// ────────────────────────────────────────────────────────────
//  GI東京島酒・青酎 マップアプリ — ストア型定義
//
//  収集ルート（DataRoute）が全型の中心にある。
//  どこから来た情報かを記録することが、信頼性の根拠になる。
//
//  Route 1 : 公式認定リスト・蔵元Webサイト（最高信頼度）
//  Route 2 : SNS・ブログ・卸業者推薦（中信頼度）
//  Route 3 : ユーザー投稿・クラウドソーシング（要検証）
// ────────────────────────────────────────────────────────────

// ── 基本列挙型 ────────────────────────────────────────────────

/** 東京11島のID */
export type IslandId =
  | 'oshima'      // 大島
  | 'toshima'     // 利島
  | 'niijima'     // 新島
  | 'shikinejima' // 式根島
  | 'kozushima'   // 神津島
  | 'miyakejima'  // 三宅島
  | 'mikurajima'  // 御蔵島
  | 'hachijojima' // 八丈島
  | 'aogashima'   // 青ヶ島（青酎の聖地）
  | 'chichijima'  // 父島（小笠原）
  | 'hahajima'    // 母島（小笠原）

/** データ収集ルート番号 */
export type DataRoute = 1 | 2 | 3

/**
 * 収集ソースの種別
 * - Route 1 系: official_gi_list / brewery_website / official_store_list
 * - Route 2 系: sns_* / blog / wholesaler_recommendation
 * - Route 3 系: user_submission / crowdsource
 */
export type RouteSourceType =
  | 'official_gi_list'          // Route 1: GI指定機関の公式認定店リスト
  | 'brewery_website'           // Route 1: 蔵元公式サイトの取扱店ページ
  | 'official_store_list'       // Route 1: 都・観光協会等の公式掲載
  | 'sns_twitter'               // Route 2: Twitter / X
  | 'sns_instagram'             // Route 2: Instagram
  | 'blog'                      // Route 2: ブログ・記事
  | 'wholesaler_recommendation' // Route 2: 卸業者・問屋推薦
  | 'user_submission'           // Route 3: ユーザー直接投稿
  | 'crowdsource'               // Route 3: クラウドソーシング由来
  | 'manual_entry'              // 管理者による手動入力

/** 店舗カテゴリ */
export type StoreCategory =
  | 'restaurant'     // 飲食店（食事メイン）
  | 'izakaya'        // 居酒屋
  | 'bar'            // バー・立ち飲み
  | 'liquor_store'   // 酒販店（小売）
  | 'online_store'   // オンラインショップ
  | 'island_direct'  // 島の直販所・道の駅
  | 'hotel'          // 宿泊施設併設バー等

/** 在庫レベル（鮮度のある情報であることが前提）*/
export type StockLevel = 'rich' | 'normal' | 'limited' | 'unknown'

// ── 座標 ─────────────────────────────────────────────────────

/**
 * 緯度経度座標
 * lat / lng が null の場合は「ジオコーディング待ち」のプレースホルダー。
 * 住所からの一括補完スクリプトが後から埋める設計。
 */
export interface Coordinates {
  /** 緯度。null = 要ジオコーディング */
  lat: number | null
  /** 経度。null = 要ジオコーディング */
  lng: number | null
  /** ジオコーディング完了フラグ */
  geocoded: boolean
  /** ジオコーディング実行日時 (ISO 8601) */
  geocodedAt?: string
  /** 使用したジオコーダー (例: 'google', 'mapbox', 'nominatim') */
  geocoder?: string
}

// ── 収集ソース管理 ────────────────────────────────────────────

/**
 * どのルート・手段でこのデータを得たかを記録するメタ情報。
 * データの信頼性評価と更新管理の基盤になる。
 */
export interface DataSource {
  /** 収集ルート番号 (1=公式, 2=SNS/卸, 3=ユーザー) */
  route: DataRoute
  /** 収集ソースの種別 */
  sourceType: RouteSourceType
  /** 収集元URL（ページURL・投稿URLなど）*/
  sourceUrl?: string
  /** 収集日時 (ISO 8601) */
  collectedAt: string
  /** 収集者ID または 'system' */
  collectedBy?: string
  /**
   * 変換前の生テキスト。
   * PDFコピペやSNS投稿など、元データを保持しておく。
   * Claude Code での再クリーニングに使える。
   */
  rawText?: string
  /** 人手による確認済みフラグ */
  verified: boolean
  /** 確認日時 (ISO 8601) */
  verifiedAt?: string
  /** 確認者ID */
  verifiedBy?: string
}

// ── 在庫・取扱情報 ───────────────────────────────────────────

/** 特定の島の酒の取扱情報 */
export interface StockInfo {
  /** 対象島ID */
  islandId: IslandId
  /** 取扱銘柄IDのリスト */
  brandIds: string[]
  /** 在庫豊富さのレベル */
  stockLevel: StockLevel
  /** 最終在庫確認日 (ISO 8601) */
  lastConfirmedAt?: string
  /** 特記事項（「常時20種以上在庫」など）*/
  notes?: string
}

// ── 店舗マスタ ────────────────────────────────────────────────

/**
 * 飲食店・酒販店マスタ
 *
 * isOfficialPartner が true のレコードは Route 1 由来の認定店。
 * false の場合は Route 2/3 由来で、未確認の可能性がある。
 */
export interface Store {
  /** 一意識別子 (UUID v4 推奨) */
  id: string
  /** 店名 */
  name: string
  /** 店名よみがな */
  nameKana?: string
  /** 店舗カテゴリ */
  category: StoreCategory
  /** 住所（都道府県〜番地）*/
  address: string
  /** 住所詳細（ビル名・フロアなど）*/
  addressDetail?: string
  /** 都道府県 */
  prefecture: string
  /** 市区町村 */
  city: string
  /** 郵便番号 */
  postalCode?: string
  /** 座標（null = ジオコーディング待ち）*/
  coordinates: Coordinates

  // ── 公式認定フラグ ─────────────────────────────────────────
  /**
   * Route 1 の公式認定取扱店か。
   * true: GI認定機関や蔵元公式サイト掲載の認定店
   * false: SNS発見 / ユーザー投稿など
   */
  isOfficialPartner: boolean
  /** 認定日 (ISO 8601) ※ isOfficialPartner = true の場合 */
  officialCertifiedAt?: string
  /** 認定番号 */
  officialCertNumber?: string

  // ── 推し島 ────────────────────────────────────────────────
  /**
   * 「推し島」— 特に在庫が豊富・店主がこだわっている島。
   * マップ上での島↔店舗の連携表示に使用。
   */
  featuredIslandId?: IslandId
  /** 推し島コメント（「青酎全農家分揃えてます」など）*/
  featuredIslandComment?: string

  // ── 在庫情報 ──────────────────────────────────────────────
  stockInfo: StockInfo[]

  // ── 連絡先 ────────────────────────────────────────────────
  phone?: string
  website?: string
  instagram?: string
  twitter?: string

  // ── メタデータ ────────────────────────────────────────────
  /** データ収集ソース情報 */
  dataSource: DataSource
  /** レコード作成日時 (ISO 8601) */
  createdAt: string
  /** レコード最終更新日時 (ISO 8601) */
  updatedAt: string
  /** 公開フラグ（false = 非公開・削除済み）*/
  isActive: boolean
  /** 管理者メモ（内部用）*/
  adminNotes?: string
}

// ── 蔵元マスタ ────────────────────────────────────────────────

/**
 * 蔵元（醸造所）マスタ
 * 青ヶ島の場合は tojiName / tojiStyle が重要。
 * 農家ごとに異なる仕込みスタイルが「青酎の個性」を生む。
 */
export interface Brewery {
  id: string
  /** 所在島ID */
  islandId: IslandId
  /** 蔵元名・醸造所名 */
  name: string
  nameKana?: string
  address: string
  coordinates: Coordinates
  phone?: string
  website?: string
  /** 設立年 */
  establishedYear?: number

  // ── 青酎特有フィールド ────────────────────────────────────
  /** 杜氏名（青酎農家の場合は各農家名）*/
  tojiName?: string
  /** 仕込みスタイル・特徴（野生酵母の有無、麹種など）*/
  tojiStyle?: string
  /** 麹種（黒麹・黄麹・白麹・自家製など）*/
  kojiType?: string

  dataSource: DataSource
  createdAt: string
  updatedAt: string
  isActive: boolean
}

// ── 銘柄マスタ ────────────────────────────────────────────────

/**
 * 銘柄（ブランド）マスタ
 * GI認定フラグが重要。isGICertified = true の銘柄が
 * 「GI東京島酒」または「GI青酎」として保護されている。
 */
export interface Brand {
  id: string
  /** 生産蔵元ID */
  breweryId: string
  /** 生産島ID */
  islandId: IslandId
  /** 銘柄名 */
  name: string
  nameKana?: string
  /** 酒種 */
  type: '島焼酎' | '青酎' | '八丈島焼酎' | '島酒' | 'ラム' | 'みりん' | 'その他'

  // ── GI認定 ────────────────────────────────────────────────
  /**
   * GI（地理的表示）認定フラグ
   * 「GI東京島酒」または「GI青酎」として国税庁に認定済みか
   */
  isGICertified: boolean
  /** GI認定年 */
  giCertifiedYear?: number
  /** GI登録番号 */
  giNumber?: string
  /** GI区分（'gi_tokyo_shima_sake' | 'gi_aochuー）*/
  giCategory?: 'gi_tokyo_shima_sake' | 'gi_aochu'

  // ── スペック ──────────────────────────────────────────────
  alcoholPercentage?: number
  /** 原料（芋・麦・サトウキビ・粟など）*/
  baseIngredient?: string
  /** 麹種 */
  kojiType?: string
  /** 常圧 / 減圧 / 両方 */
  distillationMethod?: 'atmospheric' | 'reduced_pressure' | 'both'
  /** 説明・テイスティングノート */
  description?: string

  dataSource: DataSource
  createdAt: string
  updatedAt: string
  isActive: boolean
}

// ── JSONファイルのルート構造 ──────────────────────────────────

/**
 * stores.json / breweries.json / brands.json の共通ルート構造
 */
export interface StoresJsonRoot {
  /** スキーマバージョン */
  schemaVersion: string
  /** 最終更新日時 (ISO 8601) */
  lastUpdated: string
  /** 総件数 */
  totalCount: number
  stores: Store[]
}

export interface BreweriesJsonRoot {
  schemaVersion: string
  lastUpdated: string
  totalCount: number
  breweries: Brewery[]
}

export interface BrandsJsonRoot {
  schemaVersion: string
  lastUpdated: string
  totalCount: number
  brands: Brand[]
}
