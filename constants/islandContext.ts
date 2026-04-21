// ────────────────────────────────────────────────────────────
//  BREW-ROOTS — 11島のコンテキストデータ
//
//  このファイルは単なるデータストアではない。
//  それぞれの島が持つ「魂」と「ゆらぎ」を格納した、
//  デジタル上の島誌である。
// ────────────────────────────────────────────────────────────

import type { Island, StorePin } from '@/types'

// ── 内地の取扱店舗（SVGマップ用ピン）────────────────────────
// 実在店舗のみを登録する。stores.json が正マスター。
const MAINLAND_STORES: StorePin[] = []

// ── 11島のマスターデータ ──────────────────────────────────────
// 各島のデータは、実際の地誌・文化・醸造情報をもとに構成されている。
// weatherとoperationsは本番環境ではAPIから取得する。
// ここではUIの全状態を見せるためのデモデータを設定している。

export const ISLANDS: Island[] = [

  // 01. 大島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'oshima',
    name: '大島',
    nameReading: 'おおしま',
    nameEn: 'Oshima',
    lat: 34.751, lon: 139.354,
    population: 7500,
    area: 91.0,
    distanceFromTokyo: 120,
    accessDescription: 'ジェット船で約1時間45分',
    sake: [
      {
        name: '御神火',
        type: '島焼酎',
        producer: '大島酒造',
        story: '三原山の火が生んだ力強い焼酎。溶岩の黒土が育てるサツマイモが、野性の甘みを宿す。',
      },
    ],
    terroir: {
      primaryFlavors: ['黒糖の甘み', '火山灰のミネラル', 'バナナ様の香り'],
      wildYeastPresence: 'medium',
      fermentationNotes: '三原山の噴気が漂う仕込み蔵。火山性土壌のミネラルがキレのある後味をつくる。',
      vintageVariability: 'moderate',
      currentYearCharacter: '今年は初秋の長雨が原料芋を甘く育てた。例年より丸みのある仕上がり。',
      resonance: '火と土、そして海風のコントラスト',
    },
    terrain: {
      maxElevation: '三原山 758m',
      volcanic: true,
      forestCoverage: 65,
      coastlineType: 'cliffed',
    },
    weather: {
      condition: 'rain',
      windSpeed: 28,
      waveHeight: 2.1,
      visibility: 5,
      poeticDescription: '三原山に雲が垂れ込め、波は重く島を叩く。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'delayed',
      operator: '東海汽船',
      nextDeparture: '本日 14:30（遅延）',
      reason: '強風のため出発を約1時間遅延',
    },
    lore: '伊豆諸島最大の島。三原山は今も生きた火山であり、溶岩流の跡が黒い海岸を縁取る。島人は火と共に生き、その土から酒を生む。',
    currentMood: 'brewing',
    mapPos: { x: 218, y: 152 },
    glowColor: '#c47a00',
    accentColor: '#7a3a00',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('oshima')),
  },

  // 02. 利島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'toshima',
    name: '利島',
    nameReading: 'としま',
    nameEn: 'Toshima',
    lat: 34.519, lon: 139.285,
    population: 290,
    area: 4.1,
    distanceFromTokyo: 140,
    accessDescription: 'ジェット船で約2時間15分',
    sake: [
      {
        name: '椿樹液酵母 特別仕込み',
        type: '島焼酎',
        producer: '利島村役場委託醸造',
        story: '島を覆う椿林から採取した花酵母で醸す、世界で最も少ない生産量の一つ。一升瓶を手にする機会は奇跡に近い。',
      },
    ],
    terroir: {
      primaryFlavors: ['椿の花蜜', '海塩の余韻', '清澄な酸味'],
      wildYeastPresence: 'high',
      fermentationNotes: '島全体が椿に覆われ、仕込み水にも花の甘みが溶け込む。年産極少のため各ビンテージが伝説となる。',
      vintageVariability: 'extreme',
      currentYearCharacter: '今年は椿の開花が遅れ、酵母の個性が例年より艶やか。入手は困難を極める。',
      resonance: '希少性という名の美しさ',
    },
    terrain: {
      maxElevation: '宮塚山 508m',
      volcanic: true,
      forestCoverage: 88,
      coastlineType: 'cliffed',
    },
    weather: {
      condition: 'fog',
      windSpeed: 12,
      waveHeight: 1.2,
      visibility: 2,
      poeticDescription: '椿の香りを纏った霧が島を包む。視界の果てに輪郭だけが揺れている。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'irregular',
      operator: '東海汽船',
      nextDeparture: '本日 12:00（条件付き）',
      reason: '霧のため視程不足。改善次第出発',
    },
    lore: '伊豆諸島で最も小さく、最も人が少ない有人島。島面積の80%以上が椿林で覆われ、毎冬は一面の紅。その孤独が、ここにしかない酵母を育てた。',
    currentMood: 'dormant',
    mapPos: { x: 200, y: 222 },
    glowColor: '#8090a8',
    accentColor: '#3a4a60',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('toshima')),
  },

  // 03. 新島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'niijima',
    name: '新島',
    nameReading: 'にいじま',
    nameEn: 'Niijima',
    lat: 34.391, lon: 139.268,
    population: 2200,
    area: 23.8,
    distanceFromTokyo: 160,
    accessDescription: 'ジェット船で約2時間30分',
    sake: [
      {
        name: '島唐辛子焼酎 波来',
        type: '島焼酎',
        producer: '新島酒造',
        story: '新島特産の島唐辛子を使った個性派。白砂のビーチと激しい波が育てる、鋭く刺激的な一本。',
      },
    ],
    terroir: {
      primaryFlavors: ['島唐辛子の辛み', '白砂のクリーンさ', '柑橘の余韻'],
      wildYeastPresence: 'medium',
      fermentationNotes: '南から来る太平洋の風が仕込み蔵を冷やし、ゆっくりとした発酵を促す。',
      vintageVariability: 'high',
      currentYearCharacter: '今年の唐辛子は日照りが良く、例年より強い辛みと爽やかな香りを持つ。',
      resonance: '波と砂と辛み、せめぎ合う力',
    },
    terrain: {
      maxElevation: '宮塚山 432m',
      volcanic: false,
      forestCoverage: 42,
      coastlineType: 'sandy',
    },
    weather: {
      condition: 'calm',
      windSpeed: 8,
      waveHeight: 0.8,
      visibility: 25,
      poeticDescription: '白砂の浜に静かな波が寄せ、水平線まで青が続く。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'operating',
      operator: '東海汽船',
      nextDeparture: '本日 08:20',
    },
    lore: 'コーガ石という白い石材の産地として名高い。島全体が彫刻のような白さを持ち、打ち寄せる波の青と対照を成す。',
    currentMood: 'serene',
    mapPos: { x: 194, y: 280 },
    glowColor: '#2a7a6a',
    accentColor: '#0d4a3a',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('niijima')),
  },

  // 04. 式根島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'shikinejima',
    name: '式根島',
    nameReading: 'しきねじま',
    nameEn: 'Shikinejima',
    lat: 34.340, lon: 139.224,
    population: 550,
    area: 3.9,
    distanceFromTokyo: 165,
    accessDescription: 'ジェット船で約2時間45分',
    sake: [
      {
        name: '地鉈温泉仕込み',
        type: '島焼酎',
        producer: '式根島漁協特別頒布',
        story: '海辺の温泉水を仕込み水に使う、他に類を見ない醸造法。海と火の交わるところで生まれた、奇跡の一本。',
      },
    ],
    terroir: {
      primaryFlavors: ['硫黄の微かな香り', '海のミネラル', '温かな甘み'],
      wildYeastPresence: 'high',
      fermentationNotes: '温泉性の仕込み水がもたらす独自のミネラルバランスが、この島だけのフレーバーをつくる。',
      vintageVariability: 'extreme',
      currentYearCharacter: '温泉の湧出量が安定しており、ミネラル感が豊かな仕上がりが期待できる。',
      resonance: '海と地熱の結婚',
    },
    terrain: {
      maxElevation: '御山 99m',
      volcanic: true,
      forestCoverage: 55,
      coastlineType: 'mixed',
    },
    weather: {
      condition: 'cloudy',
      windSpeed: 15,
      waveHeight: 1.0,
      visibility: 12,
      poeticDescription: '厚い雲が空を覆うが、温泉からの湯気が海岸で揺れている。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'operating',
      operator: '東海汽船',
      nextDeparture: '本日 09:10',
    },
    lore: '新島の南に浮かぶ小さな島。海に面した露天温泉「地鉈温泉」は満潮時に海水と混ざり合う。島全体が温泉と海の境界線に立っている。',
    currentMood: 'brewing',
    mapPos: { x: 186, y: 310 },
    glowColor: '#4ab8a0',
    accentColor: '#0d4a3a',
    connectedStores: [],
  },

  // 05. 神津島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'kozushima',
    name: '神津島',
    nameReading: 'こうづしま',
    nameEn: 'Kozushima',
    lat: 34.220, lon: 139.141,
    population: 2000,
    area: 18.6,
    distanceFromTokyo: 180,
    accessDescription: 'ジェット船で約3時間',
    sake: [
      {
        name: '天上山の清水',
        type: '島焼酎',
        producer: '神津島酒造',
        story: '天上山に降った雨が何十年もかけて湧き出す清水で仕込む。時間を醸造する酒。',
      },
    ],
    terroir: {
      primaryFlavors: ['山の清水の純粋さ', '花崗岩のミネラル', '穏やかな甘み'],
      wildYeastPresence: 'low',
      fermentationNotes: '神津島は日本屈指の湧水量を誇る。その清澄さがそのまま酒の清らかさになる。',
      vintageVariability: 'stable',
      currentYearCharacter: '清水の湧出量は変わらず豊か。清澄さと穏やかさが調和した安定感のある年。',
      resonance: '時間が醸す、清らかさ',
    },
    terrain: {
      maxElevation: '天上山 572m',
      volcanic: false,
      forestCoverage: 70,
      coastlineType: 'mixed',
    },
    weather: {
      condition: 'calm',
      windSpeed: 5,
      waveHeight: 0.5,
      visibility: 30,
      poeticDescription: '天上山の頂きに薄雲がかかるだけで、海は鏡のように静まり返っている。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'operating',
      operator: '東海汽船',
      nextDeparture: '本日 09:30',
    },
    lore: '「水配りの神様」が諸島に水を配ったという伝説を持つ。天上山は高山植物の宝庫で、この島の湧水は奇跡と呼ばれる。',
    currentMood: 'serene',
    mapPos: { x: 176, y: 362 },
    glowColor: '#2a7a6a',
    accentColor: '#0d4a3a',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('kozushima')),
  },

  // 06. 三宅島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'miyakejima',
    name: '三宅島',
    nameReading: 'みやけじま',
    nameEn: 'Miyakejima',
    lat: 34.074, lon: 139.529,
    population: 2400,
    area: 55.5,
    distanceFromTokyo: 175,
    accessDescription: '船で約6時間半（夜行便あり）',
    sake: [
      {
        name: '雄山',
        type: '島焼酎',
        producer: '三宅島酒造',
        story: '2000年の大噴火の記憶を持つ雄山から、今も蒸気が上る。島民が戻ってきた後に醸された、復興の酒。',
      },
    ],
    terroir: {
      primaryFlavors: ['火山灰のスモーキーさ', '力強い大地感', '芋の深い甘み'],
      wildYeastPresence: 'high',
      fermentationNotes: '火山ガスの影響を受けた独特の土壌が、他では得られないスモーキーなニュアンスを芋に与える。',
      vintageVariability: 'high',
      currentYearCharacter: '雄山の活動は穏やかで、土壌のミネラルが豊富。力強さの中に柔らかさが宿る年。',
      resonance: '再生と火の記憶',
    },
    terrain: {
      maxElevation: '雄山 775m',
      volcanic: true,
      forestCoverage: 55,
      coastlineType: 'cliffed',
    },
    weather: {
      condition: 'storm',
      windSpeed: 52,
      waveHeight: 4.2,
      visibility: 3,
      poeticDescription: '嵐が雄山を包む。波頭が白く砕け、島全体が咆哮している。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'cancelled',
      operator: '東海汽船',
      reason: '強風・高波のため全便欠航',
      cancelledDays: 2,
    },
    lore: '度重なる噴火の歴史を持つ活火山の島。2000年の大噴火では全島民が避難。5年後に帰島した島人たちが、廃墟の中から島酒を再び醸した。',
    currentMood: 'wild',
    mapPos: { x: 288, y: 398 },
    glowColor: '#d4a400',
    accentColor: '#7a3a00',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('miyakejima')),
  },

  // 07. 御蔵島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'mikurajima',
    name: '御蔵島',
    nameReading: 'みくらじま',
    nameEn: 'Mikurajima',
    lat: 33.873, lon: 139.597,
    population: 280,
    area: 20.6,
    distanceFromTokyo: 200,
    accessDescription: '船で約8時間（三宅島経由）',
    sake: [
      {
        name: '御山の露',
        type: '島焼酎',
        producer: '御蔵島特別醸造組合',
        story: '原生林に降り注ぐ霧雨だけが仕込み水となる。イルカとともに息をする島の、神秘の一滴。',
      },
    ],
    terroir: {
      primaryFlavors: ['霧雨の清冷さ', '苔むした大地の深み', '野生の花の香り'],
      wildYeastPresence: 'high',
      fermentationNotes: '原生林に生きる野生酵母が蔵に自然落下する。制御不能な生命力がこの酒の本質。',
      vintageVariability: 'extreme',
      currentYearCharacter: '霧が多い年は酵母の多様性が増す。今年は特に複雑な香りのヴィンテージになりそうだ。',
      resonance: '野生との共存',
    },
    terrain: {
      maxElevation: '御山 851m',
      volcanic: false,
      forestCoverage: 95,
      coastlineType: 'cliffed',
    },
    weather: {
      condition: 'fog',
      windSpeed: 18,
      waveHeight: 2.8,
      visibility: 1,
      poeticDescription: '原生林が霧を纏い、島全体が宙に浮かんでいるように見える。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'cancelled',
      operator: '東海汽船',
      reason: '視程不足・高波のため欠航',
      cancelledDays: 3,
    },
    lore: '常に霧に包まれたこの島は、野生のイルカが棲む海と、人の手が入らない原生林だけで成り立つ。上陸できる日が年に130日程度しかない、秘境中の秘境。',
    currentMood: 'dormant',
    mapPos: { x: 298, y: 452 },
    glowColor: '#d4a400',
    accentColor: '#1a3a5c',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('mikurajima')),
  },

  // 08. 八丈島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'hachijojima',
    name: '八丈島',
    nameReading: 'はちじょうじま',
    nameEn: 'Hachijojima',
    lat: 33.110, lon: 139.800,
    population: 7100,
    area: 69.1,
    distanceFromTokyo: 287,
    accessDescription: '飛行機で約55分 / 船で約10時間半',
    sake: [
      {
        name: '八丈島焼酎 情け嶋',
        type: '八丈島焼酎',
        producer: '八丈興発',
        story: '芋麹を使う独自の黄麹仕込み。本土の焼酎とは一線を画す、南国の香りと優しい甘み。',
      },
      {
        name: '島の華',
        type: '八丈島焼酎',
        producer: '樫立酒造',
        story: '小規模蔵が守り続ける、幻の一本。黄麹の特性を最大限に引き出した、花のような香り。',
      },
    ],
    terroir: {
      primaryFlavors: ['黄麹の華やかさ', '南国フルーツの香り', '柔らかな甘み'],
      wildYeastPresence: 'medium',
      fermentationNotes: '黄麹を使う「八丈島焼酎」は本土焼酎とは根本的に異なる。温暖な気候が発酵を穏やかにし、フルーティーな香りを生む。',
      vintageVariability: 'moderate',
      currentYearCharacter: '温暖な春が早く訪れ、芋の糖度が高い。香り豊かで甘みの強いヴィンテージ。',
      resonance: '黄麹と南国の風、優雅な発酵',
    },
    terrain: {
      maxElevation: '八丈富士 854m',
      volcanic: true,
      forestCoverage: 60,
      coastlineType: 'mixed',
    },
    weather: {
      condition: 'calm',
      windSpeed: 10,
      waveHeight: 0.9,
      visibility: 22,
      poeticDescription: '八丈富士の裾野まで陽が差し込む、穏やかな凪の午前。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'operating',
      operator: '東海汽船 / ANA',
      nextDeparture: '本日 07:50（ANA便）',
    },
    lore: '「流人の島」として知られる歴史を持つが、今は焼酎と黄八丈（絹織物）で名高い文化の島。黄麹を守り続ける醸造家たちが、唯一無二の酒文化を繋いでいる。',
    currentMood: 'serene',
    mapPos: { x: 308, y: 558 },
    glowColor: '#2a7a6a',
    accentColor: '#0d4a3a',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('hachijojima')),
  },

  // 09. 青ヶ島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // このアプリの魂。青酎の聖地。
  {
    id: 'aogashima',
    name: '青ヶ島',
    nameReading: 'あおがしま',
    nameEn: 'Aogashima',
    lat: 32.461, lon: 139.763,
    population: 168,
    area: 5.9,
    distanceFromTokyo: 358,
    accessDescription: 'ヘリコプターで約20分（八丈島から）/ 船で約2時間半（就航率約50%）',
    sake: [
      {
        name: '青酎',
        type: '青酎',
        producer: '青ヶ島酒造 / 各農家',
        story: '日本最小の村で醸される、最も孤独な酒。各農家が独自の野生酵母で仕込むため、同じ「青酎」でも一軒一軒まったく異なる味がする。年によって全く別の酒になるのがこの酒の本質であり、誇りである。',
      },
    ],
    terroir: {
      primaryFlavors: ['野生酵母の複雑さ', '地熱のスモーキーさ', '孤独の深み'],
      wildYeastPresence: 'high',
      fermentationNotes:
        'カルデラの中の二重式火山が地熱を生み、その熱が仕込み蔵に独自の温度帯をつくる。各農家の「自家製麹」「自家製酵母」が、市販の焼酎とは一線を画す複雑さを生む。これはゆらぎではなく、個性である。',
      vintageVariability: 'extreme',
      currentYearCharacter:
        '今年の青酎は特に強い野生酵母の影響を受けており、香りは混沌としながらも、口に含むと静かな海のように落ち着く。ガブリエラ・マショーリ氏が「これは制御できない美しさだ」と評した年。',
      resonance: 'ゆらぎこそが本質。不完全さが完全性を超える。',
    },
    terrain: {
      maxElevation: '大凸部 423m',
      volcanic: true,
      forestCoverage: 72,
      coastlineType: 'cliffed',
    },
    weather: {
      condition: 'storm',
      windSpeed: 68,
      waveHeight: 6.0,
      visibility: 1,
      poeticDescription: '台風の余波が青ヶ島を飲み込んでいる。カルデラの底で、それでも酒が醸されつづける。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'cancelled',
      operator: '東邦航空（ヘリ）/ あおがしま丸',
      reason: '暴風のためヘリ・船便ともに全便欠航',
      cancelledDays: 5,
    },
    lore: 'カルデラの中にさらに小火山を持つ二重式火山。人口170人を下回る日本最小の村。ここに辿り着くことが、すでに修行である。就航率は約50%。その不便さが、青酎を伝説にしている。',
    currentMood: 'wild',
    mapPos: { x: 292, y: 658 },
    glowColor: '#d4a400',
    accentColor: '#c47a00',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('aogashima')),
  },

  // 10. 小笠原 父島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'chichijima',
    name: '父島',
    nameReading: 'ちちじま',
    nameEn: 'Chichijima',
    lat: 27.092, lon: 142.183,
    population: 2100,
    area: 23.8,
    distanceFromTokyo: 1000,
    accessDescription: '船（おがさわら丸）で約24時間',
    sake: [
      {
        name: '小笠原ラム',
        type: '島酒',
        producer: 'Bonintown Distillery',
        story: 'サトウキビを原料とする南洋の島酒。黒潮の向こうで生まれた、東京都で最も遠い酒。',
      },
    ],
    terroir: {
      primaryFlavors: ['サトウキビの甘み', '熱帯の花の香り', '青い海の清涼感'],
      wildYeastPresence: 'medium',
      fermentationNotes: '独自の生態系を持つ「東洋のガラパゴス」。その固有の微生物環境が、他では得られない発酵プロファイルを生む。',
      vintageVariability: 'high',
      currentYearCharacter: '温暖化の影響で糖度が増し、例年より甘く力強いヴィンテージ。',
      resonance: '1000kmの孤絶と、南国の陽光',
    },
    terrain: {
      maxElevation: '中央山 319m',
      volcanic: false,
      forestCoverage: 80,
      coastlineType: 'mixed',
    },
    weather: {
      condition: 'calm',
      windSpeed: 12,
      waveHeight: 1.1,
      visibility: 35,
      poeticDescription: '亜熱帯の空が広がり、サンゴ礁の上の海は透明度を誇る。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'operating',
      operator: '小笠原海運（おがさわら丸）',
      nextDeparture: '4月19日 11:00（竹芝桟橋発）',
    },
    lore: '東京から1000km南。「東洋のガラパゴス」と呼ばれる世界自然遺産の島。船で24時間という物理的距離が、この島の一切を「特別」にする。',
    currentMood: 'serene',
    mapPos: { x: 378, y: 798 },
    glowColor: '#4ab8a0',
    accentColor: '#2a7a6a',
    connectedStores: [],
  },

  // 11. 小笠原 母島 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: 'hahajima',
    name: '母島',
    nameReading: 'ははじま',
    nameEn: 'Hahajima',
    lat: 26.647, lon: 142.158,
    population: 480,
    area: 20.4,
    distanceFromTokyo: 1060,
    accessDescription: '父島から小型連絡船で約2時間',
    sake: [
      {
        name: '母島椿油仕込み梅酒',
        type: '島酒',
        producer: '母島酒造研究会',
        story: '南洋の椿油で瓶口を封じる、古来の技法で仕込まれた梅酒。母島産の梅の酸味が、黒潮の豊かさを映す。',
      },
    ],
    terroir: {
      primaryFlavors: ['梅の豊かな酸味', '椿油のまろやかさ', '島柑橘の余韻'],
      wildYeastPresence: 'low',
      fermentationNotes: '父島よりさらに南に位置し、より熱帯性が強い。独自の植生が酒の香りに影響する。',
      vintageVariability: 'moderate',
      currentYearCharacter: '今年の梅は実が大きく、酸味と甘みのバランスが絶妙。',
      resonance: '最南の静寂、母なる島の包容力',
    },
    terrain: {
      maxElevation: '乳房山 463m',
      volcanic: false,
      forestCoverage: 85,
      coastlineType: 'mixed',
    },
    weather: {
      condition: 'calm',
      windSpeed: 8,
      waveHeight: 0.7,
      visibility: 40,
      poeticDescription: '乳房山の緑が海に映り、風もなく時間が止まったように静かだ。',
      lastUpdated: new Date('2026-04-16T08:00:00'),
    },
    operations: {
      status: 'operating',
      operator: '二見丸（父島〜母島）',
      nextDeparture: '本日 11:30（父島出発）',
    },
    lore: '東京最南端の有人島。乳房山を中心に、世界自然遺産の固有種が息づく。この島に辿り着いた者だけが、本当の「遠さ」の意味を知る。',
    currentMood: 'serene',
    mapPos: { x: 368, y: 842 },
    glowColor: '#2a7a6a',
    accentColor: '#0d4a3a',
    connectedStores: MAINLAND_STORES.filter(s => s.stockedIslandIds.includes('hahajima')),
  },
]

// ── 島IDからの高速ルックアップ ────────────────────────────────
export const ISLAND_MAP: Record<string, Island> = Object.fromEntries(
  ISLANDS.map(island => [island.id, island])
)

// ── 全取扱店舗（重複排除）────────────────────────────────────
export const ALL_STORES: StorePin[] = MAINLAND_STORES

// ── 青酎 (中心的存在) への参照 ──────────────────────────────
export const AOGASHIMA = ISLANDS.find(i => i.id === 'aogashima')!
