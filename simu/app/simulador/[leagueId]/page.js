"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Match, { randomScore, isFilled } from "../../../components/Match";
import Playoffs from "../../../components/Playoffs";
import SerieC from "../../../components/SerieC";
import SerieD from "../../../components/SerieD";
import Table from "../../../components/Table";
import { TEAMS, DEFAULT_DIVISIONS, SIZES } from "../../../lib/teams";
import { buildSchedule, buildTable, matchKey } from "../../../lib/simulator";
import { useSaved } from "../../../lib/useSaved";

const zones = {
  a: (p) => (p <= 5 ? "up" : p > 16 ? "down" : ""),
  b: (p) => (p <= 2 ? "up" : p <= 6 ? "playoff" : p > 16 ? "down" : ""),
  c: (p) => (p <= 8 ? "up" : p > 22 ? "down" : ""),
};

const captions = {
  a: "Verde: Libertadores. Vermelho: rebaixamento.",
  b: "Verde: acesso direto. Amarelo: playoff. Vermelho: rebaixamento.",
  c: "Verde: quadrangular. Vermelho: rebaixamento.",
};

export default function Simulator() {
  const { leagueId } = useParams();
  const [round, setRound] = useState(0);
  const [divisions, , readyD] = useSaved("divisions-v2", DEFAULT_DIVISIONS);
  const [results, setResults, readyR] = useSaved(`results-${leagueId}`, {});
  const [finals, setFinals, readyF] = useSaved(`finals-${leagueId}`, {});

  if (!readyD || !readyR || !readyF) return <main>Carregando...</main>;

  const teams = TEAMS.filter((t) => divisions[t] === leagueId);
  if (!SIZES[leagueId] || teams.length !== SIZES[leagueId]) {
    return <main><p>Essa série não está completa.</p><Link href="/">Escolher times</Link></main>;
  }

  if (leagueId === "d") {
    return <SerieD teams={teams} results={results} setResults={setResults} finals={finals} setFinals={setFinals} />;
  }

  const full = buildSchedule(teams);
  const schedule = leagueId === "c" ? full.slice(0, teams.length - 1) : full;
  const table = buildTable(teams, schedule, results);

      const changeRound = (random) => {
    const next = { ...results };
    schedule[round].forEach(([h, a]) => {
      const key = matchKey(h, a);
      if (random) next[key] = randomScore();
      else delete next[key];
    });
    setResults(next);
  };

  const clear = () => {
    if (!confirm("Apagar todos os placares desta série?")) return;
    setResults({});
    setFinals({});
  };

  return (
    <main>
      <Link href="/">Voltar aos times</Link>
      <h1>Série {leagueId.toUpperCase()}</h1>

      <div className="columns">
        <section>
          <div className="nav">
            <button disabled={round === 0} onClick={() => setRound(round - 1)}>Anterior</button>
            <select value={round} onChange={(e) => setRound(Number(e.target.value))}>
              {schedule.map((_, i) => <option key={i} value={i}>Rodada {i + 1}</option>)}
            </select>
            <button disabled={round === schedule.length - 1} onClick={() => setRound(round + 1)}>Próxima</button>
          </div>

            <button onClick={() => changeRound(true)}>Preencher rodada</button>
            <button onClick={() => changeRound(false)}>Limpar rodada</button>

          {schedule[round].map(([h, a]) => {
            const key = matchKey(h, a);
            return (
              <Match key={key} home={h} away={a} score={results[key]}
                onChange={(score) => setResults({ ...results, [key]: score })} />
            );
          })}

          <button onClick={clear}>Limpar placares</button>
        </section>

        <section>
          <Table table={table} zone={zones[leagueId]} />
          <p>{captions[leagueId]}</p>
        </section>
      </div>

      {leagueId === "b" && <Playoffs table={table} results={results} setResults={setResults} />}
      {leagueId === "c" && <SerieC table={table} results={finals} setResults={setFinals} />}
    </main>
  );
}