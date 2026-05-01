export type FactionId = "vermilion" | "ivory" | "hollow" | "umbral";

export interface Faction {
  id: FactionId;
  name: string;
  jaName: string;
  color: string;
  emblem: string;
  desc: string;
  trait: string;
}

export interface Skill {
  id: string;
  name: string;
  mpCost: number;
  desc: string;
  effect: SkillEffect;
}

export type SkillEffect =
  | { kind: "damage"; power: number; target: "single" | "all" }
  | { kind: "heal"; power: number }
  | { kind: "buff_def"; power: number }
  | { kind: "debuff_atk"; power: number }
  | { kind: "drain"; power: number };

export interface Character {
  id: string;
  name: string;
  title: string;
  faction: FactionId;
  portrait: string;
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  skills: Skill[];
  passive: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  portrait: string;
  tier: "normal" | "elite" | "boss";
  maxHp: number;
  atk: number;
  def: number;
  specialName: string;
  specialDesc: string;
  specialPower: number;
}

export interface SceneVN {
  type: "vn";
  id: string;
  bg: string;
  speaker?: string;
  portrait?: string;
  side?: "left" | "right";
  text: string;
  next: string;
}

export interface SceneBattle {
  type: "battle";
  id: string;
  enemyIds: string[];
  next: string;
  nextOnDefeat: string;
}

export interface SceneChapterTitle {
  type: "chapter";
  id: string;
  title: string;
  subtitle: string;
  next: string;
}

export interface SceneEnding {
  type: "ending";
  id: string;
  text: string;
}

export type Scene = SceneVN | SceneBattle | SceneChapterTitle | SceneEnding;

export const factions: Faction[] = [
  {
    id: "vermilion",
    name: "Vermilion Covenant",
    jaName: "朱の誓約",
    color: "#b7364f",
    emblem: "/assets/factions/emblem-vermilion.svg",
    desc: "傷を力に変える決闘者たち。己を犠牲にして敵を圧倒する。",
    trait: "攻撃特化・自傷強化",
  },
  {
    id: "ivory",
    name: "Ivory Ledger",
    jaName: "象牙の台帳",
    color: "#d6d0bd",
    emblem: "/assets/factions/emblem-ivory.svg",
    desc: "記録と防御を司る守り人。敵の行動を封じながら仲間を守る。",
    trait: "防御特化・状態異常",
  },
  {
    id: "hollow",
    name: "Hollow Canticle",
    jaName: "虚ろの聖歌",
    color: "#9a87c9",
    emblem: "/assets/factions/emblem-hollow.svg",
    desc: "消えた音楽を扱う魔法使いたち。こだまと共鳴で敵を圧倒する。",
    trait: "魔法特化・連鎖攻撃",
  },
  {
    id: "umbral",
    name: "Umbral Prism",
    jaName: "暗黒の稜鏡",
    color: "#6078d6",
    emblem: "/assets/factions/emblem-umbral.svg",
    desc: "光と影を操る数学者たち。素早い行動と状況判断で戦う。",
    trait: "バランス・速攻",
  },
];

export const characters: Character[] = [
  {
    id: "serin-vow", name: "Serin Vow", title: "朱の監督生",
    faction: "vermilion", portrait: "/assets/characters/char-serin-vow.png",
    maxHp: 74, maxMp: 40, atk: 14, def: 8,
    passive: "最初に出血を与えた時、追加で2出血を付与",
    skills: [
      { id: "bleed-slash", name: "出血斬り", mpCost: 10, desc: "敵1体に攻撃力×1.4のダメージ＋出血", effect: { kind: "damage", power: 140, target: "single" } },
      { id: "oath-strike", name: "血誓の一撃", mpCost: 22, desc: "敵全体に攻撃力×1.2のダメージ", effect: { kind: "damage", power: 120, target: "all" } },
    ],
  },
  {
    id: "caldra-morrow", name: "Caldra Morrow", title: "灰の神学生",
    faction: "vermilion", portrait: "/assets/characters/char-caldra-morrow.png",
    maxHp: 86, maxMp: 30, atk: 16, def: 10,
    passive: "パーティのHPが半分以下の時、攻撃力+2",
    skills: [
      { id: "ash-brand", name: "灰の焼印", mpCost: 8, desc: "敵1体に攻撃力×1.5のダメージ", effect: { kind: "damage", power: 150, target: "single" } },
      { id: "dying-rage", name: "瀕死の怒り", mpCost: 18, desc: "敵1体に攻撃力×2.0の大ダメージ（自分が瀕死時に発動）", effect: { kind: "damage", power: 200, target: "single" } },
    ],
  },
  {
    id: "irix-thorne", name: "Irix Thorne", title: "誓約の外科医",
    faction: "vermilion", portrait: "/assets/characters/char-irix-thorne.png",
    maxHp: 68, maxMp: 50, atk: 10, def: 8,
    passive: "自傷時、一度だけ4の防御を得る",
    skills: [
      { id: "self-heal", name: "自傷治癒", mpCost: 15, desc: "自分のHPを20回復", effect: { kind: "heal", power: 20 } },
      { id: "drain-strike", name: "吸収の刃", mpCost: 20, desc: "敵1体を攻撃し、ダメージの半分を回復", effect: { kind: "drain", power: 120 } },
    ],
  },
  {
    id: "len-vale", name: "Len Vale", title: "静かな記録官",
    faction: "ivory", portrait: "/assets/characters/char-len-vale.png",
    maxHp: 82, maxMp: 40, atk: 10, def: 18,
    passive: "戦闘開始時、パーティ全員に6の防御を付与",
    skills: [
      { id: "record-shield", name: "記録の盾", mpCost: 12, desc: "パーティ全員の防御力を8ターン増加", effect: { kind: "buff_def", power: 8 } },
      { id: "silent-guard", name: "静謐の護り", mpCost: 20, desc: "仲間1人のHPを25回復", effect: { kind: "heal", power: 25 } },
    ],
  },
  {
    id: "orielle-scriptor", name: "Orielle Scriptor", title: "余白の聖人",
    faction: "ivory", portrait: "/assets/characters/char-orielle-scriptor.png",
    maxHp: 70, maxMp: 60, atk: 8, def: 12,
    passive: "ターン開始時、保持したカードのコストが1減少",
    skills: [
      { id: "seal-margin", name: "余白の封印", mpCost: 14, desc: "敵の攻撃力を3ターン下げる", effect: { kind: "debuff_atk", power: 5 } },
      { id: "silver-barrier", name: "銀の障壁", mpCost: 18, desc: "パーティ全員のHPを15回復", effect: { kind: "heal", power: 15 } },
    ],
  },
  {
    id: "mael-voss", name: "Mael Voss", title: "鐘の番人",
    faction: "ivory", portrait: "/assets/characters/char-mael-voss.png",
    maxHp: 78, maxMp: 50, atk: 12, def: 14,
    passive: "防御カード3枚目ごとにエコーを1得る",
    skills: [
      { id: "bell-strike", name: "鐘の一撃", mpCost: 10, desc: "敵1体に攻撃力×1.3のダメージ＋スタン", effect: { kind: "damage", power: 130, target: "single" } },
      { id: "iron-wall", name: "鉄壁の守り", mpCost: 20, desc: "パーティ全員の防御力を大幅に増加", effect: { kind: "buff_def", power: 14 } },
    ],
  },
  {
    id: "ysra-bell", name: "Ysra Bell", title: "合唱なき独唱者",
    faction: "hollow", portrait: "/assets/characters/char-ysra-bell.png",
    maxHp: 66, maxMp: 70, atk: 8, def: 8,
    passive: "初エコー発動時に1ドロー",
    skills: [
      { id: "echo-song", name: "反響の歌", mpCost: 16, desc: "敵1体に攻撃力×1.6のダメージ（こだまで再発動）", effect: { kind: "damage", power: 160, target: "single" } },
      { id: "chain-resonance", name: "共鳴の連鎖", mpCost: 28, desc: "敵全体に攻撃力×1.3のダメージ", effect: { kind: "damage", power: 130, target: "all" } },
    ],
  },
  {
    id: "corven-lilt", name: "Corven Lilt", title: "墓場の指揮者",
    faction: "hollow", portrait: "/assets/characters/char-corven-lilt.png",
    maxHp: 76, maxMp: 60, atk: 10, def: 10,
    passive: "召喚した従者はターン終了時に+1ダメージ",
    skills: [
      { id: "ghost-army", name: "霊の連打", mpCost: 20, desc: "敵全体に攻撃力×1.1のダメージ×2回", effect: { kind: "damage", power: 110, target: "all" } },
      { id: "conductor-heal", name: "指揮者の手当", mpCost: 16, desc: "パーティ全員のHPを12回復", effect: { kind: "heal", power: 12 } },
    ],
  },
  {
    id: "ansel-wane", name: "Ansel Wane", title: "共鳴の見習い",
    faction: "hollow", portrait: "/assets/characters/char-ansel-wane.png",
    maxHp: 72, maxMp: 65, atk: 9, def: 10,
    passive: "1ターンにHollowカードを2枚使うと3の防御を得る",
    skills: [
      { id: "resonance-shield", name: "共鳴の盾", mpCost: 14, desc: "パーティ全員の防御力を6増加", effect: { kind: "buff_def", power: 6 } },
      { id: "double-note", name: "二重音", mpCost: 22, desc: "敵1体に攻撃力×1.8のダメージ", effect: { kind: "damage", power: 180, target: "single" } },
    ],
  },
  {
    id: "nara-vey", name: "Nara Vey", title: "硝子の確率論者",
    faction: "umbral", portrait: "/assets/characters/char-nara-vey.png",
    maxHp: 69, maxMp: 55, atk: 12, def: 8,
    passive: "ターン最初の捨て札で1ドロー",
    skills: [
      { id: "flash-strike", name: "予測の一閃", mpCost: 12, desc: "敵1体に攻撃力×1.5のダメージ（先手必勝）", effect: { kind: "damage", power: 150, target: "single" } },
      { id: "reckless-rush", name: "捨て身の速攻", mpCost: 20, desc: "敵全体に攻撃力×1.2のダメージ", effect: { kind: "damage", power: 120, target: "all" } },
    ],
  },
  {
    id: "sil-lumen", name: "Sil Lumen", title: "夜の鏡",
    faction: "umbral", portrait: "/assets/characters/char-sil-lumen.png",
    maxHp: 73, maxMp: 50, atk: 14, def: 9,
    passive: "脆弱状態の敵へのダメージ+1",
    skills: [
      { id: "warp-blade", name: "歪曲の刃", mpCost: 14, desc: "敵1体に攻撃力×1.6のダメージ", effect: { kind: "damage", power: 160, target: "single" } },
      { id: "vuln-light", name: "脆弱の光", mpCost: 16, desc: "敵の防御力を大幅に下げる", effect: { kind: "debuff_atk", power: 8 } },
    ],
  },
  {
    id: "eto-kade", name: "Eto Kade", title: "虚偽の財務官",
    faction: "umbral", portrait: "/assets/characters/char-eto-kade.png",
    maxHp: 71, maxMp: 60, atk: 11, def: 10,
    passive: "エリート・ボス戦の開始時に追加エネルギーを1得る",
    skills: [
      { id: "coin-gamble", name: "銀貨の賭け", mpCost: 10, desc: "敵1体か全体にランダムで攻撃力×1.4のダメージ", effect: { kind: "damage", power: 140, target: "single" } },
      { id: "speed-burst", name: "初手加速", mpCost: 18, desc: "仲間全員のHPを10回復＋次の攻撃強化", effect: { kind: "heal", power: 10 } },
    ],
  },
];

export const enemies: EnemyDef[] = [
  { id: "lantern-husk", name: "ランタンの抜け殻", portrait: "/assets/enemies/enemy-lantern-husk.png", tier: "normal", maxHp: 34, atk: 6, def: 2, specialName: "病んだ輝き", specialDesc: "脆弱を付与する", specialPower: 1 },
  { id: "ink-hound", name: "インク犬", portrait: "/assets/enemies/enemy-ink-hound.png", tier: "normal", maxHp: 42, atk: 7, def: 2, specialName: "墨の噛みつき", specialDesc: "出血を付与する", specialPower: 2 },
  { id: "margin-wraith", name: "余白の幽霊", portrait: "/assets/enemies/enemy-margin-wraith.png", tier: "normal", maxHp: 30, atk: 5, def: 1, specialName: "柔らかな消去", specialDesc: "全員を弱体化する", specialPower: 1 },
  { id: "bell-orphan", name: "鐘の孤児", portrait: "/assets/enemies/enemy-bell-orphan.png", tier: "normal", maxHp: 38, atk: 8, def: 4, specialName: "間違った鐘", specialDesc: "スタンを付与する", specialPower: 1 },
  { id: "chalk-seraph", name: "チョークの熾天使", portrait: "/assets/enemies/enemy-chalk-seraph.png", tier: "normal", maxHp: 44, atk: 9, def: 5, specialName: "偽りの授業", specialDesc: "全員を弱体化する", specialPower: 1 },
  { id: "mirror-truant", name: "鏡の不登校生", portrait: "/assets/enemies/enemy-mirror-truant.png", tier: "normal", maxHp: 36, atk: 6, def: 2, specialName: "悪い角度", specialDesc: "脆弱を付与する", specialPower: 2 },
  { id: "duel-chapel-proctor", name: "決闘礼拝堂の監督官", portrait: "/assets/enemies/elite-duel-chapel-proctor.png", tier: "elite", maxHp: 92, atk: 13, def: 6, specialName: "朱の拘禁", specialDesc: "全体攻撃＋出血付与", specialPower: 7 },
  { id: "sealed-librarian", name: "封印された司書", portrait: "/assets/enemies/elite-sealed-librarian.png", tier: "elite", maxHp: 88, atk: 15, def: 8, specialName: "抹消の動き", specialDesc: "全員弱体化＋強攻撃", specialPower: 10 },
  { id: "organ-without-keys", name: "鍵のないオルガン", portrait: "/assets/enemies/elite-organ-without-keys.png", tier: "elite", maxHp: 96, atk: 10, def: 5, specialName: "ペダルの雷鳴", specialDesc: "全体大ダメージ", specialPower: 10 },
  { id: "rector-of-empty-mornings", name: "虚ろな朝の学長", portrait: "/assets/bosses/boss-rector-empty-mornings.png", tier: "boss", maxHp: 150, atk: 12, def: 8, specialName: "欠席の集会", specialDesc: "全体大ダメージ＋弱体化", specialPower: 12 },
  { id: "the-red-orrery", name: "朱の太陽儀", portrait: "/assets/bosses/boss-red-orrery.png", tier: "boss", maxHp: 142, atk: 14, def: 6, specialName: "血の軌道", specialDesc: "強力な単体攻撃＋出血", specialPower: 14 },
  { id: "choir-under-the-floor", name: "床下の合唱団", portrait: "/assets/bosses/boss-choir-under-floor.png", tier: "boss", maxHp: 136, atk: 9, def: 5, specialName: "床下の合唱", specialDesc: "全体攻撃＋スタン付与", specialPower: 9 },
];

export const enemyById = Object.fromEntries(enemies.map((e) => [e.id, e]));
export const charactersByFaction = (fid: FactionId) => characters.filter((c) => c.faction === fid);
export const factionById = Object.fromEntries(factions.map((f) => [f.id, f])) as Record<FactionId, Faction>;

export const story: Scene[] = [
  // ── プロローグ ──────────────────────────────────────────────────
  { type: "vn", id: "prologue-1", bg: "/assets/backgrounds/bg-title-screen.png", speaker: undefined, text: "招待状は、封蝋が溶けた状態で届いた。", next: "prologue-2" },
  { type: "vn", id: "prologue-2", bg: "/assets/backgrounds/bg-title-screen.png", text: "それでも私はここに来た——アスターフォール学院へ。", next: "prologue-3" },
  { type: "vn", id: "prologue-3", bg: "/assets/backgrounds/bg-archive-hall.png", speaker: "番人", text: "ようこそ。君は最後の証人候補生だ。", next: "prologue-4" },
  { type: "vn", id: "prologue-4", bg: "/assets/backgrounds/bg-archive-hall.png", speaker: "番人", text: "この学院は、『ラクーナ』と呼ばれる現象に蝕まれている。名前が消え、記憶が消え、存在そのものが虚空に吸われていく。", next: "prologue-5" },
  { type: "vn", id: "prologue-5", bg: "/assets/backgrounds/bg-archive-hall.png", speaker: "番人", text: "4つの誓いがある。それぞれが異なる方法でラクーナに立ち向かっている。どれを選ぶかで、君の運命は変わるだろう。", next: "faction-select" },

  // ── 第1章 ───────────────────────────────────────────────────────
  { type: "chapter", id: "chapter-1", title: "第一章", subtitle: "最初の異変", next: "ch1-1" },
  { type: "vn", id: "ch1-1", bg: "/assets/backgrounds/bg-dormitory-ruin.png", speaker: "番人", text: "案内をしよう——が、その前に。", next: "ch1-2" },
  { type: "vn", id: "ch1-2", bg: "/assets/backgrounds/bg-dormitory-ruin.png", speaker: "番人", text: "廊下の先に気配がある。ラクーナに呑まれた学院の記憶が、実体を持ち始めている。", next: "ch1-3" },
  { type: "vn", id: "ch1-3", bg: "/assets/backgrounds/bg-dormitory-ruin.png", speaker: "番人", text: "初めての試練だ。仲間たちとともに、前へ進め。", next: "battle-1" },
  { type: "battle", id: "battle-1", enemyIds: ["lantern-husk", "margin-wraith"], next: "ch1-4", nextOnDefeat: "defeat-ch1" },
  { type: "vn", id: "ch1-4", bg: "/assets/backgrounds/bg-dormitory-ruin.png", speaker: "番人", text: "よくやった。これがこの学院の現実だ。至る所に怪異が潜んでいる。", next: "ch1-5" },
  { type: "vn", id: "ch1-5", bg: "/assets/backgrounds/bg-archive-hall.png", speaker: "番人", text: "記録によれば、ラクーナは鐘楼から広がっている。次はそこへ向かわなければならない。", next: "chapter-2" },

  // ── 第2章 ───────────────────────────────────────────────────────
  { type: "chapter", id: "chapter-2", title: "第二章", subtitle: "ラクーナの足音", next: "ch2-1" },
  { type: "vn", id: "ch2-1", bg: "/assets/backgrounds/bg-route-map.png", speaker: "番人", text: "鐘楼への道。かつては生徒たちが毎朝通った回廊だ。今は——", next: "ch2-2" },
  { type: "vn", id: "ch2-2", bg: "/assets/backgrounds/bg-route-map.png", text: "鐘が鳴った。この時間帯に、鳴るはずのない鐘が。", next: "ch2-3" },
  { type: "vn", id: "ch2-3", bg: "/assets/backgrounds/bg-route-map.png", speaker: "番人", text: "上位の怪異だ。学院に深く根を張った存在——まだここにいる記憶の守護者。", next: "battle-2" },
  { type: "battle", id: "battle-2", enemyIds: ["organ-without-keys"], next: "ch2-4", nextOnDefeat: "defeat-ch2" },
  { type: "vn", id: "ch2-4", bg: "/assets/backgrounds/bg-observatory.png", speaker: "番人", text: "鐘は沈黙した。だが——これは始まりに過ぎない。", next: "ch2-5" },
  { type: "vn", id: "ch2-5", bg: "/assets/backgrounds/bg-observatory.png", speaker: "番人", text: "ラクーナの中心は、学院の最深部——観測塔の頂上にある。そこには、ラクーナそのものが待っている。", next: "chapter-3" },

  // ── 第3章 ───────────────────────────────────────────────────────
  { type: "chapter", id: "chapter-3", title: "第三章", subtitle: "記憶の番人", next: "ch3-1" },
  { type: "vn", id: "ch3-1", bg: "/assets/backgrounds/bg-observatory.png", text: "観測塔の頂上。かつてここから星を観測した学者たちの名は、もう誰も覚えていない。", next: "ch3-2" },
  { type: "vn", id: "ch3-2", bg: "/assets/backgrounds/bg-observatory.png", speaker: "番人", text: "あれだ。ラクーナの番人——この学院から記憶を奪い続けてきた存在。", next: "ch3-3" },
  { type: "vn", id: "ch3-3", bg: "/assets/backgrounds/bg-observatory.png", speaker: "番人", text: "君たちの力を信じる。記録を守れ。名前を守れ。", next: "battle-3" },
  { type: "battle", id: "battle-3", enemyIds: ["rector-of-empty-mornings"], next: "ending", nextOnDefeat: "defeat-ch3" },

  // ── エンディング ────────────────────────────────────────────────
  { type: "ending", id: "ending", text: "記録は残った。\n\nアスターフォール学院で何が起きたか——誰かが証言しなければならなかった。\n\nその証人は、君だ。\n\nラクーナは静まり、名前が少しずつ戻り始めた。\n\n——学院の記録に、新たな一行が刻まれた。\n「最後の証人、任務完了。」\n\nTHE LACUNA CHRONICLE\n\nFin" },

  // ── 敗北分岐 ────────────────────────────────────────────────────
  { type: "vn", id: "defeat-ch1", bg: "/assets/backgrounds/bg-dormitory-ruin.png", speaker: "番人", text: "……記録、終了。この試みは失敗に終わった。だが——記憶は残る。もう一度、試みるがいい。", next: "restart" },
  { type: "vn", id: "defeat-ch2", bg: "/assets/backgrounds/bg-route-map.png", speaker: "番人", text: "上位の怪異には勝てなかった。しかし、君たちが戦ったことは記録に残る。再び立ち上がれ。", next: "restart" },
  { type: "vn", id: "defeat-ch3", bg: "/assets/backgrounds/bg-observatory.png", speaker: "番人", text: "ラクーナの番人には届かなかった。……もう一度だ。記憶は消えない。", next: "restart" },
];
