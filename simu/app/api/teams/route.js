import { NextResponse } from "next/server";
import { getAllTeams, getTeamsByLeague } from "@/lib/teams";

// GET /api/teams            -> todos os times
// GET /api/teams?league=71  -> só os times da liga 71
// Lê do cache local: não gasta nenhuma requisição da API-Football.
export function GET(request) {
  const league = request.nextUrl.searchParams.get("league");
  const teams = league ? getTeamsByLeague(league) : getAllTeams();
  return NextResponse.json(teams);
}