import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import TopicCard from './TopicCard'
import RecommendationBox from './RecommendationBox'
import ProgressBar from './ProgressBar'
import { useStudy } from '../context/StudyContext'

const Dashboard = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')
  const navigate = useNavigate()
  const { lastMinuteMode } = useStudy()

  const [session, setSession] = useState(null)
  const [studyPlan, setStudyPlan] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showUploadBanner, setShowUploadBanner] = useState(false)

  const location = useLocation()
  const syllabus = location.state?.syllabus || []
  const totalTime = location.state?.time || 5

  useEffect(() => {
    if (syllabus.length > 0) {
      setShowUploadBanner(true)
      const timer = setTimeout(() => setShowUploadBanner(false), 5000)
      return () => clearTimeout(timer)
    }

    // Load session and plan in parallel instead of sequentially
    const loadData = async () => {
      if (!sessionId) return
      try {
        const [sessionResponse, planResponse] = await Promise.all([
          axios.get(`http://localhost:5000/api/syllabus/${sessionId}`).catch(() => ({ data: null })),
          axios.get(`http://localhost:5000/api/plan/${sessionId}`).catch(() => ({ data: [] }))
        ])
        
        if (sessionResponse.data) setSession(sessionResponse.data)
        if (planResponse.data) setStudyPlan(planResponse.data || [])
      } catch (err) {
        console.error('Dashboard load error:', err)
        setError('Unable to load session data. Please re-upload your syllabus.')
      }
    }

    loadData()
  }, [location.state, sessionId, syllabus.length])

  const topicList = useMemo(() => {
    if (studyPlan.length > 0) {
      return lastMinuteMode ? studyPlan.slice(0, 3) : studyPlan
    }
    if (syllabus.length > 0) {
      return syllabus.map((topic) => ({
        topic,
        priorityScore: Math.random() * 0.3 + 0.7,
        weaknessScore: 0,
        weaknessStatus: 'Not Attempted',
        recommendedTime: (Math.random() * 2 + 1).toFixed(1),
        reason: 'High impact topic for the final exam',
        priorityBadge: 'Medium',
        status: 'Not Attempted',
      }))
    }
    return []
  }, [studyPlan, lastMinuteMode, syllabus])

  const totalTopics = useMemo(() => {
    if (session?.topicPriority) {
      return session.topicPriority.reduce((count, group) => count + group.topics.length, 0)
    }
    return syllabus.length
  }, [session, syllabus])

  const completedTopics = useMemo(() => {
    return topicList.filter((item) => item.status === 'completed').length
  }, [topicList])

  const allocatedHours = useMemo(() => {
    return topicList.reduce((sum, item) => sum + (item.recommendedTime || item.allocatedTime || 0), 0)
  }, [topicList])

  const totalTimeLeft = useMemo(() => {
    return Math.max(0, totalTime - allocatedHours)
  }, [totalTime, allocatedHours])

  const topTopics = useMemo(() => {
    return topicList
      .slice()
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 3)
      .map((topic) => topic.topic)
  }, [topicList])

  const recommendations = useMemo(() => {
    return {
      title: `You have ${totalTime} hours left.`,
      message: `Focus on top ${Math.min(3, topTopics.length)} topics:`,
      topTopics,
    }
  }, [totalTime, topTopics])

  const handleGeneratePlan = async () => {
    if (!sessionId) return
    setLoading(true)
    setError(null)

    try {
      const response = await axios.post('http://localhost:5000/api/plan/generate', {
        sessionId,
        lastMinute: lastMinuteMode,
      })
      setStudyPlan(response.data.studyPlan)
    } catch (err) {
      console.error('Generate plan error:', err)
      setError('Could not generate the study strategy. Try again later.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full px-2 pb-4 pt-2">
      <div className="max-w-full mx-auto">
        {/* UNIFIED HEADER - All Stats Visible at Once */}
        <header className="glass-card p-4 mb-3">
          <div className="space-y-2">
            {/* Title & Description */}
            <div>
              <h1 className="text-2xl font-semibold text-white">📊 AI Study Strategy Dashboard</h1>
              <p className="mt-0.5 text-xs text-slate-300">All your study insights at a glance</p>
            </div>

            {/* All KPI Cards in ONE ROW */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border border-cyan-500/30 p-2.5">
                <p className="text-xs text-slate-400 font-semibold">TIME LEFT</p>
                <p className="mt-0.5 text-lg font-bold text-cyan-300">{totalTimeLeft.toFixed(1)}h</p>
              </div>

              <div className="rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 p-2.5">
                <p className="text-xs text-slate-400 font-semibold">TOPICS</p>
                <p className="mt-0.5 text-lg font-bold text-blue-300">{detectedTopics}</p>
              </div>

              <div className="rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border border-emerald-500/30 p-2.5">
                <p className="text-xs text-slate-400 font-semibold">COMPLETED</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-300">{completedTopics}</p>
              </div>

              <div className="rounded-lg bg-gradient-to-br from-orange-500/20 to-orange-600/10 border border-orange-500/30 p-2.5">
                <p className="text-xs text-slate-400 font-semibold">MODE</p>
                <p className="mt-0.5 text-lg font-bold text-orange-300">{lastMinuteMode ? '⚠️ Last' : '📚 Full'}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-0.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300">Overall Progress</span>
                <span className="font-semibold text-cyan-300">{Math.round((completedTopics / (topicList.length || 1)) * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all"
                  style={{ width: `${Math.round((completedTopics / (topicList.length || 1)) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        {/* SUCCESS BANNER */}
        {showUploadBanner && location.state?.sessionId && (
          <div className="glass-card border-l-4 border-emerald-500 bg-emerald-500/10 p-3 mb-3 animate-fadeIn">
            <div className="flex items-start gap-2">
              <span className="text-lg">✅</span>
              <div className="flex-1">
                <h2 className="text-xs font-semibold text-white">Syllabus uploaded successfully</h2>
                <p className="mt-0.5 text-xs text-slate-300">All features are ready</p>
              </div>
            </div>
          </div>
        )}

        {/* ERROR BANNER */}
        {error && (
          <div className="glass-card border-l-4 border-red-500 bg-red-500/10 p-3 mb-3">
            <p className="text-red-300 text-xs font-medium">{error}</p>
          </div>
        )}

        {/* MAIN CONTENT GRID - All panels visible at once */}
        {topicList.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
            {/* LEFT: Recommendations (Larger) */}
            <div className="lg:col-span-2">
              <RecommendationBox recommendation={recommendations} />
            </div>

            {/* RIGHT: Quick Actions + Allocated Hours */}
            <div className="glass-card p-4 space-y-3 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-semibold text-white mb-2">Quick Actions</h3>
                <button
                  onClick={handleGeneratePlan}
                  disabled={loading || !sessionId || studyPlan.length > 0}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-1.5 px-3 rounded-lg transition-all text-xs"
                >
                  {loading ? 'Generating...' : studyPlan.length > 0 ? 'Plan Ready ✓' : 'Generate Plan'}
                </button>
              </div>
              
              <div className="pt-2 border-t border-slate-700">
                <p className="text-xs text-slate-400 mb-1">📈 Allocated Hours</p>
                <p className="text-2xl font-bold text-cyan-300">{allocatedHours.toFixed(1)}h</p>
              </div>
            </div>
          </div>
        )}

        {/* INSIGHTS ROW - 2 columns side-by-side */}
        {topicList.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {/* Time Distribution */}
            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-white mb-2">📊 Time Distribution</h3>
              <div className="space-y-1.5 text-xs">
                {topicList.slice(0, 5).map((topic, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="flex justify-between">
                      <span className="text-slate-300 truncate">{topic.topic?.slice(0, 18)}</span>
                      <span className="text-cyan-300 font-semibold ml-2">{topic.recommendedTime || topic.allocatedTime || 0}h</span>
                    </div>
                    <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        style={{ width: `${Math.min((topic.recommendedTime || 0) / totalTime * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="glass-card p-4">
              <h3 className="text-xs font-semibold text-white mb-2">⚡ Performance Metrics</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-700/30 rounded-lg p-2.5 text-center">
                  <p className="text-xs text-slate-400">Avg Priority</p>
                  <p className="text-lg font-bold text-cyan-300 mt-0.5">
                    {(topicList.reduce((sum, t) => sum + (t.priorityScore || 0), 0) / topicList.length * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="bg-slate-700/30 rounded-lg p-2.5 text-center">
                  <p className="text-xs text-slate-400">Weakness</p>
                  <p className="text-lg font-bold text-red-300 mt-0.5">
                    {topicList.filter(t => t.weaknessStatus === 'High').length}
                  </p>
                </div>
                <div className="bg-slate-700/30 rounded-lg p-2.5 text-center">
                  <p className="text-xs text-slate-400">Not Started</p>
                  <p className="text-lg font-bold text-orange-300 mt-0.5">
                    {topicList.filter(t => t.status === 'Not Attempted').length}
                  </p>
                </div>
                <div className="bg-slate-700/30 rounded-lg p-2.5 text-center">
                  <p className="text-xs text-slate-400">Total</p>
                  <p className="text-lg font-bold text-emerald-300 mt-0.5">{topicList.length}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ALL TOPIC CARDS - Full Width Grid */}
        <section className="mb-2">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 mb-3">
            <div>
              <h2 className="text-lg font-semibold text-white">Topics</h2>
              <p className="text-xs text-slate-400">{topicList.length} total • {lastMinuteMode ? 'Last-Minute' : 'Full Strategy'}</p>
            </div>
          </div>

          {topicList.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-max">
              {topicList.map((topic, index) => (
                <TopicCard
                  key={`${topic.topic}-${index}`}
                  topic={topic}
                  sessionId={sessionId}
                  style={{ animationDelay: `0ms` }}
                />
              ))}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <p className="text-slate-400 mb-4">Upload a syllabus to see topics</p>
              <button
                onClick={() => navigate('/syllabus')}
                className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-6 rounded-lg transition-all"
              >
                Upload Syllabus
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Dashboard
