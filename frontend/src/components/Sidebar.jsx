import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Zap, 
  BarChart3, 
  Upload, 
  History, 
  Settings, 
  User,
  Circle
} from 'lucide-react'
import ToggleSwitch from './ToggleSwitch'
import { useStudy } from '../context/StudyContext'

const Sidebar = () => {
  const location = useLocation()
  const { lastMinuteMode, setLastMinuteMode } = useStudy()
  const sessionId = new URLSearchParams(window.location.search).get('sessionId')
  
  const [studyPlan, setStudyPlan] = useState([])
  const [session, setSession] = useState(null)
  
  useEffect(() => {
    if (!sessionId) return
    
    const loadData = async () => {
      try {
        const [sessionResponse, planResponse] = await Promise.all([
          axios.get(`http://localhost:5000/api/syllabus/${sessionId}`).catch(() => ({ data: null })),
          axios.get(`http://localhost:5000/api/plan/${sessionId}`).catch(() => ({ data: [] }))
        ])
        
        if (sessionResponse.data) setSession(sessionResponse.data)
        if (planResponse.data) setStudyPlan(planResponse.data || [])
      } catch (err) {
        console.error('Sidebar load error:', err)
      }
    }
    
    loadData()
  }, [sessionId])

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path)
  }

  const getNavLink = (path, label, icon, onClick = null) => {
    const handleClick = (e) => {
      if (onClick) {
        e.preventDefault()
        onClick()
      }
    }

    return (
      <Link
        to={path}
        onClick={handleClick}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
          isActive(path)
            ? 'bg-cyan-500/20 border-l-2 border-cyan-400 text-cyan-300'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
        }`}
      >
        <span className="w-5 h-5">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </Link>
    )
  }

  return (
    <div className="w-full h-screen bg-gradient-to-b from-slate-950 to-slate-900 border-r border-slate-700/50 flex flex-col overflow-hidden backdrop-blur-xl animate-fadeIn">
      {/* Top: Branding & API Status */}
      <div className="p-4 border-b border-slate-700/30 animate-slideUp flex-shrink-0">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center animate-scaleIn">
            <span className="text-white font-bold text-sm">⚡</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-sm">EXAMLASTAI</h1>
            <p className="text-xs text-cyan-400">AI PULSE: ACTIVE</p>
          </div>
        </div>
        
        {/* API Status Indicators */}
        <div className="flex gap-2 text-xs">
          <div className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800/40">
            <Circle className="w-2 h-2 fill-cyan-400 text-cyan-400 animate-pulse" />
            <span className="text-slate-300 text-xs">Groq</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800/40">
            <Circle className="w-2 h-2 fill-blue-400 text-blue-400 animate-pulse" />
            <span className="text-slate-300 text-xs">Gemini</span>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {/* Files & Sessions - Always visible */}
        <nav className="space-y-2">
          <p className="text-xs font-bold text-blue-400 px-2 uppercase tracking-widest">📁 Files</p>
          {getNavLink('/syllabus', 'Upload Syllabus', <Upload className="w-4 h-4" />)}
          {getNavLink('/sessions', 'My Sessions', <History className="w-4 h-4" />)}
        </nav>

        {/* AFTER UPLOAD: Show Study Core & AI Lab Features Prominently */}
        {sessionId && studyPlan.length > 0 && (
          <>
            {/* Study Core Features */}
            <div className="pt-3 border-t border-slate-700/30">
              <nav className="space-y-2">
                <p className="text-xs font-bold text-cyan-400 px-2 uppercase tracking-widest">📚 Study Core</p>
                <div className="space-y-1.5">
                  {getNavLink(`/dashboard?sessionId=${sessionId}`, 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
                  {getNavLink(`/study-plan?sessionId=${sessionId}`, 'Study Planner', <Calendar className="w-4 h-4" />)}
                </div>
              </nav>
            </div>

            {/* AI Lab Features - Highlighted */}
            <div className="pt-3 border-t border-slate-700/30">
              <nav className="space-y-2">
                <p className="text-xs font-bold text-emerald-400 px-2 uppercase tracking-widest">⚡ AI Lab</p>
                <div className="space-y-1.5">
                  {getNavLink(`/generate-notes?sessionId=${sessionId}`, '📝 Generate Notes', <FileText className="w-4 h-4" />)}
                  {getNavLink(`/mcq?sessionId=${sessionId}`, '❓ Practice MCQs', <Zap className="w-4 h-4" />)}
                  {getNavLink(`/analysis?sessionId=${sessionId}`, '📊 Weakness Analysis', <BarChart3 className="w-4 h-4" />)}
                </div>
              </nav>
            </div>

            {/* Quick Stats */}
            <div className="pt-3 border-t border-slate-700/30">
              <p className="text-xs font-bold text-purple-400 px-2 uppercase tracking-widest mb-2">📈 Quick Stats</p>
              <div className="bg-slate-800/40 rounded-lg p-2 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Total Topics</span>
                  <span className="text-cyan-300 font-bold">{studyPlan.length}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Total Hours</span>
                  <span className="text-emerald-300 font-bold">
                    {studyPlan.reduce((sum, t) => sum + (t.recommendedTime || 0), 0).toFixed(1)}h
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Priority</span>
                  <span className="text-orange-300 font-bold">
                    {(studyPlan.reduce((sum, t) => sum + (t.priorityScore || 0), 0) / studyPlan.length * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Top Topics */}
            <div className="pt-3 border-t border-slate-700/30">
              <p className="text-xs font-bold text-blue-400 px-2 uppercase tracking-widest mb-2">🎯 Top Topics</p>
              <div className="bg-slate-800/40 rounded-lg p-2 space-y-1">
                {studyPlan.slice(0, 3).map((topic, idx) => (
                  <div key={idx} className="text-xs text-slate-300 flex justify-between items-center">
                    <span className="truncate">{topic.topic?.slice(0, 15)}</span>
                    <span className="text-cyan-300 text-xs">{topic.recommendedTime || 0}h</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* BEFORE UPLOAD: Show message */}
        {!sessionId && (
          <div className="pt-4 space-y-3">
            <nav className="space-y-2">
              <p className="text-xs font-bold text-cyan-400 px-2 uppercase tracking-widest">📚 Study Core</p>
              <div className="px-3 py-2 text-xs text-slate-500 bg-slate-800/30 rounded italic border border-slate-700/50">
                ➜ Upload syllabus first
              </div>
            </nav>

            <nav className="space-y-2">
              <p className="text-xs font-bold text-emerald-400 px-2 uppercase tracking-widest">⚡ AI Lab</p>
              <div className="px-3 py-2 text-xs text-slate-500 bg-slate-800/30 rounded italic border border-slate-700/50">
                ➜ AI features unlock after upload
              </div>
            </nav>
          </div>
        )}
      </div>

      {/* Bottom: Settings & Mode Toggle */}
      <div className="border-t border-slate-700/30 p-3 space-y-3 flex-shrink-0">
        {/* Last-Minute Mode Toggle */}
        {sessionId && (
          <div className={`p-3 rounded-lg border transition-all ${
            lastMinuteMode
              ? 'bg-red-500/10 border-red-500/50'
              : 'bg-slate-800/50 border-slate-700/50'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-bold ${lastMinuteMode ? 'text-red-400' : 'text-slate-300'}`}>
                {lastMinuteMode ? '⚠️ LAST-MIN' : 'Full Mode'}
              </span>
            </div>
            <ToggleSwitch
              enabled={lastMinuteMode}
              onToggle={() => setLastMinuteMode(!lastMinuteMode)}
              label=""
            />
          </div>
        )}

        {/* Settings & Profile */}
        <div className="space-y-1 pt-2 border-t border-slate-700/30">
          <Link
            to="/settings"
            className="flex items-center gap-2 px-3 py-2 rounded text-xs text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </Link>
          
          <Link
            to="/profile"
            className="flex items-center gap-2 px-3 py-2 rounded text-xs text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
