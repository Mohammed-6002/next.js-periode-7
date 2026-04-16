import { prisma } from '../lib/prisma'
import { verifySession } from '../lib/dal'
import { createGame, joinGame } from '../actions/game'

export default async function LobbyPage() {
  const session = await verifySession()

  const games = await prisma.game.findMany({
    include: {
      players: {
        include: {
          player: {
            select: {
              name: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  }).then(games => games.filter(game => game.players.length < 2))

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
      <h1>Lobby - Beschikbare games</h1>
      
      <form action={createGame}>
        <button type="submit" style={{ padding: '0.5rem 1rem', fontSize: '1rem', marginBottom: '2rem' }}>
          Nieuw spel aanmaken
        </button>
      </form>

      {games.length === 0 ? (
        <p>Er zijn nog geen games. Maak er een aan!</p>
      ) : (
        <div>
          {games.map((game: any) => (
            <div key={game.id} style={{ 
              border: '1px solid #ccc', 
              padding: '1rem', 
              marginBottom: '1rem', 
              borderRadius: '8px' 
            }}>
              <h3>Game {game.id.slice(0,8)}...</h3>
              <p>{game.players.length}/2 spelers</p>
              <p>Spelers: {game.players.map((p: any) => p.player.name).join(', ')}</p>
              <form action={joinGame}>
                <input type="hidden" name="gameId" value={game.id} />
                <button type="submit" disabled={game.players.length >= 2}>
                  {game.players.length >= 2 ? 'Vol' : 'Join'}
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
