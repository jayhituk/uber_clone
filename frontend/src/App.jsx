import Home from './pages/Home'
import LoginHome from './pages/login_home'
import Login from './pages/UserLogin'
import Signup from './pages/UserSignup'
import Profile from './pages/UserProfile'
import CaptainLogin from './pages/CaptainLogin'
import CaptainSignup from './pages/CaptainSignup'
import CaptainLogout from './pages/CaptainLogout'
import CaptainProfile from './pages/CaptainProfile'
import CaptainProtectedWrapper from './pages/CaptainProtectedWrapper'
import { Navigate, Route, Routes } from 'react-router-dom'
import UserLogout from './pages/userLogout'
import UserProtectedWrapper from './pages/UserProtectedWrapper'

const App = () => {

  
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path='/login_home' element={
        <UserProtectedWrapper>
          <LoginHome/>
        </UserProtectedWrapper>
      }  />
      <Route path='/logout' element={
        <UserProtectedWrapper>
          <UserLogout />
        </UserProtectedWrapper>
      }  />
      <Route path="/Login" element={<Login />} />
      <Route path="/Signup" element={<Signup />} />
      <Route path="/Profile" element={<Profile />} />
      <Route path="/CaptainLogin" element={<CaptainLogin />} />
      <Route path="/CaptainSignup" element={<CaptainSignup />} />
      <Route
        path="/CaptainLogout"
        element={
          <CaptainProtectedWrapper>
            <CaptainLogout />
          </CaptainProtectedWrapper>
        }
      />
      <Route
        path="/CaptainProfile"
        element={
          <CaptainProtectedWrapper>
            <CaptainProfile />
          </CaptainProtectedWrapper>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App