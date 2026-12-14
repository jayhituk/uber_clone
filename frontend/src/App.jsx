import Home from './pages/Home'
import Login from './pages/UserLogin'
import Signup from './pages/UserSignup'
import Profile from './pages/UserProfile'
import CaptainLogin from './pages/CaptainLogin'
import CaptainSignup from './pages/CaptainSignup'
import CaptainProfile from './pages/CaptainProfile'
import { Navigate, Route, Routes } from 'react-router-dom'
import UserContext, { UserDataContext } from './context/UserContext'
import { useContext } from 'react'

const App = () => {

  // const user = useContext(UserDataContext)
  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Login" element={<Login />} />
      <Route path="/Signup" element={<Signup />} />
      <Route path="/Profile" element={<Profile />} />
      <Route path="/CaptainLogin" element={<CaptainLogin />} />
      <Route path="/CaptainSignup" element={<CaptainSignup />} />
      <Route path="/CaptainProfile" element={<CaptainProfile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App