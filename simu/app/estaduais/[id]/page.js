"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Match, { randomScore, isFilled } from "../../../components/Match";
import Table from "../../../components/Table";
import { ESTADUAIS } from "../../../lib/estaduais";
import { buildSchedule, buildTable, matchKey } from "../../../lib/simulator";
import { useSaved } from "../../../lib/useSaved";

export default function Estadual() {
  const { id } = useParams();
  const [round, setRound] = useState(0);
  const [results, setResults, ready] = useSaved(`estadual-${id}`, {});
  const state = ESTADUAIS[id];

  if (!state) return <main><p>Campeonato não encontrado.</p><Link href="/">Voltar</Link></main>;
  if (!ready) return <main>Carregando...</main>;

  const schedule = buildSchedule(state.teams).slice(0, state.teams.length - 1);
  const table = buildTable(state.teams, schedule, results);
  const seed = table.map((s) => s.team);
  const done = table.every((s) => s.J === schedule.length);

  // high = melhor campanha. legs: 1 = jogo único, 2 = ida e volta
  const makeTie = (stage, a, b, legs) => {
    const [high, low] = seed.indexOf(a) < seed.indexOf(b) ? [a, b] : [b, a];
    const key = `${stage}_${high}_${low}`;
    const games = legs === 1
      ? [{ key: `${key}_1`, home: high, away: low }]
      : [{ key: `${key}_1`, home: low, away: high }, { key: `${key}_2`, home: high, away: low }];
    let winner = null, draw = false;
    if (games.every((g) => isFilled(results[g.key]))) {
      let diff = 0; // gols do high menos gols do low
      games.forEach((g) => {
        const [h, v] = results[g.key].map(Number);
        diff += g.home === high ? h - v : v - h;
      });
      draw = diff === 0;
      winner = draw ? results[`pen_${key}`] : diff > 0 ? high : low;
    }
    return { key, high, low, games, draw, winner };
  };

  const stages = [];
  if (done) {
    const quarters = [makeTie("qf", seed[2], seed[5], 2), makeTie("qf", seed[3], seed[4], 2)];
    stages.push({ title: "Quartas de final", ties: quarters });
    if (quarters.every((t) => t.winner)) {
      const semis = [
        makeTie("sf", seed[0], quarters[1].winner, 1),
        makeTie("sf", seed[1], quarters[0].winner, 1),
      ];
      stages.push({ title: "Semifinais", ties: semis });
      if (semis.every((t) => t.winner)) {
        stages.push({ title: "Final", ties: [makeTie("final", semis[0].winner, semis[1].winner, 2)] });
      }
    }
  }
  const champion = stages[2]?.ties[0].winner;

  const set = (key) => (value) => setResults({ ...results, [key]: value });

  const fill = (keys) => {
    const next = { ...results };
    keys.forEach((k) => { if (!isFilled(next[k])) next[k] = randomScore(); });
    setResults(next);
  };

    const changeRound = (random) => {
    const next = { ...results };
    schedule[round].forEach(([h, a]) => {
      const key = matchKey(h, a);
      if (random) next[key] = randomScore();
      else delete next[key];
    });
    setResults(next);
  };

  const fillStage = (ties) => {
    const next = { ...results };
    ties.forEach((t) => {
      let diff = 0;
      t.games.forEach((g) => {
        if (!isFilled(next[g.key])) next[g.key] = randomScore();
        const [h, v] = next[g.key].map(Number);
        diff += g.home === t.high ? h - v : v - h;
      });
      if (diff === 0 && !next[`pen_${t.key}`]) {
        next[`pen_${t.key}`] = Math.random() < 0.5 ? t.high : t.low;
      }
    });
    setResults(next);
  };

  return (
    <main>
      <Link href="/">Voltar</Link>
      <h1>{state.name}</h1>
      {champion && <h2>{champion} é campeão</h2>}

      <div className="columns">
        <section>
          <div className="nav">
            <button disabled={round === 0} onClick={() => setRound(round - 1)}>Anterior</button>
            <select value={round} onChange={(e) => setRound(Number(e.target.value))}>
              {schedule.map((_, i) => <option key={i} value={i}>Rodada {i + 1}</option>)}
            </select>
            <button disabled={round === schedule.length - 1} onClick={() => setRound(round + 1)}>Próxima</button>
          </div>
          <button onClick={() => fill(schedule[round].map(([h, a]) => matchKey(h, a)))}>Preencher rodada</button>
          {schedule[round].map(([h, a]) => {
            const key = matchKey(h, a);
            return <Match key={key} home={h} away={a} score={results[key]} onChange={set(key)} />;
          })}
          <button onClick={() => confirm("Apagar todos os placares?") && setResults({})}>Limpar placares</button>
        </section>

        <section>
          <Table table={table} zone={(p) => (p <= 2 ? "up" : p <= 6 ? "playoff" : p > 8 ? "down" : "")} />
          <p>Verde: semifinal. Amarelo: quartas. Vermelho: Turno Forró.</p>
        </section>
      </div>

      {!done && <p>O mata-mata aparece quando as 9 rodadas estiverem preenchidas.</p>}

      {stages.map((stage) => (
        <section key={stage.title}>
          <h2>{stage.title}</h2>
          <button onClick={() => fillStage(stage.ties)}>Preencher</button>
          {stage.ties.map((t) => (
            <div className="tie" key={t.key}>
              {t.games.map((g) => (
                <Match key={g.key} home={g.home} away={g.away} score={results[g.key]} onChange={set(g.key)} />
              ))}
              {t.draw && (
                <p>Pênaltis:{" "}
                  {[t.high, t.low].map((n) => <button key={n} onClick={() => set(`pen_${t.key}`)(n)}>{n}</button>)}
                </p>
              )}
              {t.winner && <p><b>{t.winner} venceu</b></p>}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}