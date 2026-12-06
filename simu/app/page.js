import TeamCard from "@/components/TeamCard";
import { getLeagues, getTeamsByLeague } from "@/lib/teams";

export default function Home() {
  const leagues = getLeagues();

  return (
    <main className="container">
      <h1>Simulador de futebol</h1>

      {leagues.map((league) => {
        const teams = getTeamsByLeague(league.id);
        if (!teams.length) return null;

        return (
          <section key={league.id}>
            <h2>{league.name}</h2>
            <ul className="team-grid">
              {teams.map((team) => (
                <TeamCard key={team.id} team={team} />
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}