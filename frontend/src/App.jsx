import Home from './pages/Home'
import LoginHome from './pages/login_home'
import Login from './pages/UserLogin'
import Signup from './pages/UserSignup'
import Profile from './pages/UserProfile'
import CaptainLogin from './pages/CaptainLogin'
import CaptainSignup from './pages/CaptainSignup'
import CaptainLogout from './pages/CaptainLogout'
import CaptainProfile from './pages/CaptainProfile'
import CaptainLoginHome from './pages/CaptainLogin_home'
import CaptainProtectedWrapper from './pages/CaptainProtectedWrapper'
import { Navigate, Route, Routes } from 'react-router-dom'
import UserLogout from './pages/userLogout'
import UserProtectedWrapper from './pages/UserProtectedWrapper'
import RideServicePage from './pages/services/RideServicePage'
import ReserveServicePage from './pages/services/ReserveServicePage'
import IntercityServicePage from './pages/services/IntercityServicePage'
import ShuttleServicePage from './pages/services/ShuttleServicePage'
import ParcelServicePage from './pages/services/ParcelServicePage'
import RentalsServicePage from './pages/services/RentalsServicePage'
import Help from './pages/Help'
import VerifyEmail from './pages/VerifyEmail'
import SiteFooter from './components/SiteFooter'

const App = () => {


  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path='/login_home' element={
          <UserProtectedWrapper>
            <LoginHome />
          </UserProtectedWrapper>
        } />
        <Route path="/services/ride" element={<UserProtectedWrapper><RideServicePage /></UserProtectedWrapper>} />
        <Route path="/services/reserve" element={<UserProtectedWrapper><ReserveServicePage /></UserProtectedWrapper>} />
        <Route path="/services/intercity" element={<UserProtectedWrapper><IntercityServicePage /></UserProtectedWrapper>} />
        <Route path="/services/shuttle" element={<UserProtectedWrapper><ShuttleServicePage /></UserProtectedWrapper>} />
        <Route path="/services/parcel" element={<UserProtectedWrapper><ParcelServicePage /></UserProtectedWrapper>} />
        <Route path="/services/rentals" element={<UserProtectedWrapper><RentalsServicePage /></UserProtectedWrapper>} />
        <Route path='/logout' element={
          <UserProtectedWrapper>
            <UserLogout />
          </UserProtectedWrapper>
        } />
        <Route path="/Login" element={<Login />} />
        <Route path="/Signup" element={<Signup />} />
        <Route path="/verify-email/user" element={<VerifyEmail role="user" />} />
        <Route path="/verify-email/captain" element={<VerifyEmail role="captain" />} />
        <Route path="/Profile" element={<Profile />} />
        <Route path="/CaptainLogin" element={<CaptainLogin />} />
        <Route path="/CaptainSignup" element={<CaptainSignup />} />
        <Route
          path="/CaptainLogin_home"
          element={
            <CaptainProtectedWrapper>
              <CaptainLoginHome />
            </CaptainProtectedWrapper>
          }
        />
        <Route path="/help" element={<Help />} />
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
      <SiteFooter />
    </>
  )
}

export default App