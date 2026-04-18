import { useState } from 'react'
import axios from 'axios'
import { Upload, BookOpen, Clock, Target } from 'lucide-react'

const SyllabusUpload = () => {
  const [syllabus, setSyllabus] = useState('')
  const [availableTime, setAvailableTime] = useState('')
  const [examType, setExamType] = useState('CBSE')
  const [customExamName, setCustomExamName] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [topicPriority, setTopicPriority] = useState(null)

  const examTypes = ['CBSE', 'JEE', 'NEET', 'Other']

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation for "Other" option
    if (examType === 'Other' && !customExamName.trim()) {
      alert('Please enter your exam name')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('http://localhost:5000/api/syllabus/upload', {
        syllabus,
        availableTime: parseInt(availableTime),
        examType: examType === 'Other' ? customExamName : examType,
        userId: 'user_' + Date.now()
      })

      setSessionId(response.data.sessionId)
      setTopicPriority(response.data.topicPriority)
    } catch (error) {
      console.error('Error uploading syllabus:', error)
      alert('Error uploading syllabus. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          📚 Upload Your Syllabus
        </h1>

        {!sessionId ? (
          <form onSubmit={handleSubmit} className="glass-card">
            <div className="mb-6">
              <label className="block text-white text-lg font-semibold mb-2">
                Exam Type
              </label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                {examTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {examType === 'Other' && (
              <div className="mb-6">
                <label className="block text-white text-lg font-semibold mb-2">
                  Enter Your Exam Name
                </label>
                <input
                  type="text"
                  value={customExamName}
                  onChange={(e) => setCustomExamName(e.target.value)}
                  placeholder="e.g., State Board, IIT, KVPY, etc."
                  className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
              </div>
            )}

            <div className="mb-6">
              <label className="block text-white text-lg font-semibold mb-2">
                Syllabus Topics
              </label>
              <textarea
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                placeholder="Enter your syllabus topics, one per line or comma-separated..."
                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-primary focus:border-transparent h-32"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-white text-lg font-semibold mb-2">
                Available Study Time (hours)
              </label>
              <input
                type="number"
                value={availableTime}
                onChange={(e) => setAvailableTime(e.target.value)}
                placeholder="e.g., 50"
                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Analyzing...' : '📤 Upload & Analyze Syllabus'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="glass-card text-center">
              <h2 className="text-2xl font-bold text-success mb-2">✅ Syllabus Uploaded Successfully!</h2>
              <p className="text-slate-300">Session ID: {sessionId}</p>
            </div>

            <div className="glass-card">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                <Target className="w-6 h-6 mr-2 text-primary" />
                Topic Priority Analysis
              </h3>
              <div className="space-y-4">
                {topicPriority?.map((subject, idx) => (
                  <div key={idx} className="border border-slate-600 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-white mb-3">{subject.subject}</h4>
                    <div className="grid gap-2">
                      {subject.topics.slice(0, 5).map((topic, topicIdx) => (
                        <div key={topicIdx} className="flex justify-between items-center bg-slate-700 p-2 rounded">
                          <span className="text-slate-300">{topic.name}</span>
                          <span className="text-primary font-semibold">
                            Priority: {(topic.weightage * 100).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <a
                href={`/mcq?sessionId=${sessionId}`}
                className="flex-1 bg-secondary hover:bg-secondary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                🧠 Start MCQ Practice
              </a>
              <a
                href={`/plan?sessionId=${sessionId}`}
                className="flex-1 bg-success hover:bg-success/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                📋 Generate Study Plan
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SyllabusUpload