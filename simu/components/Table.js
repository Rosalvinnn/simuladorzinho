import Crest from "./Crest";

export default function Table({ table, zone }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>{["#", "Time", "P", "J", "V", "E", "D", "GP", "GC", "SG"].map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {table.map((s, i) => (
            <tr key={s.team} className={zone(i + 1)}>
              <td>{i + 1}</td><td><Crest team={s.team} /> {s.team}</td><td><b>{s.P}</b></td><td>{s.J}</td><td>{s.V}</td>
              <td>{s.E}</td><td>{s.D}</td><td>{s.GP}</td><td>{s.GC}</td><td>{s.SG}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}