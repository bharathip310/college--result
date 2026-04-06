import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiLock, FiUser, FiHash, FiSave, FiLogIn, FiSearch, FiEdit3, FiArrowLeft } from 'react-icons/fi'

function TeacherPortal() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const [editRoll, setEditRoll] = useState('')
  const [studentData, setStudentData] = useState(null)
  const [marks, setMarks] = useState({ tamil: '', english: '', maths: '', science: '', social: '' })
  const [loadError, setLoadError] = useState('')
  const [loadLoading, setLoadLoading] = useState(false)
  const [updateMsg, setUpdateMsg] = useState({ text: '', type: '' })
  const [updateLoading, setUpdateLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!username || !password) {
      setLoginError('Please enter username and password')
      return
    }
    setLoginLoading(true)
    setLoginError('')

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()
      if (data.success) {
        setIsLoggedIn(true)
      } else {
        setLoginError(data.error || 'Invalid credentials')
      }
    } catch (err) {
      setLoginError('Failed to connect to server')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLoadStudent = async (e) => {
    e.preventDefault()
    if (!editRoll) {
      setLoadError('Please enter a roll number')
      return
    }
    setLoadLoading(true)
    setLoadError('')
    setStudentData(null)
    setUpdateMsg({ text: '', type: '' })

    try {
      const res = await fetch(`/api/student/${editRoll}`)

      if (!res.ok) {
        setLoadError('Student not found. Please check the roll number.')
        setLoadLoading(false)
        return
      }
      
      const data = await res.json()
      setStudentData(data)
      setMarks({
        tamil: data.marks.tamil.toString(),
        english: data.marks.english.toString(),
        maths: data.marks.maths.toString(),
        science: data.marks.science.toString(),
        social: data.marks.social.toString()
      })
    } catch (err) {
      setLoadError('Failed to load student data')
    } finally {
      setLoadLoading(false)
    }
  }

  const handleUpdateMarks = async (e) => {
    e.preventDefault()
    
    // Client-side validation: Check each mark to ensure it is between 0 and 100
    const subjects = Object.keys(marks)
    for (const sub of subjects) {
      const val = parseInt(marks[sub])
      if (isNaN(val) || val < 0 || val > 100) {
        setUpdateMsg({ text: `Invalid marks for ${sub.charAt(0).toUpperCase() + sub.slice(1)}. Must be between 0 and 100.`, type: 'error' })
        return
      }
    }

    setUpdateLoading(true)
    setUpdateMsg({ text: '', type: '' })

    try {
      const res = await fetch('/api/update-marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roll: editRoll, marks })
      })
      const data = await res.json()
      if (data.success) {
        setUpdateMsg({ text: 'Marks updated successfully!', type: 'success' })
      } else {
        setUpdateMsg({ text: data.error || 'Update failed', type: 'error' })
      }
    } catch (err) {
      setUpdateMsg({ text: 'Failed to connect to server', type: 'error' })
    } finally {
      setUpdateLoading(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  }

  // --- LOGIN SCREEN ---
  if (!isLoggedIn) {
      return (
        <div className="page-wrapper">
          <motion.div
            className="glass-card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <motion.div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'var(--accent-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: 'var(--shadow-glow)'
                }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              >
                <FiLock size={28} color="white" />
              </motion.div>
              <h1 className="page-title">Teacher Login</h1>
              <p className="page-subtitle">Sign in to access the teacher portal</p>
            </div>
  
            <form onSubmit={handleLogin}>
              <div className="input-group">
                <label htmlFor="loginUsername">
                  <FiUser size={14} style={{ marginRight: 4 }} />
                  Username
                </label>
                <input
                  id="loginUsername"
                  className="input-field"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
  
              <div className="input-group">
                <label htmlFor="loginPassword">
                  <FiLock size={14} style={{ marginRight: 4 }} />
                  Password
                </label>
                <input
                  id="loginPassword"
                  className="input-field"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
  
              <button type="submit" className="btn btn-primary" disabled={loginLoading}>
                {loginLoading ? 'Authenticating...' : <><FiLogIn size={18} /> Sign In</>}
              </button>
            </form>
  
            <AnimatePresence>
              {loginError && (
                <motion.div className="error-box" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  {loginError}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )
  }

  // --- DASHBOARD (EDIT MARKS) ---
  return (
    <div className="page-wrapper">
      <motion.div
        className="glass-card glass-card-wide"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ maxWidth: '800px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 className="page-title" style={{ margin: 0 }}>
            <FiEdit3 style={{ marginRight: 8, display: 'inline' }} /> Manage Marks
          </h1>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="page-subtitle" style={{ textAlign: 'left' }}>Search for a student by roll number to edit their marks</p>
          <form onSubmit={handleLoadStudent}>
            <div className="input-group">
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  id="editRollInput"
                  className="input-field"
                  type="number"
                  placeholder="Enter Student Roll No"
                  value={editRoll}
                  onChange={(e) => setEditRoll(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ width: 'auto', minWidth: '120px' }} disabled={loadLoading}>
                  {loadLoading ? '...' : <><FiSearch size={16} /> Find</>}
                </button>
              </div>
            </div>
          </form>

          <AnimatePresence>
            {loadError && (
              <motion.div className="error-box" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {loadError}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {studentData && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="divider"></div>
                <div className="student-edit-header">
                  <div className="student-avatar">
                    {getInitials(studentData.name)}
                  </div>
                  <div className="student-edit-info">
                    <h3>{studentData.name}</h3>
                    <p>Roll No: {studentData.roll}</p>
                  </div>
                </div>

                <form onSubmit={handleUpdateMarks}>
                  <div className="edit-grid">
                    {['tamil', 'english', 'maths', 'science', 'social'].map((subject) => (
                      <div className="input-group" key={subject}>
                        <label htmlFor={`mark-${subject}`}>{subject.charAt(0).toUpperCase() + subject.slice(1)}</label>
                        <input
                          id={`mark-${subject}`}
                          className="input-field"
                          type="number"
                          min="0"
                          max="100"
                          required
                          value={marks[subject]}
                          onChange={(e) => {
                             const val = e.target.value;
                             // Prevent entering values greater than 100 in the UI live
                             if (val === "" || (parseInt(val) >= 0 && parseInt(val) <= 100)) {
                               setMarks({ ...marks, [subject]: val });
                             }
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '24px' }}>
                    <button type="submit" className="btn btn-primary" disabled={updateLoading}>
                      {updateLoading ? 'Saving...' : <><FiSave size={18} /> Update Marks</>}
                    </button>
                  </div>
                </form>

                <AnimatePresence>
                  {updateMsg.text && (
                    <motion.div className={updateMsg.type === 'success' ? 'success-box' : 'error-box'} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      {updateMsg.text}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setIsLoggedIn(false)
              setStudentData(null)
              setUsername('')
              setPassword('')
            }}
          >
            <FiArrowLeft size={16} />
            Sign Out
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default TeacherPortal
