"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Crest from "../../../components/Crest";
import { TEAMS, DEFAULT_DIVISIONS } from "../../../lib/teams";
import { buildSchedule, buildTable, matchKey } from "../../../lib/simulator";
import { useSaved } from "../../../lib/useSaved";

function zone(league, pos) {
  if (pos > 16) return "down";
  if (league === "a") return pos <= 5 ? "up" : "";
  if (pos <= 2) return "up";
  return pos <= 6 ? "playoff" : "";
}

export default function Simulator() {
  const { leagueId } = useParams();
  const [round, setRound] = useState(0);
  const [divisions, , readyD] = useSaved("divisions", DEFAULT_DIVISIONS);
  const [results, setResults, readyR] = useSaved(`results-${leagueId}`, {});

  if (!readyD || !readyR) return <main>Carregando...</main>;

  const teams = TEAMS.filter((t) => divisions[t] === leagueId);
  if (teams.length !== 20) {
    return <main><p>A série precisa ter 20 times.</p><Link href="/">Escolher times</Link></main>;
  }

  const schedule = buildSchedule(teams);
  const table = buildTable(teams, schedule, results);

  const setGoal = (key, side, text) => {
    const score = [...(results[key] || ["", ""])];
    score[side] = text.replace(/\D/g, "").slice(0, 2);
    setResults({ ...results, [key]: score });
  };

  return (
    <main>
      <Link href="/">Voltar aos times</Link>
      <h1>Série {leagueId.toUpperCase()}</h1>

      <div className="columns wide">
        <section>
          <div className="nav">
            <button disabled={round === 0} onClick={() => setRound(round - 1)}>Anterior</button>
            <select value={round} onChange={(e) => setRound(Number(e.target.value))}>
              {schedule.map((_, i) => <option key={i} value={i}>Rodada {i + 1}</option>)}
            </select>
            <button disabled={round === 37} onClick={() => setRound(round + 1)}>Próxima</button>
          </div>

          {schedule[round].map(([h, a]) => {
            const key = matchKey(h, a);
            const input = (side, team) => (
              <input
                inputMode="numeric"
                aria-label={`Gols do ${team}`}
                value={results[key]?.[side] ?? ""}
                onChange={(e) => setGoal(key, side, e.target.value)}
              />
            );
            return (
              <div className="match" key={key}>
                <span>{h} <Crest team={h} /></span>
                {input(0, h)}<b>x</b>{input(1, a)}
                <span><Crest team={a} /> {a}</span>
              </div>
            );
          })}

          <button onClick={() => confirm("Apagar todos os placares desta série?") && setResults({})}>
            Limpar placares
          </button>
        </section>

        <section className="scroll">
          <table>
            <thead>
              <tr>{["#", "Time", "P", "J", "V", "E", "D", "GP", "GC", "SG"].map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {table.map((s, i) => (
                <tr key={s.team} className={zone(leagueId, i + 1)}>
                  <td>{i + 1}</td><td><Crest team={s.team} /> {s.team}</td><td><b>{s.P}</b></td><td>{s.J}</td><td>{s.V}</td>
                  <td>{s.E}</td><td>{s.D}</td><td>{s.GP}</td><td>{s.GC}</td><td>{s.SG}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{leagueId === "a" ? "Verde: Libertadores." : "Verde: acesso direto. Amarelo: playoff."} Vermelho: rebaixamento.</p>
        </section>
      </div>
    </main>
  );
}