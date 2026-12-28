import { TEAMS } from "../../../lib/teams";

export function GET() {
  return Response.json(TEAMS);
}