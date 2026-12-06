"use client";

import { useMemo, useState } from "react";
import { computeTable } from "@/lib/standings";

// Gol com distribuição de Poisson (simula placares realistas).
function poisson(mean) {
  const limit = Math.exp(-mean);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > limit);
  return k - 1;
}

// Mandante com leve vantagem.
const randomScore = () => ({ h: String(poisson(1.5)), a: String(poisson(1.1)) });

const isFilled = (s) => s && s.h !== "" && s.a !== "";

export default function Simulator({ teams, fixtures, zones }) {
  const teamsById = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams]);
  const rounds = useMemo(
    () => [...new Set(fixtures.map((f) => f.round))].sort((a, b) => a - b),
    [fixtures]
  );

  // Último round com todos os jogos já realizados.
  const lastPlayedRound = useMemo(() => {
    let last = 0;
    for (const r of rounds) {
      const games = fixtures.filter((f) => f.round === r);
      if (games.every((g) => g.homeGoals != null)) last = r;
      else break;
    }
    return last;
  }, [fixtures, rounds]);

  // Resultados reais até a rodada `upTo`; o resto fica vazio.
  const realScores = (upTo) => {
    const out = {};
    for (const f of fixtures) {
      if (f.round <= upTo && f.homeGoals != null) {
        out[f.id] = { h: String(f.homeGoals), a: String(f.awayGoals) };
      }
    }
    return out;
  };

  const [scores, setScores] = useState(() => realScores(lastPlayedRound));
  const [round, setRound] = useState(Math.min(lastPlayedRound + 1, rounds.at(-1)));

  const table = useMemo(() => {
    const matches = fixtures
      .filter((f) => isFilled(scores[f.id]))
      .map((f) => ({
        home: f.home,
        away: f.away,
        hg: Number(scores[f.id].h),
        ag: Number(scores[f.id].a),
      }));
    return computeTable(teams, matches);
  }, [fixtures, scores, teams]);

  const roundGames = fixtures.filter((f) => f.round === round);

  function setScore(id, side, value) {
    // aceita só 0-2 dígitos numéricos
    if (!/^\d{0,2}$/.test(value)) return;
    setScores((prev) => ({
      ...prev,
      [id]: { h: "", a: "", ...prev[id], [side]: value },
    }));
  }

  function simulate(games) {
    setScores((prev) => {
      const next = { ...prev };
      for (const g of games) if (!isFilled(next[g.id])) next[g.id] = randomScore();
      return next;
    });
  }

  const zoneFor = (position) => zones.find((z) => position >= z.from && position <= z.to);

  return (
    <div className="sim">
      <section>
        <h2>Classificação</h2>
        <div className="table-wrap">
          <table className="standings">
            <thead>
              <tr>
                <th>#</th>
                <th className="left">Time</th>
                <th>P</th>
                <th>J</th>
                <th>V</th>
                <th>E</th>
                <th>D</th>
                <th>GP</th>
                <th>GC</th>
                <th>SG</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r, i) => (
                <tr key={r.team.id} className={zoneFor(i + 1)?.className}>
                  <td>{i + 1}</td>
                  <td className="left team-cell">
                    <img src={r.team.logo} alt="" width={22} height={22} />
                    {r.team.name}
                  </td>
                  <td><strong>{r.pts}</strong></td>
                  <td>{r.j}</td>
                  <td>{r.v}</td>
                  <td>{r.e}</td>
                  <td>{r.d}</td>
                  <td>{r.gp}</td>
                  <td>{r.gc}</td>
                  <td>{r.sg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {zones.length > 0 && (
          <ul className="legend">
            {zones.map((z) => (
              <li key={z.label} className={z.className}>{z.label}</li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Jogos</h2>

        <div className="round-nav">
          <button onClick={() => setRound((r) => Math.max(rounds[0], r - 1))} disabled={round === rounds[0]}>
            ‹
          </button>
          <select value={round} onChange={(e) => setRound(Number(e.target.value))}>
            {rounds.map((r) => (
              <option key={r} value={r}>Rodada {r}</option>
            ))}
          </select>
          <button onClick={() => setRound((r) => Math.min(rounds.at(-1), r + 1))} disabled={round === rounds.at(-1)}>
            ›
          </button>
        </div>

        <ul className="games">
          {roundGames.map((g) => {
            const home = teamsById.get(g.home);
            const away = teamsById.get(g.away);
            const s = scores[g.id] ?? { h: "", a: "" };
            return (
              <li key={g.id} className="game">
                <span className="home">
                  {home?.name}
                  <img src={home?.logo} alt="" width={24} height={24} />
                </span>
                <input
                  inputMode="numeric"
                  aria-label={`Gols do ${home?.name}`}
                  value={s.h}
                  onChange={(e) => setScore(g.id, "h", e.target.value)}
                />
                <span>x</span>
                <input
                  inputMode="numeric"
                  aria-label={`Gols do ${away?.name}`}
                  value={s.a}
                  onChange={(e) => setScore(g.id, "a", e.target.value)}
                />
                <span className="away">
                  <img src={away?.logo} alt="" width={24} height={24} />
                  {away?.name}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="actions">
          <button onClick={() => simulate(roundGames)}>Simular esta rodada</button>
          <button onClick={() => simulate(fixtures)}>Simular jogos restantes</button>
          <button onClick={() => setScores({})}>Limpar tudo</button>
        </div>

        <div className="actions">
          <label>
            Manter resultados reais até a rodada{" "}
            <select
              value=""
              onChange={(e) => e.target.value !== "" && setScores(realScores(Number(e.target.value)))}
            >
              <option value="">escolher…</option>
              {[0, ...rounds].map((r) => (
                <option key={r} value={r}>{r === 0 ? "nenhuma" : r}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
    </div>
  );
}