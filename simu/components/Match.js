import Crest from "./Crest";

const goals = (weights) => {
  let r = Math.random() * 100;
  return String(weights.findIndex((w) => (r -= w) < 0));
};

export const randomScore = () => [goals([23, 34, 24, 12, 5, 2]), goals([34, 37, 19, 7, 2, 1])];

export const isFilled = (score) => Boolean(score && score[0] !== "" && score[1] !== "");

export default function Match({ home, away, score = ["", ""], onChange }) {
  const input = (side, team) => (
    <input
      inputMode="numeric"
      aria-label={`Gols do ${team}`}
      value={score[side]}
      onChange={(e) => {
        const next = [...score];
        next[side] = e.target.value.replace(/\D/g, "").slice(0, 2);
        onChange(next);
      }}
    />
  );

  return (
    <div className="match">
      <span>{home} <Crest team={home} /></span>
      {input(0, home)}<b>x</b>{input(1, away)}
      <span><Crest team={away} /> {away}</span>
    </div>
  );
}