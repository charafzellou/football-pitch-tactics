import { and, eq, like, ne, or } from 'drizzle-orm'
import { db } from '../../../server/db'
import { players, teams } from '../../../server/db/schema'
import { activeSave } from '../../../server/core/save'
import { evaluateTransferDeparture } from '#shared/squad-transfer'

/**
 * The transfer market.
 *
 * Free agents belong here as much as contracted players — they are the whole
 * point of letting a contract lapse — and they keep their old `team_id`, so
 * excluding "players at your own club" has to spare them or a player you
 * released could never be re-signed.
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event).query as string
  const gameState = await activeSave(event)
  if (!gameState) return []

  // Every save's clone of the world otherwise shares one `players` table —
  // without this filter the transfer market would search (and let you sign
  // from) every other save's squads too.
  const filters = [eq(players.retired, 0), eq(players.gameId, gameState.id)]

  filters.push(or(
    ne(players.teamId, gameState.playerTeamId),
    eq(players.freeAgent, 1),
  )!)

  if (query)
    filters.push(like(players.name, `%${query}%`))

  const [searchResults, allTeams, activePlayers] = await Promise.all([
    db.query.players.findMany({ where: and(...filters) }),
    db.query.teams.findMany({
      where: eq(teams.gameId, gameState.id),
      columns: { id: true, name: true, reputation: true },
    }),
    db.query.players.findMany({
      where: and(
        eq(players.gameId, gameState.id),
        eq(players.retired, 0),
        eq(players.freeAgent, 0),
      ),
      columns: { id: true, teamId: true, position: true },
    }),
  ])

  const teamById = new Map(allTeams.map(team => [team.id, team]))
  const squadByTeam = new Map<number, typeof activePlayers>()
  for (const player of activePlayers) {
    const squad = squadByTeam.get(player.teamId) ?? []
    squad.push(player)
    squadByTeam.set(player.teamId, squad)
  }

  return searchResults.map((player) => {
    const freeAgent = player.freeAgent === 1
    const eligibility = freeAgent
      ? { allowed: true, reason: null }
      : evaluateTransferDeparture(squadByTeam.get(player.teamId) ?? [], player.id)

    return {
      ...player,
      freeAgent,
      /** What it would cost to sign them. A free agent costs nothing but wages. */
      fee: freeAgent ? 0 : player.marketValue,
      /** For a free agent this reads as the club that released them. */
      teamName: teamById.get(player.teamId)?.name ?? 'Unknown',
      teamReputation: teamById.get(player.teamId)?.reputation ?? 50,
      saleEligible: eligibility.allowed,
      saleBlockReason: eligibility.reason,
    }
  })
})
