import { useContext } from 'react'
import { UserDataContext } from '../context/UserContext'

const LoginHome = () => {
  const { user } = useContext(UserDataContext)
  const fullName = [user?.fullName?.firstname, user?.fullName?.lastname]
    .filter(Boolean)
    .join(' ')

  return (
    <main>
      <h1>Welcome{fullName ? `, ${fullName}` : ''}</h1>
      <p>{user?.email || 'No user data found'}</p>
    </main>
  )
}

export default LoginHome
