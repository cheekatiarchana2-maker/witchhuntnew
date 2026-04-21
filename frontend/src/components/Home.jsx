import { useNavigate } from 'react-router-dom'
import { BookOpen, Zap, Brain, BarChart3, Lightbulb, Target } from 'lucide-react'

const Home = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 animate-fadeIn">
      <div className="container mx-auto px-4 py-8">
        {/* Header - All visible at once */}
        <div className="text-center mb-12 animate-slideUp">
          <h1 className="text-6xl font-bold text-white mb-4 animate-scaleIn">
            ⚡ EXAMLASTAI
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-2">
            Your AI-powered exam preparation companion
          </p>
          <p className="text-lg text-cyan-400 font-semibold">Upload. Study. Ace. Repeat.</p>
        </div>

        {/* CTA Button - Immediately visible */}
        <div className="grid md:grid-cols-1 gap-6 max-w-4xl mx-auto mb-12 animate-slideUp" style={{ animationDelay: '0ms' }}>
          <button
            onClick={() => navigate('/syllabus')}
            className="glass-card group p-8 border-2 border-cyan-500/30 hover:border-cyan-500/60 transition-all cursor-pointer animate-scaleIn"
          >
            <div className="flex items-center mb-4">
              <Zap className="w-10 h-10 text-cyan-400 mr-4" />
              <h3 className="text-2xl font-semibold text-white">Start Your AI Study Session</h3>
            </div>
            <p className="text-slate-300 text-lg">
              Upload your syllabus and get a complete AI-powered study workspace with MCQ practice, notes, analysis, and personalized plans - all in one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="bg-cyan-500/20 text-cyan-300 px-4 py-2 rounded-full text-sm font-medium">AI Strategy</span>
              <span className="bg-blue-500/20 text-blue-300 px-4 py-2 rounded-full text-sm font-medium">MCQ Practice</span>
              <span className="bg-green-500/20 text-green-300 px-4 py-2 rounded-full text-sm font-medium">Study Plans</span>
              <span className="bg-purple-500/20 text-purple-300 px-4 py-2 rounded-full text-sm font-medium">Smart Notes</span>
            </div>
            <div className="mt-6 inline-block bg-gradient-to-r from-cyan-500 to-blue-500 px-8 py-3 rounded-full text-white font-bold group-hover:shadow-lg group-hover:shadow-cyan-500/50 transition-all">
              Upload Syllabus →
            </div>
          </button>
        </div>

        {/* How It Works - All sections visible together */}
        <div className="text-center mb-12 animate-slideUp" style={{ animationDelay: '0ms' }}>
          <div className="glass-card max-w-3xl mx-auto p-8 border border-slate-700/50 animate-scaleIn">
            <h2 className="text-3xl font-bold text-white mb-8">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-6 text-left">
              {/* All 3 steps visible immediately */}
              <div className="flex flex-col items-center animate-scaleIn" style={{ animationDelay: '0ms' }}>
                <div className="w-12 h-12 bg-cyan-500/20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl">📚</span>
                </div>
                <h3 className="text-white font-bold mb-2">Upload</h3>
                <p className="text-slate-400 text-sm">Share your exam syllabus in any format</p>
              </div>
              <div className="flex flex-col items-center animate-scaleIn" style={{ animationDelay: '0ms' }}>
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="text-white font-bold mb-2">AI Analyzes</h3>
                <p className="text-slate-400 text-sm">AI prioritizes topics and creates study plans</p>
              </div>
              <div className="flex flex-col items-center animate-scaleIn" style={{ animationDelay: '0ms' }}>
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="text-white font-bold mb-2">Master</h3>
                <p className="text-slate-400 text-sm">Practice MCQs and track your progress</p>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid - All visible at once, no pagination */}
        <div className="max-w-4xl mx-auto animate-slideUp" style={{ animationDelay: '0ms' }}>
          <div className="glass-card p-8 border border-slate-700/50 animate-scaleIn">
            <h3 className="text-2xl font-bold text-white mb-6">What You Get</h3>
            {/* All 6 features visible together in 2-column grid */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 animate-fadeIn" style={{ animationDelay: '0ms' }}>
                <BookOpen className="w-6 h-6 text-cyan-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Smart Study Plans</p>
                  <p className="text-sm text-slate-400">Personalized roadmap based on exam requirements</p>
                </div>
              </div>
              <div className="flex items-start gap-3 animate-fadeIn" style={{ animationDelay: '0ms' }}>
                <Brain className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">AI-Generated MCQs</p>
                  <p className="text-sm text-slate-400">Unlimited practice questions for any topic</p>
                </div>
              </div>
              <div className="flex items-start gap-3 animate-fadeIn" style={{ animationDelay: '0ms' }}>
                <BarChart3 className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Performance Analytics</p>
                  <p className="text-sm text-slate-400">Track weakness and improve systematically</p>
                </div>
              </div>
              <div className="flex items-start gap-3 animate-fadeIn" style={{ animationDelay: '0ms' }}>
                <Lightbulb className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">AI-Powered Notes</p>
                  <p className="text-sm text-slate-400">Get instant explanations for any concept</p>
                </div>
              </div>
              <div className="flex items-start gap-3 animate-fadeIn" style={{ animationDelay: '0ms' }}>
                <Target className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Last-Minute Mode</p>
                  <p className="text-sm text-slate-400">Quick revision focus for the final push</p>
                </div>
              </div>
              <div className="flex items-start gap-3 animate-fadeIn" style={{ animationDelay: '0ms' }}>
                <Zap className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-white">Instant Everything</p>
                  <p className="text-sm text-slate-400">Powered by free Groq & Google Gemini APIs</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA - Visible at once */}
        <div className="text-center mt-12 mb-8 animate-slideUp" style={{ animationDelay: '0ms' }}>
          <p className="text-slate-400 text-sm">Ready to transform your exam prep?</p>
          <button
            onClick={() => navigate('/syllabus')}
            className="mt-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-4 px-12 rounded-full text-lg transition-all shadow-lg shadow-cyan-500/50 animate-scaleIn"
          >
            Get Started Now →
          </button>
        </div>
      </div>
    </div>
  )
}

export default Home