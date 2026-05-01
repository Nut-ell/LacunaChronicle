import { useEffect, useRef, useState } from "react";
import { factions, characters, story, charactersByFaction, factionById, type FactionId, type Scene } from "./data/worldData";
import { initBattle, resolveCommands, type BattleState, type CommandKind } from "./engine/battleEngine";
import { playBgm, stopBgm, playSting } from "./audio";

type Screen = "title" | "faction-select" | "vn" | "battle" | "ending" | "gameover";

const sceneMap = Object.fromEntries(story.map((s) => [s.id, s]));

export default function App() {
  const [screen, setScreen] = useState<Screen>("title");
  const [faction, setFaction] = useState<FactionId>("vermilion");
  const [sceneId, setSceneId] = useState("prologue-1");
  const [battle, setBattle] = useState<BattleState | null>(null);
  const [battleNextId, setBattleNextId] = useState("");
  const [battleDefeatId, setBattleDefeatId] = useState("");
  const [selectedSkillFor, setSelectedSkillFor] = useState<number | null>(null);
  const [endingText, setEndingText] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (screen === "title") playBgm("/assets/audio/bgm_title.mp3");
    else if (screen === "faction-select" || screen === "vn") playBgm("/assets/audio/bgm_vn.mp3");
    else if (screen === "battle") playBgm("/assets/audio/bgm_battle.mp3"); else if (screen === "ending") { stopBgm(); playSting("/assets/audio/sting_victory.mp3"); }
    else if (screen === "gameover") { stopBgm(); playSting("/assets/audio/sting_defeat.mp3"); }
  }, [screen, battle?.enemies]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [battle?.log]);

  const advanceScene = (id: string) => {
    if (id === "faction-select") { setScreen("faction-select"); return; }
    if (id === "restart") { setScreen("title"); return; }
    const scene = sceneMap[id];
    if (!scene) return;
    if (scene.type === "vn" || scene.type === "chapter") { setSceneId(id); setScreen("vn"); return; }
    if (scene.type === "battle") {
      const party = charactersByFaction(faction);
      setBattle(initBattle(party, scene.enemyIds));
      setBattleNextId(scene.next);
      setBattleDefeatId(scene.nextOnDefeat);
      setScreen("battle");
      return;
    }
    if (scene.type === "ending") { setEndingText(scene.text); setScreen("ending"); }
  };

  const setCommand = (charIdx: number, cmd: CommandKind) => {
    if (!battle || battle.phase !== "select") return;
    setSelectedSkillFor(null);
    const updated: BattleState = { ...battle, pendingCommands: battle.pendingCommands.map((c, i) => i === charIdx ? cmd : c) };
    const nextIdx = updated.party.findIndex((p, i) => i > charIdx && p.hp > 0);
    if (nextIdx === -1) {
      // 全員コマンド確定→解決
      const resolved = resolveCommands({ ...updated, phase: "resolving" });
      setBattle(resolved);
      if (resolved.phase === "victory") setTimeout(() => advanceScene(battleNextId), 1500);
      if (resolved.phase === "defeat") setTimeout(() => advanceScene(battleDefeatId), 1500);
    } else {
      setBattle({ ...updated, currentSelectIdx: nextIdx });
    }
  };

  // ── タイトル画面 ──────────────────────────────────────────────
  if (screen === "title") return (
    <div className="title-screen">
      <div className="title-bg" style={{ backgroundImage: "url(/assets/backgrounds/bg-title-screen.png)" }} />
      <div className="title-content">
        <img src="/assets/logo/lacuna-vigil-logo.svg" alt="The Lacuna Chronicle" className="title-logo" />
        <p className="title-sub">アスターフォール学院、記憶の証人たちの物語</p>
        <button className="btn-primary" onClick={() => advanceScene("prologue-1")}>はじめる</button>
      </div>
    </div>
  );

  // ── 寮選択 ────────────────────────────────────────────────────
  if (screen === "faction-select") return (
    <div className="faction-select-screen">
      <div className="fs-header">
        <h1>誓いを選べ</h1>
        <p>選んだ仲間とともに、ラクーナの謎に立ち向かう。</p>
      </div>
      <div className="faction-grid">
        {factions.map((f) => {
          const members = charactersByFaction(f.id);
          const locked = f.id !== "vermilion";
          return (
            <button
              key={f.id}
              className={`faction-card ${faction === f.id ? "selected" : ""} ${locked ? "locked" : ""}`}
              style={{ "--faction-color": f.color } as React.CSSProperties}
              onClick={() => { if (!locked) setFaction(f.id); }}
              disabled={locked}
            >
              {locked && <span className="faction-lock">🔒</span>}
              <img src={f.emblem} alt="" className="faction-emblem" />
              <h2>{f.jaName}</h2>
              <p className="faction-trait">{f.trait}</p>
              <p className="faction-desc">{f.desc}</p>
              <div className="member-row">
                {members.map((m) => (
                  <div key={m.id} className="member-chip">
                    <img src={m.portrait} alt={m.name} />
                    <span>{m.name}</span>
                  </div>
                ))}
              </div>
              {locked && <p className="faction-unlock-hint">1周目クリアで解放</p>}
            </button>
          );
        })}
      </div>
      <button className="btn-primary fs-confirm" style={{ "--faction-color": factionById[faction].color } as React.CSSProperties} onClick={() => advanceScene("chapter-1")}>
        {factionById[faction].jaName}で始める
      </button>
    </div>
  );

  // ── ビジュアルノベル ──────────────────────────────────────────
  if (screen === "vn") {
    const scene = sceneMap[sceneId];
    if (!scene || scene.type === "battle" || scene.type === "ending") return null;
    if (scene.type === "chapter") return (
      <div className="chapter-screen" onClick={() => advanceScene(scene.next)}>
        <div className="chapter-inner">
          <span className="chapter-label">{scene.title}</span>
          <h1 className="chapter-title">{scene.subtitle}</h1>
          <p className="chapter-tap">タップして続ける</p>
        </div>
      </div>
    );
    const fData = factionById[faction];
    return (
      <div className="vn-screen" onClick={() => advanceScene(scene.next)}
        style={{ backgroundImage: `linear-gradient(rgba(8,7,12,.45), rgba(8,7,12,.8)), url(${scene.bg})` }}>
        {scene.portrait && (
          <img src={scene.portrait} alt="" className={`vn-portrait vn-portrait-${scene.side ?? "left"}`} />
        )}
        <div className="vn-textbox">
          {scene.speaker && <div className="vn-speaker" style={{ color: scene.speaker === "番人" ? "#d6d0bd" : fData.color }}>{scene.speaker}</div>}
          <p className="vn-text">{scene.text}</p>
          <span className="vn-next">▶</span>
        </div>
      </div>
    );
  }

  // ── バトル ────────────────────────────────────────────────────
  if (screen === "battle" && battle) {
    const cur = battle.currentSelectIdx;
    const curChar = battle.party[cur];
    const isOver = battle.phase === "victory" || battle.phase === "defeat";

    return (
      <div className="battle-screen" style={{ backgroundImage: `linear-gradient(rgba(8,7,12,.6), rgba(8,7,12,.85)), url(/assets/backgrounds/bg-battle-theater.png)` }}>

        {/* 敵エリア */}
        <div className="enemy-area">
          {battle.enemies.map((e) => (
            <div key={e.id} className={`enemy-block ${e.hp <= 0 ? "dead" : ""}`}>
              <img src={e.portrait} alt={e.name} className="enemy-portrait" />
              <div className="enemy-info">
                <span className={`enemy-tier tier-${e.tier}`}>{e.tier === "boss" ? "ボス" : e.tier === "elite" ? "強敵" : "通常"}</span>
                <strong>{e.name}</strong>
                <div className="hp-bar-wrap">
                  <div className="hp-bar" style={{ width: `${Math.max(0, e.hp / e.maxHp) * 100}%`, background: "#b7364f" }} />
                </div>
                <span className="hp-text">HP {Math.max(0, e.hp)} / {e.maxHp}</span>
              </div>
            </div>
          ))}
        </div>

        {/* バトルログ */}
        <div className="battle-log" ref={logRef}>
          {battle.log.slice(-6).map((l, i) => <p key={i}>{l}</p>)}
        </div>

        {/* 味方エリア */}
        <div className="party-area">
          {battle.party.map((p, i) => (
            <div key={p.id} className={`party-block ${p.hp <= 0 ? "ko" : ""} ${i === cur && !isOver ? "active" : ""}`}>
              <img src={p.portrait} alt={p.name} className="party-portrait" />
              <div className="party-info">
                <strong>{p.name}</strong>
                <div className="hp-bar-wrap">
                  <div className="hp-bar" style={{ width: `${Math.max(0, p.hp / p.maxHp) * 100}%`, background: "#4caf7d" }} />
                </div>
                <span className="hp-text">HP {Math.max(0, p.hp)}/{p.maxHp}</span>
                <div className="hp-bar-wrap">
                  <div className="hp-bar" style={{ width: `${p.mp / p.maxMp * 100}%`, background: "#6078d6" }} />
                </div>
                <span className="hp-text">MP {p.mp}/{p.maxMp}</span>
              </div>
            </div>
          ))}
        </div>

        {/* コマンドウィンドウ */}
        {!isOver && battle.phase === "select" && curChar && curChar.hp > 0 && (
          <div className="command-window">
            <div className="command-header">{curChar.name} のコマンド</div>
            {selectedSkillFor === cur ? (
              <div className="skill-list">
                <button className="cmd-btn" onClick={() => setSelectedSkillFor(null)}>← もどる</button>
                {curChar.skills.map((sk, si) => (
                  <button key={sk.id} className="cmd-btn skill-btn" disabled={curChar.mp < sk.mpCost}
                    onClick={() => setCommand(cur, { type: "skill", charIdx: cur, skillIdx: si })}>
                    <span className="skill-name">{sk.name}</span>
                    <span className="skill-cost">MP {sk.mpCost}</span>
                    <span className="skill-desc">{sk.desc}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="cmd-grid">
                <button className="cmd-btn" onClick={() => setCommand(cur, { type: "attack", charIdx: cur })}>たたかう</button>
                <button className="cmd-btn" onClick={() => setSelectedSkillFor(cur)}>スキル</button>
                <button className="cmd-btn" onClick={() => setCommand(cur, { type: "defend", charIdx: cur })}>まもる</button>
              </div>
            )}
          </div>
        )}

        {/* 結果オーバーレイ */}
        {isOver && (
          <div className="result-overlay">
            <div className="result-box">
              <h2 className={battle.phase === "victory" ? "result-victory" : "result-defeat"}>
                {battle.phase === "victory" ? "勝利" : "全滅"}
              </h2>
              <p>{battle.phase === "victory" ? "怪異を退けた。次へ進もう。" : "倒れてしまった……"}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── エンディング ──────────────────────────────────────────────
  if (screen === "ending") return (
    <div className="ending-screen">
      <div className="ending-inner">
        {endingText.split("\n").map((line, i) => <p key={i}>{line || <br />}</p>)}
        <button className="btn-primary" style={{ marginTop: "2rem" }} onClick={() => setScreen("title")}>タイトルへ戻る</button>
      </div>
    </div>
  );

  // ── ゲームオーバー ────────────────────────────────────────────
  if (screen === "gameover") return (
    <div className="gameover-screen">
      <h1>GAME OVER</h1>
      <button className="btn-primary" onClick={() => setScreen("title")}>タイトルへ戻る</button>
    </div>
  );

  return null;
}
