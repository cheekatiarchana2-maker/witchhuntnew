import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { BarChart3, TrendingUp, Target, AlertTriangle } from 'lucide-react'

const Analysis = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')

  const [weakAreas, setWeakAreas] = useState([])
  const [topicPerformance, setTopicPerformance] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchAnalysis = async () => {
    setLoading(true)
    try {
      const [weakResponse, performanceResponse] = await Promise.all([
        axios.get(`http://localhost:5000/api/analysis/weak-areas/${sessionId}`),
        axios.get(`http://localhost:5000/api/analysis/topic-performance/${sessionId}`)
      ])

      setWeakAreas(weakResponse.data.weakAreas)
      setTopicPerformance(performanceResponse.data.topicPerformance)
    } catch (error) {
      console.error('Error fetching analysis:', error)
      alert('Error fetching analysis data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (sessionId) {
      fetchAnalysis()
    }
  }, [sessionId])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          📊 Performance Analysis
        </h1>

        {loading ? (
          <div className="glass-card text-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-300">Loading analysis data...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Weak Areas */}
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <AlertTriangle className="w-6 h-6 mr-3 text-danger" />
                Weak Areas Analysis
              </h2>

              {weakAreas.length > 0 ? (
                <div className="space-y-4">
                  {weakAreas.map((area, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                      <div>
                        <h3 className="text-white font-semibold">{area.topicId}</h3>
                        <p className="text-slate-400 text-sm">{area.recommendation}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-danger">
                          {area.weaknessScore}%
                        </div>
                        <div className="text-slate-400 text-sm">weakness</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No weak areas detected. Great job!</p>
                </div>
              )}
            </div>

            {/* Topic Performance */}
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <BarChart3 className="w-6 h-6 mr-3 text-primary" />
                Topic-wise Performance
              </h2>

              {topicPerformance.length > 0 ? (
                <div className="space-y-4">
                  {topicPerformance.map((topic, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-white font-semibold">{topic.topic}</span>
                        <span className="text-slate-300">{topic.attemptedQuestions} questions</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-4">
                        <div
                          className="bg-primary h-4 rounded-full transition-all duration-500"
                          style={{ width: `${topic.accuracy}%` }}
                        ></div>
                      </div>
                      <div className="text-right text-slate-400 text-sm">
                        {topic.accuracy.toFixed(1)}% accuracy
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-400 py-8">
                  <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No performance data available yet. Take some MCQ tests first!</p>
                </div>
              )}
            </div>

            {/* Recommendations */}
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Lightbulb className="w-6 h-6 mr-3 text-warning" />
                Recommendations
              </h2>

              <div className="space-y-4">
                {weakAreas.length > 0 && (
                  <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
                    <h3 className="text-warning font-semibold mb-2">Focus on Weak Areas</h3>
                    <p className="text-slate-300">
                      Spend more time on topics with high weakness scores. Use the AI notes feature to get detailed explanations.
                    </p>
                  </div>
                )}

                <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                  <h3 className="text-primary font-semibold mb-2">Continue Practice</h3>
                  <p className="text-slate-300">
                    Regular MCQ practice helps identify and improve weak areas. Aim for consistent improvement.
                  </p>
                </div>

                <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                  <h3 className="text-success font-semibold mb-2">Study Plan Adherence</h3>
                  <p className="text-slate-300">
                    Follow your personalized study plan and update it based on your performance analysis.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <a
                href={`/mcq?sessionId=${sessionId}`}
                className="flex-1 bg-secondary hover:bg-secondary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                🧠 Practice More
              </a>
              <a
                href={`/plan?sessionId=${sessionId}`}
                className="flex-1 bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                📋 Update Study Plan
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Analysis