import Match, { randomScore, isFilled } from "./Match";

export default function Playoffs({ table, results, setResults }) {
  if (!table.every((s) => s.J === 38)) {
    return <p>Os playoffs aparecem quando todas as 38 rodadas estiverem preenchidas.</p>;
  }

  const [first, second, third, fourth, fifth, sixth] = table.map((s) => s.team);
  const ties = [[third, sixth], [fourth, fifth]].map(([high, low]) => {
    const key1 = `playoff1_${low}_${high}`;
    const key2 = `playoff2_${high}_${low}`;
    const ida = results[key1];
    const volta = results[key2];
    let winner = null;
    if (isFilled(ida) && isFilled(volta)) {
      const highGoals = Number(ida[1]) + Number(volta[0]);
      const lowGoals = Number(ida[0]) + Number(volta[1]);
      winner = lowGoals > highGoals ? low : high;
    }
    return { high, low, key1, key2, winner };
  });

  const fill = () => {
    const next = { ...results };
    ties.flatMap((t) => [t.key1, t.key2]).forEach((key) => {
      if (!isFilled(next[key])) next[key] = randomScore();
    });
    setResults(next);
  };

  const set = (key) => (score) => setResults({ ...results, [key]: score });

  return (
    <section>
      <h2>Playoffs de acesso</h2>
      <button onClick={fill}>Preencher playoffs</button>

      {ties.map((t) => (
        <div className="tie" key={t.key1}>
          <p>Ida</p>
          <Match home={t.low} away={t.high} score={results[t.key1]} onChange={set(t.key1)} />
          <p>Volta</p>
          <Match home={t.high} away={t.low} score={results[t.key2]} onChange={set(t.key2)} />
          {t.winner && <p><b>{t.winner} subiu para a Série A</b></p>}
        </div>
      ))}

      {ties.every((t) => t.winner) && (
        <p>Acessos: {[first, second, ...ties.map((t) => t.winner)].join(", ")}.</p>
      )}
    </section>
  );
}