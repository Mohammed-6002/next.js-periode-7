'use server'

import { prisma } from '../lib/prisma'
import { verifySession } from '../lib/dal'
import { redirect } from 'next/navigation'


export async function createGame(formData: FormData): Promise<void> {
  const session = await verifySession()

  const user = await prisma.user.findUnique({
    where: { id: session.userId as string },
    select: { player: true }
  })

  if (!user?.player) {
    redirect('/lobby?error=Geen player gevonden')
  }

  const game = await prisma.game.create({
    data: {
      players: {
        create: {
          playerId: user.player.id,
        }
      }
    }
  })

  redirect(`/game/${game.id}`)
}

export async function joinGame(formData: FormData): Promise<void> {
  const gameId = formData.get('gameId') as string
  const session = await verifySession()

  const user = await prisma.user.findUnique({
    where: { id: session.userId as string },
    select: { player: true }
  })

  if (!user?.player) {
    redirect('/lobby?error=Geen player gevonden')
  }

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: { players: true }
  })

  if (!game) {
    redirect('/lobby?error=Game niet gevonden')
  }

  if (game.players.length >= 2) {
    redirect('/lobby?error=Game is al vol')
  }

  const alreadyJoined = game.players.some(
    (gp: { playerId: string }) => gp.playerId === user.player!.id
  )

  if (alreadyJoined) {
    redirect(`/game/${game.id}`)
  }

  await prisma.gamePlayer.create({
    data: {
      playerId: user.player.id,
      gameId: gameId,
    }
  })

  redirect(`/game/${game.id}`)
}
