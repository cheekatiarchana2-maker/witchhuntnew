import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { Target, Clock, BookOpen } from 'lucide-react'

const StudyPlan = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')

  const [studyPlan, setStudyPlan] = useState([])
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)

  const generatePlan = async () => {
    setLoading(true)
    try {
      const response = await axios.post('http://localhost:5000/api/plan/generate', {
        sessionId
      })

      setStudyPlan(response.data.studyPlan)
      setGenerated(true)
    } catch (error) {
      console.error('Error generating study plan:', error)
      alert('Error generating study plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getPlan = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/plan/${sessionId}`)
      setStudyPlan(response.data)
      setGenerated(true)
    } catch (error) {
      console.error('Error fetching study plan:', error)
    }
  }

  useEffect(() => {
    if (sessionId) {
      getPlan()
    }
  }, [sessionId])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          📋 Your Study Plan
        </h1>

        {!generated ? (
          <div className="glass-card text-center">
            <Target className="w-16 h-16 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-4">Generate Your Study Plan</h2>
            <p className="text-slate-300 mb-6">
              Based on your syllabus analysis and MCQ performance, we'll create a personalized study plan.
            </p>
            <button
              onClick={generatePlan}
              disabled={loading}
              className="bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-8 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Generating...' : '🚀 Generate Study Plan'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass-card text-center">
              <h2 className="text-2xl font-bold text-success mb-2">✅ Study Plan Generated!</h2>
              <p className="text-slate-300">
                Total allocated time: {studyPlan.reduce((sum, p) => sum + p.allocatedTime, 0).toFixed(1)} hours
              </p>
            </div>

            <div className="space-y-4">
              {studyPlan.map((item, idx) => (
                <div key={idx} className="glass-card">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white mb-2">{item.topic}</h3>
                      <div className="flex items-center text-slate-300 mb-3">
                        <BookOpen className="w-4 h-4 mr-2" />
                        <span>{item.subject}</span>
                        <span className="mx-2">•</span>
                        <Clock className="w-4 h-4 mr-2" />
                        <span>{item.allocatedTime} hours</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-slate-400">Priority: </span>
                        <span className={`ml-2 px-2 py-1 rounded text-sm ${
                          item.priority > 0.8 ? 'bg-danger/20 text-danger' :
                          item.priority > 0.6 ? 'bg-warning/20 text-warning' :
                          'bg-success/20 text-success'
                        }`}>
                          {(item.priority * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm ${
                      item.status === 'completed' ? 'bg-success/20 text-success' :
                      item.status === 'in-progress' ? 'bg-warning/20 text-warning' :
                      'bg-slate-600 text-slate-300'
                    }`}>
                      {item.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <a
                href={`/mcq?sessionId=${sessionId}`}
                className="flex-1 bg-secondary hover:bg-secondary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                🧠 Practice More MCQs
              </a>
              <a
                href={`/notes?sessionId=${sessionId}`}
                className="flex-1 bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                📝 Get AI Notes
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default StudyPlan