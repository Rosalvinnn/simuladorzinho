import Link from "next/link";
import { useState } from "react";
import Match, { randomScore, isFilled } from "./Match";
import Table from "./Table";
import { serieD } from "../lib/teams";
import { buildSchedule, buildTable, matchKey } from "../lib/simulator";

const order = (t) => (serieD.includes(t) ? serieD.indexOf(t) : 999);
const STAGES = ["Segunda fase", "Terceira fase", "Oitavas", "Quartas (vale o acesso)", "Playoffs de acesso", "Semifinais", "Final"];

export default function SerieD({ teams, results, setResults, finals, setFinals }) {
  const [group, setGroup] = useState(0);

  const sorted = [...teams].sort((a, b) => order(a) - order(b));
  const groups = [];
  for (let i = 0; i < 96; i += 12) {
    const block = sorted.slice(i, i + 12);
    for (const side of [0, 1]) {
      const list = block.filter((_, j) => j % 2 === side);
      const schedule = buildSchedule(list);
      groups.push({ schedule, table: buildTable(list, schedule, results) });
    }
  }
  const groupsDone = groups.every((g) => g.table.every((s) => s.J === 10));
  const campaign = Object.fromEntries(groups.flatMap((g) => g.table).map((s) => [s.team, s]));

  const makeTie = (stage, [x, y]) => {
    const a = campaign[x], b = campaign[y];
    const [high, low] = (b.P - a.P || b.V - a.V || b.SG - a.SG) > 0 ? [y, x] : [x, y];
    const id = `${stage}_${high}_${low}`;
    const ida = finals[`ida_${id}`], volta = finals[`volta_${id}`];
    let winner = null, draw = false;
    if (isFilled(ida) && isFilled(volta)) {
      const diff = Number(ida[1]) + Number(volta[0]) - Number(ida[0]) - Number(volta[1]);
      draw = diff === 0;
      winner = draw ? finals[`pen_${id}`] : diff > 0 ? high : low;
    }
    return { id, high, low, draw, winner };
  };

  const inPairs = (list) => Array.from({ length: list.length / 2 }, (_, i) => [list[2 * i], list[2 * i + 1]]);
  const stages = [];
  if (groupsDone) {
    const first = [];
    for (let i = 0; i < 16; i += 2) {
      const [A, B] = [groups[i], groups[i + 1]].map((g) => g.table.map((s) => s.team));
      first.push([A[0], B[3]], [B[1], A[2]], [B[0], A[3]], [A[1], B[2]]);
    }
    let pairs = first;
    for (let s = 0; s < STAGES.length; s++) {
      const ties = pairs.map((p) => makeTie(s, p));
      stages.push(ties);
      if (!ties.every((t) => t.winner)) break;
      const winners = ties.map((t) => t.winner);
      const losers = ties.map((t) => (t.winner === t.high ? t.low : t.high));
      if (s === 3) pairs = inPairs(losers); // playoffs
      else if (s === 4) pairs = inPairs(stages[3].map((t) => t.winner)); // semifinais
      else pairs = inPairs(winners);
    }
  }

  const promoted = stages[4]?.every((t) => t.winner)
    ? [...stages[3], ...stages[4]].map((t) => t.winner)
    : null;
  const champion = stages[6]?.[0].winner;

  const fillGroups = (list) => {
    const next = { ...results };
    list.flatMap((g) => g.schedule.flat()).forEach(([h, a]) => {
      const key = matchKey(h, a);
      if (!isFilled(next[key])) next[key] = randomScore();
    });
    setResults(next);
  };
      const changeRound = (matches, random) => {
    const next = { ...results };
    matches.forEach(([h, a]) => {
      const key = matchKey(h, a);
      if (random) next[key] = randomScore();
      else delete next[key];
    });
    setResults(next);
  };

  const fillStage = (ties) => {
    const next = { ...finals };
    ties.forEach(({ id, high, low }) => {
      for (const key of [`ida_${id}`, `volta_${id}`]) {
        if (!isFilled(next[key])) next[key] = randomScore();
      }
      const ida = next[`ida_${id}`], volta = next[`volta_${id}`];
      const draw = Number(ida[1]) + Number(volta[0]) === Number(ida[0]) + Number(volta[1]);
      if (draw && !next[`pen_${id}`]) next[`pen_${id}`] = Math.random() < 0.5 ? high : low;
    });
    setFinals(next);
  };

  const set = (key) => (value) => setFinals({ ...finals, [key]: value });
  const current = groups[group];

  return (
    <main>
      <Link href="/">Voltar aos times</Link>
      <h1>Série D</h1>
      {champion && <h2>{champion} é campeão da Série D</h2>}
      {promoted && <p>Acessos: {promoted.join(", ")}.</p>}

      <div className="nav">
        <select value={group} onChange={(e) => setGroup(Number(e.target.value))}>
          {groups.map((_, i) => <option key={i} value={i}>Grupo A{i + 1}</option>)}
        </select>
        <button onClick={() => fillGroups([current])}>Preencher grupo</button>
        <button onClick={() => fillGroups(groups)}>Preencher todos</button>
      </div>

      <div className="columns">
        <section>
          {current.schedule.map((round, r) => (
            <div className="tie" key={`${group}-${r}`}>
            <p>Rodada {r + 1}</p>
              <button onClick={() => changeRound(round, true)}>Preencher rodada</button>
              <button onClick={() => changeRound(round, false)}>Limpar rodada</button>
              {round.map(([h, a]) => {
                const key = matchKey(h, a);
                return <Match key={key} home={h} away={a} score={results[key]}
                  onChange={(score) => setResults({ ...results, [key]: score })} />;
              })}
            </div>
          ))}
        </section>
        <section><Table table={current.table} zone={(p) => (p <= 4 ? "up" : "")} /></section>
      </div>

      {!groupsDone && <p>O mata-mata aparece quando todos os grupos estiverem preenchidos.</p>}

      {stages.map((ties, s) => (
        <details key={s} open={s === stages.length - 1}>
          <summary>{STAGES[s]}</summary>
          <button onClick={() => fillStage(ties)}>Preencher fase</button>
          {ties.map((t) => (
            <div className="tie" key={t.id}>
              <Match home={t.low} away={t.high} score={finals[`ida_${t.id}`]} onChange={set(`ida_${t.id}`)} />
              <Match home={t.high} away={t.low} score={finals[`volta_${t.id}`]} onChange={set(`volta_${t.id}`)} />
              {t.draw && (
                <p>Pênaltis:{" "}
                  {[t.high, t.low].map((n) => <button key={n} onClick={() => set(`pen_${t.id}`)(n)}>{n}</button>)}
                </p>
              )}
              {t.winner && <p><b>{t.winner} avançou</b></p>}
            </div>
          ))}
        </details>
      ))}

      <button onClick={() => { if (confirm("Apagar a Série D?")) { setResults({}); setFinals({}); } }}>
        Limpar placares
      </button>
    </main>
  );
}