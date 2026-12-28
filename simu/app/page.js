"use client";
import Link from "next/link";
import Crest from "../components/Crest";
import { TEAMS, DEFAULT_DIVISIONS } from "../lib/teams";
import { useSaved } from "../lib/useSaved";

export default function Home() {
  const [divisions, setDivisions, ready] = useSaved("divisions", DEFAULT_DIVISIONS);
  if (!ready) return <main>Carregando...</main>;

  const inLeague = (id) => TEAMS.filter((t) => divisions[t] === id);
  const valid = inLeague("a").length === 20 && inLeague("b").length === 20;

  return (
    <main>
      <h1>Simulador do Brasileirão</h1>
      <p>Clique em um time para mudá-lo de série. Cada série precisa ter 20.</p>

      <div className="columns">
        {["a", "b"].map((id) => (
          <section key={id}>
            <h2>Série {id.toUpperCase()} ({inLeague(id).length}/20)</h2>
            {inLeague(id).map((t) => (
              <button
                key={t}
                className="team"
                onClick={() => setDivisions({ ...divisions, [t]: id === "a" ? "b" : "a" })}
              >
                <Crest team={t} /> {t}
              </button>
            ))}
            {valid && <Link className="action" href={`/simulador/${id}`}>Simular Série {id.toUpperCase()}</Link>}
          </section>
        ))}
      </div>

      <button onClick={() => setDivisions(DEFAULT_DIVISIONS)}>Restaurar divisão de 2027</button>
    </main>
  );
}