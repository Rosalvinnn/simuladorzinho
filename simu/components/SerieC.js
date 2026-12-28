import Match, { randomScore, isFilled } from "./Match";
import Table from "./Table";
import { buildSchedule, buildTable, matchKey } from "../lib/simulator";

export default function SerieC({ table, results, setResults }) {
  if (!table.every((s) => s.J === 23)) {
    return <p>Os quadrangulares aparecem quando as 23 rodadas estiverem preenchidas.</p>;
  }

  const groups = [[0, 3, 4, 7], [1, 2, 5, 6]].map((positions) => {
    const teams = positions.map((p) => table[p].team);
    const schedule = buildSchedule(teams);
    return { schedule, table: buildTable(teams, schedule, results) };
  });
  const done = groups.every((g) => g.table.every((s) => s.J === 6));

  const points = (s) => s.P + table.find((x) => x.team === s.team).P;
  const [high, low] = groups.map((g) => g.table[0]).sort((a, b) => points(b) - points(a)).map((s) => s.team);
  const key1 = `final1_${low}_${high}`;
  const key2 = `final2_${high}_${low}`;
  const penKey = `pen_${high}_${low}`;

  let champion = null;
  let draw = false;
  if (done && isFilled(results[key1]) && isFilled(results[key2])) {
    const highGoals = Number(results[key1][1]) + Number(results[key2][0]);
    const lowGoals = Number(results[key1][0]) + Number(results[key2][1]);
    draw = highGoals === lowGoals;
    champion = draw ? results[penKey] : highGoals > lowGoals ? high : low;
  }

  const set = (key) => (value) => setResults({ ...results, [key]: value });

  const fill = (keys) => {
    const next = { ...results };
    keys.forEach((k) => { if (!isFilled(next[k])) next[k] = randomScore(); });
    setResults(next);
  };

  return (
    <section>
      <h2>Quadrangulares do acesso</h2>
      <button onClick={() => fill(groups.flatMap((g) => g.schedule.flat().map(([h, a]) => matchKey(h, a))))}>
        Preencher quadrangulares
      </button>

      <div className="columns">
        {groups.map((g, i) => (
          <div key={i}>
            <h2>Grupo {i === 0 ? "B" : "C"}</h2>
            <Table table={g.table} zone={(pos) => (pos <= 2 ? "up" : "")} />
            {g.schedule.map((round, r) => (
              <div className="tie" key={r}>
                <p>Rodada {r + 1}</p>
                {round.map(([h, a]) => (
                  <Match key={matchKey(h, a)} home={h} away={a}
                    score={results[matchKey(h, a)]} onChange={set(matchKey(h, a))} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      {done && (
        <div className="tie">
          <p>Acessos: {groups.flatMap((g) => g.table.slice(0, 2).map((s) => s.team)).join(", ")}.</p>
          <h2>Final</h2>
          <button onClick={() => fill([key1, key2])}>Preencher final</button>
          <Match home={low} away={high} score={results[key1]} onChange={set(key1)} />
          <Match home={high} away={low} score={results[key2]} onChange={set(key2)} />
          {draw && (
            <p>Empate no placar somado. Quem venceu nos pênaltis?{" "}
              {[high, low].map((t) => <button key={t} onClick={() => set(penKey)(t)}>{t}</button>)}
            </p>
          )}
          {champion && <p><b>{champion} é campeão da Série C</b></p>}
        </div>
      )}
    </section>
  );
}