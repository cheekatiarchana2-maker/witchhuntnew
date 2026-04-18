import { Link } from 'react-router-dom'
import { BookOpen, FileText, Brain, BarChart3, Lightbulb, Target } from 'lucide-react'

const Home = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-4">
          🚀 ExamEdge AI
        </h1>
        <p className="text-xl text-slate-300 max-w-2xl mx-auto">
          Your AI-powered exam preparation companion. Upload syllabus, generate MCQs, create study plans, and ace your exams!
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        <Link to="/syllabus" className="glass-card group">
          <div className="flex items-center mb-4">
            <FileText className="w-8 h-8 text-primary mr-3" />
            <h3 className="text-xl font-semibold text-white">Syllabus Upload</h3>
          </div>
          <p className="text-slate-300">
            Upload your exam syllabus and let AI analyze topics with priority weights.
          </p>
        </Link>

        <Link to="/mcq" className="glass-card group">
          <div className="flex items-center mb-4">
            <Brain className="w-8 h-8 text-secondary mr-3" />
            <h3 className="text-xl font-semibold text-white">MCQ Practice</h3>
          </div>
          <p className="text-slate-300">
            Generate AI-powered multiple choice questions and track your performance.
          </p>
        </Link>

        <Link to="/plan" className="glass-card group">
          <div className="flex items-center mb-4">
            <Target className="w-8 h-8 text-success mr-3" />
            <h3 className="text-xl font-semibold text-white">Study Plan</h3>
          </div>
          <p className="text-slate-300">
            Get personalized study plans based on your syllabus and weak areas.
          </p>
        </Link>

        <Link to="/notes" className="glass-card group">
          <div className="flex items-center mb-4">
            <BookOpen className="w-8 h-8 text-warning mr-3" />
            <h3 className="text-xl font-semibold text-white">AI Notes</h3>
          </div>
          <p className="text-slate-300">
            Generate revision notes, explanations, and last-minute summaries.
          </p>
        </Link>

        <Link to="/analysis" className="glass-card group">
          <div className="flex items-center mb-4">
            <BarChart3 className="w-8 h-8 text-danger mr-3" />
            <h3 className="text-xl font-semibold text-white">Performance Analysis</h3>
          </div>
          <p className="text-slate-300">
            Analyze your weak areas and track improvement over time.
          </p>
        </Link>

        <div className="glass-card">
          <div className="flex items-center mb-4">
            <Lightbulb className="w-8 h-8 text-primary mr-3" />
            <h3 className="text-xl font-semibold text-white">Free AI APIs</h3>
          </div>
          <p className="text-slate-300">
            Powered by free-tier Google Gemini and Groq APIs. No costs involved!
          </p>
        </div>
      </div>

      <div className="text-center mt-12">
        <div className="glass-card max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold text-white mb-4">Getting Started</h3>
          <ol className="text-left text-slate-300 space-y-2">
            <li>1. Upload your exam syllabus</li>
            <li>2. Take AI-generated MCQ tests</li>
            <li>3. Review your performance analysis</li>
            <li>4. Follow your personalized study plan</li>
            <li>5. Use AI notes for quick revision</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default Home