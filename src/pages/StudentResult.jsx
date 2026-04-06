import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSearch, FiCalendar, FiHash, FiAward } from 'react-icons/fi'

function StudentResult() {
  const navigate = useNavigate()
  const [roll, setRoll] = useState('')
  const [dob, setDob] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!roll || !dob) {
      setError('Please enter both Roll Number and Date of Birth')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roll, dob })
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong')
      } else {
        navigate('/result-details', { state: { result: data } })
      }
    } catch (err) {
      setError('Failed to connect to server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-wrapper">
      <motion.div
        className="glass-card glass-card-wide"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="page-title">
          <FiAward style={{ marginRight: 8, display: 'inline' }} />
          Student Results
        </h1>
        <p className="page-subtitle">Enter your roll number and date of birth to view your results</p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="rollInput">
              <FiHash size={14} style={{ marginRight: 4 }} />
              Roll Number
            </label>
            <input
              id="rollInput"
              className="input-field"
              type="number"
              placeholder="e.g. 1"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="dobInput">
              <FiCalendar size={14} style={{ marginRight: 4 }} />
              Date of Birth
            </label>
            <input
              id="dobInput"
              className="input-field"
              type="date"
              placeholder="YYYY-MM-DD"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            id="getResultBtn"
          >
            {loading ? (
              <div className="loader">
                <div className="loader-dot"></div>
                <div className="loader-dot"></div>
                <div className="loader-dot"></div>
              </div>
            ) : (
              <>
                <FiSearch size={18} />
                Get Result
              </>
            )}
          </button>
        </form>

        <AnimatePresence>
          {error && (
            <motion.div
              className="error-box"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default StudentResult
