// Busca times na API-Football UMA vez, salva em disco e baixa os escudos.
//
// Uso:
//   npm run sync:teams              -> usa o cache; só chama a API se faltar algo
//   npm run sync:teams -- --force   -> ignora o cache e busca tudo de novo
//
// Cada liga custa 1 requisição. Os escudos vêm do CDN (media.api-sports.io),
// que não deve entrar na sua cota (confira no painel da API-Sports).

import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";

const API_KEY = process.env.API_FOOTBALL_KEY;
const BASE_URL = "https://v3.football.api-sports.io";

// ⚠️ O plano gratuito só libera algumas temporadas recentes.
// Se der erro de "plan", troque o ano aqui.
const SEASON = Number(process.env.API_FOOTBALL_SEASON ?? 2026);

// Ligas que você quer no simulador (id da API-Football).
const LEAGUES = [
  { id: 71, name: "Brasileirão Série A" },
  { id: 72, name: "Brasileirão Série B" },
  { id: 75, name: "Brasileirão Série C" },
  { id: 76, name: "Brasileirão Série D" },
  { id: 629, name: "Campeonato Pernambucano" },
  { id: 39, name: "Premier League" },
  { id: 140, name: "La Liga" },
  { id: 135, name: "Serie A (Itália)" },
  { id: 78, name: "Bundesliga" },
];

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, "data", "cache");
const OUTPUT_FILE = path.join(ROOT, "data", "teams.json");
const LOGOS_DIR = path.join(ROOT, "public", "logos");
const FORCE = process.argv.includes("--force");

const exists = (p) => access(p).then(() => true, () => false);

async function fetchLeagueTeams(leagueId) {
  const url = `${BASE_URL}/teams?league=${leagueId}&season=${SEASON}`;
  const res = await fetch(url, { headers: { "x-apisports-key": API_KEY } });

  console.log(
    `  requisições restantes hoje: ${res.headers.get("x-ratelimit-requests-remaining") ?? "?"}`
  );

  if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`);
  const json = await res.json();

  // A API devolve 200 mesmo com erro; os erros vêm no campo "errors".
  const errors = Array.isArray(json.errors) ? json.errors : Object.values(json.errors ?? {});
  if (errors.length) throw new Error(errors.join(" | "));

  return json.response;
}

async function getLeague(league) {
  const cacheFile = path.join(CACHE_DIR, `league-${league.id}-${SEASON}.json`);

  if (!FORCE && (await exists(cacheFile))) {
    console.log(`[cache] ${league.name}`);
    return JSON.parse(await readFile(cacheFile, "utf8"));
  }

  console.log(`[API]   ${league.name}`);
  const data = await fetchLeagueTeams(league.id);
  await writeFile(cacheFile, JSON.stringify(data, null, 2));
  return data;
}

async function downloadLogo(team) {
  const file = path.join(LOGOS_DIR, `${team.id}.png`);
  if (!FORCE && (await exists(file))) return;

  const res = await fetch(team.logo);
  if (!res.ok) {
    console.warn(`  sem escudo para ${team.name} (HTTP ${res.status})`);
    return;
  }
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
}

async function main() {
  if (!API_KEY) {
    console.error("Defina API_FOOTBALL_KEY no .env.local");
    process.exit(1);
  }

  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(LOGOS_DIR, { recursive: true });

  const teamsById = new Map();

  for (const league of LEAGUES) {
    try {
      const items = await getLeague(league);
      for (const { team, venue } of items) {
        const existing = teamsById.get(team.id);
        if (existing) {
          existing.leagueIds.push(league.id);
          continue;
        }
        teamsById.set(team.id, {
          id: team.id,
          name: team.name,
          code: team.code,
          country: team.country,
          founded: team.founded,
          national: team.national,
          stadium: venue?.name ?? null,
          capacity: venue?.capacity ?? null,
          logo: `/logos/${team.id}.png`,
          logoRemote: team.logo,
          leagueIds: [league.id],
        });
      }
    } catch (err) {
      console.error(`  falhou (${league.name}): ${err.message}`);
    }
  }

  const teams = [...teamsById.values()].sort((a, b) => a.name.localeCompare(b.name));

  console.log(`\nBaixando escudos (${teams.length} times)...`);
  for (const team of teams) {
    await downloadLogo({ id: team.id, name: team.name, logo: team.logoRemote });
  }

  await writeFile(
    OUTPUT_FILE,
    JSON.stringify({ season: SEASON, leagues: LEAGUES, teams }, null, 2)
  );
  console.log(`\nPronto: ${teams.length} times salvos em data/teams.json`);
}

main();