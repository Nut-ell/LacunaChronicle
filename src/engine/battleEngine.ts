import { type Character, type EnemyDef, enemyById } from "../data/worldData";

export interface BattleChar {
  id: string;
  name: string;
  portrait: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  atk: number;
  def: number;
  defBonus: number;
  atkDebuff: number;
  skills: Character["skills"];
  isDefending: boolean;
}

export interface BattleEnemy {
  id: string;
  name: string;
  portrait: string;
  tier: EnemyDef["tier"];
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  atkDebuff: number;
  specialName: string;
  specialDesc: string;
  specialPower: number;
}

export type CommandKind =
  | { type: "attack"; charIdx: number }
  | { type: "skill"; charIdx: number; skillIdx: number }
  | { type: "defend"; charIdx: number };

export interface BattleState {
  party: BattleChar[];
  enemies: BattleEnemy[];
  log: string[];
  phase: "select" | "resolving" | "victory" | "defeat";
  pendingCommands: (CommandKind | null)[];
  currentSelectIdx: number;
}

export const initBattle = (party: Character[], enemyIds: string[]): BattleState => ({
  party: party.map((c) => ({
    id: c.id, name: c.name, portrait: c.portrait,
    hp: c.maxHp, maxHp: c.maxHp, mp: c.maxMp, maxMp: c.maxMp,
    atk: c.atk, def: c.def, defBonus: 0, atkDebuff: 0,
    skills: c.skills, isDefending: false,
  })),
  enemies: enemyIds.map((eid) => {
    const e = enemyById[eid];
    return { id: e.id, name: e.name, portrait: e.portrait, tier: e.tier, hp: e.maxHp, maxHp: e.maxHp, atk: e.atk, def: e.def, atkDebuff: 0, specialName: e.specialName, specialDesc: e.specialDesc, specialPower: e.specialPower };
  }),
  log: ["戦闘開始！"],
  phase: "select",
  pendingCommands: party.map(() => null),
  currentSelectIdx: 0,
});

const dmg = (atk: number, atkDebuff: number, def: number, defBonus: number, power: number) =>
  Math.max(1, Math.round(((atk - atkDebuff) * (power / 100)) - (def + defBonus)));

export const resolveCommands = (state: BattleState): BattleState => {
  const s: BattleState = JSON.parse(JSON.stringify(state));
  const log: string[] = [];

  // 味方フェーズ
  s.party.forEach((char, i) => {
    if (char.hp <= 0) return;
    const cmd = s.pendingCommands[i];
    if (!cmd) return;
    const livingEnemies = s.enemies.filter((e) => e.hp > 0);
    if (livingEnemies.length === 0) return;

    if (cmd.type === "attack") {
      const target = livingEnemies[0];
      const d = dmg(char.atk, char.atkDebuff, target.def, 0, 100);
      target.hp = Math.max(0, target.hp - d);
      log.push(`${char.name} の攻撃！ → ${target.name} に ${d} ダメージ`);
    } else if (cmd.type === "skill") {
      const skill = char.skills[cmd.skillIdx];
      if (!skill) return;
      if (char.mp < skill.mpCost) { log.push(`${char.name}: MPが足りない！`); return; }
      char.mp -= skill.mpCost;
      const ef = skill.effect;
      if (ef.kind === "damage") {
        const targets = ef.target === "all" ? livingEnemies : [livingEnemies[0]];
        targets.forEach((t) => {
          const d = dmg(char.atk, char.atkDebuff, t.def, 0, ef.power);
          t.hp = Math.max(0, t.hp - d);
          log.push(`${char.name} の ${skill.name}！ → ${t.name} に ${d} ダメージ`);
        });
      } else if (ef.kind === "heal") {
        const target = s.party.filter((p) => p.hp > 0).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
        if (target) {
          target.hp = Math.min(target.maxHp, target.hp + ef.power);
          log.push(`${char.name} の ${skill.name}！ → ${target.name} のHPが ${ef.power} 回復`);
        }
      } else if (ef.kind === "buff_def") {
        s.party.forEach((p) => { if (p.hp > 0) p.defBonus += ef.power; });
        log.push(`${char.name} の ${skill.name}！ → パーティ全員の防御力アップ`);
      } else if (ef.kind === "debuff_atk") {
        livingEnemies.forEach((e) => { e.atkDebuff += ef.power; });
        log.push(`${char.name} の ${skill.name}！ → 敵の攻撃力ダウン`);
      } else if (ef.kind === "drain") {
        const target = livingEnemies[0];
        const d = dmg(char.atk, char.atkDebuff, target.def, 0, ef.power);
        target.hp = Math.max(0, target.hp - d);
        const heal = Math.floor(d / 2);
        char.hp = Math.min(char.maxHp, char.hp + heal);
        log.push(`${char.name} の ${skill.name}！ → ${target.name} に ${d} ダメージ、${heal} 吸収`);
      }
    } else if (cmd.type === "defend") {
      char.isDefending = true;
      char.defBonus += 8;
      log.push(`${char.name} は防御態勢をとった`);
    }
  });

  // 勝利チェック
  if (s.enemies.every((e) => e.hp <= 0)) {
    s.phase = "victory";
    s.log = [...s.log, ...log, "勝利！"];
    return s;
  }

  // 敵フェーズ
  const useSpecial = Math.random() < 0.3;
  s.enemies.filter((e) => e.hp > 0).forEach((enemy) => {
    const living = s.party.filter((p) => p.hp > 0);
    if (living.length === 0) return;
    if (useSpecial) {
      living.forEach((p) => {
        const d = Math.max(1, Math.round((enemy.atk - enemy.atkDebuff + enemy.specialPower / 2) - (p.def + p.defBonus) * (p.isDefending ? 1.5 : 1)));
        p.hp = Math.max(0, p.hp - d);
      });
      log.push(`${enemy.name} の ${enemy.specialName}！ → パーティ全体に攻撃`);
    } else {
      const target = living[Math.floor(Math.random() * living.length)];
      const defense = target.def + target.defBonus + (target.isDefending ? 6 : 0);
      const d = Math.max(1, Math.round(enemy.atk - enemy.atkDebuff - defense));
      target.hp = Math.max(0, target.hp - d);
      log.push(`${enemy.name} の攻撃！ → ${target.name} に ${d} ダメージ`);
    }
  });

  // 防御リセット
  s.party.forEach((p) => { p.isDefending = false; p.defBonus = Math.max(0, p.defBonus - 4); });
  s.enemies.forEach((e) => { e.atkDebuff = Math.max(0, e.atkDebuff - 1); });

  // 敗北チェック
  if (s.party.every((p) => p.hp <= 0)) {
    s.phase = "defeat";
    s.log = [...s.log, ...log, "全滅……"];
    return s;
  }

  s.party.forEach((p) => { p.mp = Math.min(p.maxMp, p.mp + 8); });
  s.phase = "select";
  s.pendingCommands = s.party.map(() => null);
  s.currentSelectIdx = s.party.findIndex((p) => p.hp > 0);
  s.log = [...s.log, ...log];
  return s;
};
