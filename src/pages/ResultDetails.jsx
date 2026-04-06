import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiTrendingUp, FiArrowLeft, FiDownload } from 'react-icons/fi'
import { useEffect, useRef, useState } from 'react'

function PercentageCircle({ percentage }) {
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference
  const color = percentage >= 60 ? '#6c63ff' : percentage >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div className="percentage-circle">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={radius} className="bg" />
        <circle
          cx="45"
          cy="45"
          r={radius}
          className="fill"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="percentage-value" style={{ color }}>
        {percentage}%
      </div>
    </div>
  )
}

function MarkRow({ subject, marks, delay }) {
  const level = marks >= 60 ? 'mark-high' : marks >= 40 ? 'mark-mid' : 'mark-low'

  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <td>{subject}</td>
      <td>
        <div className={`mark-bar-container ${level}`}>
          <div className="mark-bar">
            <motion.div
              className="mark-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${marks}%` }}
              transition={{ delay: delay + 0.2, duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
            />
          </div>
          <span className="mark-value">{marks}</span>
        </div>
      </td>
    </motion.tr>
  )
}

function ResultDetails() {
  const location = useLocation()
  const navigate = useNavigate()
  const result = location.state?.result
  const pdfRef = useRef(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (!result) {
      navigate('/')
    }
  }, [result, navigate])

  if (!result) return null

  const subjects = [
    { name: 'Tamil', marks: result.marks.tamil },
    { name: 'English', marks: result.marks.english },
    { name: 'Maths', marks: result.marks.maths },
    { name: 'Science', marks: result.marks.science },
    { name: 'Social', marks: result.marks.social }
  ]

  const percentage = Math.round((result.total / 500) * 100)

  const getInsights = () => {
    let highest = subjects[0]
    let lowest = subjects[0]
    subjects.forEach(sub => {
      if (sub.marks > highest.marks) highest = sub
      if (sub.marks < lowest.marks) lowest = sub
    })

    const insights = []
    if (highest.marks >= 80) insights.push(`🌟 Exceptional in ${highest.name}!`)
    else if (highest.marks >= 60) insights.push(`👍 Good performance in ${highest.name}`)
    
    if (lowest.marks < 40) insights.push(`⚠️ Needs urgent attention in ${lowest.name}`)
    else if (lowest.marks < 60) insights.push(`📈 Improvement needed in ${lowest.name}`)

    if (percentage >= 90) {
      insights.push(`🏆 Outstanding overall performance!`)
    } else if (percentage >= 70) {
      insights.push(`💪 Strong overall performance!`)
    }

    return insights
  }

  const downloadPDF = async () => {
    setDownloading(true)
    try {
      const html2canvas = (await import('html2canvas')).default
      const { jsPDF } = await import('jspdf')

      const element = pdfRef.current
      if (!element) return

      // Temporarily add a background color for the PDF since the glass card is transparent
      const originalBg = element.style.background
      element.style.background = '#0a0a1a' // match dark theme
      
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#0a0a1a' })
      const imgData = canvas.toDataURL('image/png')
      
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      })
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2)
      pdf.save(`${result.name.replace(/\s+/g, '_')}_Result.pdf`)
      
      element.style.background = originalBg
    } catch (error) {
      console.error("Failed to generate PDF", error)
    } finally {
      setDownloading(false)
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <button 
            onClick={() => navigate('/')} 
            className="btn" 
            style={{ padding: '8px 16px', background: 'var(--surface)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          >
            <FiArrowLeft style={{ marginRight: 8 }} />
            Back to Search
          </button>

          <button 
            onClick={downloadPDF} 
            disabled={downloading}
            className="btn btn-primary" 
            style={{ padding: '8px 16px', width: 'auto' }}
          >
            {downloading ? 'Generating...' : (
              <>
                <FiDownload style={{ marginRight: 8 }} />
                Download PDF
              </>
            )}
          </button>
        </div>

        <AnimatePresence>
          <motion.div
            ref={pdfRef}
            className="result-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            style={{ padding: '20px', borderRadius: '16px' }} // useful for PDF boundary
          >
            <div className="result-header">
              <div>
                <div className="student-name">{result.name}</div>
                <div className="roll-info">Roll No: {result.roll}</div>
              </div>
              <span className={`status-badge ${result.result === 'PASS' ? 'status-pass' : 'status-fail'}`}>
                {result.result}
              </span>
            </div>

            {/* Stats row */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '32px',
              margin: '24px 0'
            }}>
              <PercentageCircle percentage={percentage} />
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                  <FiTrendingUp size={12} style={{ marginRight: 4 }} /> Total Score
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                  {result.total}<span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 400 }}>/500</span>
                </div>
              </div>
            </div>

            <table className="marks-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Marks / 100</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((sub, i) => (
                  <MarkRow key={sub.name} subject={sub.name} marks={sub.marks} delay={i * 0.1} />
                ))}
                <motion.tr
                  className="total-row"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <td>Total</td>
                  <td style={{ textAlign: 'right' }}>{result.total} / 500</td>
                </motion.tr>
              </tbody>
            </table>

            {/* AI Insights Section */}
            <div style={{ 
              marginTop: '32px', 
              padding: '20px', 
              background: 'var(--bg-glass-strong)', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)'
            }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>✨</span> Performance Insights
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {getInsights().map((insight, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                    {insight}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export default ResultDetails
