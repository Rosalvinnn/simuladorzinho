"use client";
import Link from "next/link";
import { useState } from "react";
import Match, { randomScore, isFilled } from "../../components/Match";
import { TEAMS, DEFAULT_DIVISIONS } from "../../lib/teams";
import { useSaved } from "../../lib/useSaved";

const PHASES = ["1ª fase", "2ª fase", "3ª fase", "4ª fase", "5ª fase", "Oitavas", "Quartas", "Semifinais", "Final"];
const twoLegs = (p) => p >= 4 && p <= 7;

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pairUp = (list) => {
  const s = shuffle(list);
  return Array.from({ length: s.length / 2 }, (_, i) => [s[2 * i], s[2 * i + 1]]);
};

function getTie(phase, [a, b], results) {
  const key = `${phase}_${a}_${b}`;
  const games = [{ key: `${key}_1`, home: a, away: b }];
  if (twoLegs(phase)) games.push({ key: `${key}_2`, home: b, away: a });

  let winner = null, draw = false;
  if (games.every((g) => isFilled(results[g.key]))) {
    let diff = 0; // saldo do time a
    games.forEach((g) => {
      const [h, v] = results[g.key].map(Number);
      diff += g.home === a ? h - v : v - h;
    });
    draw = diff === 0;
    winner = draw ? results[`pen_${key}`] : diff > 0 ? a : b;
  }
  return { key, a, b, games, draw, winner };
}

const EMPTY = { entrants: null, draws: [], results: {} };

export default function CopaDoBrasil() {
  const [divisions, , readyD] = useSaved("divisions-v2", DEFAULT_DIVISIONS);
  const [cup, setCup, readyC] = useSaved("copa-do-brasil", EMPTY);
  const [view, setView] = useState(null);

  if (!readyD || !readyC) return <main>Carregando...</main>;

  const { entrants, draws, results } = cup;
  const phase = Math.min(view ?? draws.length - 1, draws.length - 1);
  const ties = phase >= 0 ? draws[phase].map((pair) => getTie(phase, pair, results)) : [];
  const complete = ties.length > 0 && ties.every((t) => t.winner);
  const champion = draws.length === 9 ? getTie(8, draws[8][0], results).winner : null;

  const start = () => {
    const of = (id) => shuffle(TEAMS.filter((t) => divisions[t] === id));
    const [a, b, c, d] = ["a", "b", "c", "d"].map(of);
    if (a.length !== 20 || b.length !== 20 || c.length !== 24 || d.length < 64) {
      alert("Complete as séries na tela inicial antes de sortear.");
      return;
    }
    const first = d.slice(0, 40);
    setCup({
      entrants: { 1: [...b.slice(8), ...c, ...d.slice(40, 64)], 2: b.slice(0, 8), 4: a },
      draws: [pairUp(first)],
      results: {},
    });
    setView(null);
  };

  const drawNext = () => {
    const teams = [...ties.map((t) => t.winner), ...(entrants[phase + 1] || [])];
    setCup({ ...cup, draws: [...draws, pairUp(teams)] });
    setView(null);
  };

  // mudar um resultado apaga os sorteios das fases seguintes
  const update = (next) => setCup({ ...cup, results: next, draws: draws.slice(0, phase + 1) });
  const set = (key) => (value) => update({ ...results, [key]: value });

  const fill = () => {
    const next = { ...results };
    ties.forEach((t) => {
      if (t.winner) return;
      t.games.forEach((g) => { if (!isFilled(next[g.key])) next[g.key] = randomScore(); });
      if (getTie(phase, [t.a, t.b], next).draw && !next[`pen_${t.key}`]) {
        next[`pen_${t.key}`] = Math.random() < 0.5 ? t.a : t.b;
      }
    });
    setCup({ ...cup, results: next });
  };

  return (
    <main>
      <Link href="/">Voltar</Link>
      <h1>Copa do Brasil</h1>
      {champion && <h2>{champion} é campeão da Copa do Brasil</h2>}

      {draws.length === 0 ? (
        <button onClick={start}>Sortear 1ª fase</button>
      ) : (
        <>
          <div className="nav">
            <select value={phase} onChange={(e) => setView(Number(e.target.value))}>
              {draws.map((_, i) => <option key={i} value={i}>{PHASES[i]}</option>)}
            </select>
            <button onClick={fill}>Preencher fase</button>
            {complete && phase === draws.length - 1 && phase < 8 && (
              <button onClick={drawNext}>Sortear {PHASES[phase + 1]}</button>
            )}
          </div>

          <div className="columns">
            {ties.map((t) => (
              <div className="tie" key={t.key}>
                {t.games.map((g) => (
                  <Match key={g.key} home={g.home} away={g.away} score={results[g.key]} onChange={set(g.key)} />
                ))}
                {t.draw && (
                  <p>Pênaltis:{" "}
                    {[t.a, t.b].map((n) => <button key={n} onClick={() => set(`pen_${t.key}`)(n)}>{n}</button>)}
                  </p>
                )}
                {t.winner && <p><b>{t.winner} passou</b></p>}
              </div>
            ))}
          </div>

          <button onClick={() => confirm("Apagar a copa e recomeçar?") && setCup(EMPTY)}>Recomeçar</button>
        </>
      )}
    </main>
  );
}