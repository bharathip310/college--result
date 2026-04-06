import { Routes, Route, NavLink } from 'react-router-dom'
import { FiSearch, FiUser, FiBookOpen } from 'react-icons/fi'
import StudentResult from './pages/StudentResult'
import TeacherPortal from './pages/TeacherPortal'
import ResultDetails from './pages/ResultDetails'
import SplashScreen from './components/SplashScreen'
import Background3D from './components/Background3D'
import { useState } from 'react'
function App() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* 3D Animated Background */}
      <Background3D />

      <div className="app-container">
        {/* Navigation */}
        <nav className="navbar">
          <NavLink to="/" className="navbar-brand">
            <div className="logo-icon">
              <FiBookOpen />
            </div>
            <span>College Results</span>
          </NavLink>
          <div className="navbar-links">
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end
            >
              <FiSearch size={16} />
              Results
            </NavLink>
            <NavLink 
              to="/teacher" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <FiUser size={16} />
              Teacher
            </NavLink>
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<StudentResult />} />
          <Route path="/teacher" element={<TeacherPortal />} />
          <Route path="/result-details" element={<ResultDetails />} />
        </Routes>
      </div>
    </>
  )
}

export default App
