"use client";
import Link from "next/link";
import { useState } from "react";
import Crest from "../components/Crest";
import { TEAMS, DEFAULT_DIVISIONS, SIZES } from "../lib/teams";
import { useSaved } from "../lib/useSaved";
import Welcome from "../components/Welcome";

export default function Home() {
  const [divisions, setDivisions, ready] = useSaved("divisions-v2", DEFAULT_DIVISIONS);
  const [selected, setSelected] = useState(null);
  if (!ready) return <main>Carregando...</main>;

  const inLeague = (id) => TEAMS.filter((t) => divisions[t] === id);
  const valid = Object.keys(SIZES).every((id) => inLeague(id).length === SIZES[id]);

  const pick = (team) => {
    if (!selected || divisions[selected] === divisions[team]) {
      setSelected(selected === team ? null : team);
      return;
    }
    setDivisions({ ...divisions, [selected]: divisions[team], [team]: divisions[selected] });
    setSelected(null);
  };

  return (
    <main>
      <Welcome />
      <h1>Simulador do Brasileirão</h1>
      <p className="hint">
        {selected
          ? `${selected} selecionado. Agora clique em um time de outra série para trocar.`
          : "Para mudar um time de série, clique nele e depois em quem vai trocar de lugar com ele."}
      </p>

      {!valid && <p>Há séries com o número errado de times. Restaure a divisão de 2027.</p>}

      <div className="columns">
        {Object.keys(SIZES).map((id) => (
          <section key={id}>
            <h2>Série {id.toUpperCase()}</h2>
            {valid && <Link className="action" href={`/simulador/${id}`}>Simular Série {id.toUpperCase()}</Link>}
            <div className="clubs">
              {inLeague(id).map((t) => (
                <button
                  key={t}
                  className={selected === t ? "club selected" : "club"}
                  aria-pressed={selected === t}
                  onClick={() => pick(t)}
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData("text/plain", t); setSelected(t); }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); pick(t); }}
                  onDragEnd={() => setSelected(null)}
                >
                  <Crest team={t} />
                  <span>{t}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <button onClick={() => { setDivisions(DEFAULT_DIVISIONS); setSelected(null); }}>
        Restaurar divisão de 2027
      </button>
    </main>
  );
}