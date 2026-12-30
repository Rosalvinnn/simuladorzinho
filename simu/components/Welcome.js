"use client";
import { useState } from "react";

let seen = false; // volta a aparecer só quando a página é recarregada

export default function Welcome() {
  const [open, setOpen] = useState(!seen);
  const [leaving, setLeaving] = useState(false);
  if (!open) return null;

  const start = () => {
    seen = true;
    setLeaving(true);
    setTimeout(() => setOpen(false), 500);
  };

  return (
    <div className={leaving ? "welcome leaving" : "welcome"}>
      <div className="field">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="90" pathLength="1" />
        </svg>
        <span className="ball" aria-hidden="true">⚽</span>
      </div>
      <h1>Bem-vindo ao simulador</h1>
      <p>Monte as Séries A, B, C e D e diversos campeonatos e decida cada placar.</p>
      <button autoFocus onClick={start}>Começar</button>
    </div>
  );
}