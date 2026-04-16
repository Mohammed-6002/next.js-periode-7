import { prisma } from '../../lib/prisma'
import { verifySession } from '../../lib/dal'

type Props = {
  params: Promise<{ id: string }>
}

export default async function GamePage({ params }: Props) {
  const session = await verifySession()
  const { id } = await params

  const game = await prisma.game.findUnique({
    where: { id },
    include: {
      players: {
        include: {
          player: {
            select: {
              id: true,
              name: true,
              userId: true
            }
          }
        }
      }
    }
  })

  if (!game) {
    return <div>Game niet gevonden</div>
  }

  const myPlayer = game.players.find((p: any) => p.player.userId === session.userId)
  const opponentPlayer = game.players.find((p: any) => p.player.userId !== session.userId)

  const isFull = game.players.length === 2

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
      <h1>Game {id.slice(0,8)}...</h1>
      
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
        <div>
          <p>Jij: {myPlayer?.player.name}</p>
        </div>
        <div>
          <p>Tegenstander: {opponentPlayer ? opponentPlayer.player.name : 'Wachten op speler 2...'}</p>
        </div>
      </div>

      {!isFull && (
        <p>Wachten op tweede speler...</p>
      )}

      <div style={{ textAlign: 'center' }}>
        <p>Game ID: {id}</p>
        <p>Spelers in game: {game.players.map((p: any) => p.player.name).join(', ')}</p>
      </div>
    </div>
  )
}
