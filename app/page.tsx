import { verifySession, getUser } from './lib/dal'
// prisma imported via dal.ts
import { logout } from './actions/auth'

export default async function HomePage() {
  const session = await verifySession()

  const user = await getUser()

  return (
    <div>
      <h1>Welkom, {user?.name}!</h1>
      <p>Je bent ingelogd met: {user?.email}</p>
      <p>Je Player ID is: {user?.player?.id}</p>
      
      <a href="/lobby">Naar de lobby</a>

      <form action={logout}>
        <button type="submit">Uitloggen</button>
      </form>
    </div>
  )
}
