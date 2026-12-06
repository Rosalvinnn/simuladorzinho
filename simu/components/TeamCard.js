export default function TeamCard({ team }) {
  return (
    <li className="team-card">
      {/* <img> simples: os escudos já estão em /public/logos */}
      <img
        src={team.logo}
        alt={`Escudo do ${team.name}`}
        width={64}
        height={64}
        loading="lazy"
      />
      <div>
        <strong>{team.name}</strong>
        <span>
          {team.country}
          {team.stadium ? ` · ${team.stadium}` : ""}
        </span>
      </div>
    </li>
  );
}