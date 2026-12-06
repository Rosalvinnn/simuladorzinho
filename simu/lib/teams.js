// Leitura dos times a partir do cache local (data/teams.json).
// Use SOMENTE em código de servidor (Server Components, route handlers).
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

const FILE = path.join(process.cwd(), "data", "teams.json");

let memo = null;

function load() {
  if (memo) return memo;
  try {
    memo = JSON.parse(readFileSync(FILE, "utf8"));
  } catch {
    throw new Error(
      "data/teams.json não encontrado. Rode: npm run sync:teams"
    );
  }
  return memo;
}

export function getAllTeams() {
  return load().teams;
}

export function getTeamById(id) {
  return load().teams.find((t) => t.id === Number(id)) ?? null;
}

export function getTeamsByLeague(leagueId) {
  return load().teams.filter((t) => t.leagueIds.includes(Number(leagueId)));
}

export function getLeagues() {
  return load().leagues;
}