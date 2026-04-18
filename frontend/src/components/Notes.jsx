import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { BookOpen, Lightbulb, Mic, FileText } from 'lucide-react'

const Notes = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')

  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [explanation, setExplanation] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('notes')

  const getRevisionNotes = async () => {
    if (!topic.trim()) return

    setLoading(true)
    try {
      const response = await axios.get('http://localhost:5000/api/notes/revision', {
        params: { topic }
      })

      setNotes(response.data.notes)
    } catch (error) {
      console.error('Error getting notes:', error)
      alert('Error generating notes. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getExplanation = async () => {
    if (!topic.trim()) return

    setLoading(true)
    try {
      const response = await axios.get('http://localhost:5000/api/notes/explanation', {
        params: { topic, difficulty: 'simple' }
      })

      setExplanation(response.data.explanation)
    } catch (error) {
      console.error('Error getting explanation:', error)
      alert('Error generating explanation. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      window.speechSynthesis.speak(utterance)
    } else {
      alert('Text-to-speech is not supported in your browser.')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          📝 AI Study Notes
        </h1>

        <div className="glass-card mb-6">
          <div className="flex gap-4 mb-4">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter topic name..."
              className="flex-1 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div className="flex gap-4">
            <button
              onClick={getRevisionNotes}
              disabled={loading || !topic.trim()}
              className="flex-1 bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              {loading ? 'Generating...' : 'Revision Notes'}
            </button>
            <button
              onClick={getExplanation}
              disabled={loading || !topic.trim()}
              className="flex-1 bg-secondary hover:bg-secondary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              <Lightbulb className="w-5 h-5 mr-2" />
              {loading ? 'Generating...' : 'Explanation'}
            </button>
          </div>
        </div>

        <div className="glass-card">
          <div className="flex border-b border-slate-600 mb-6">
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex-1 py-3 px-4 text-center font-semibold transition-colors ${
                activeTab === 'notes'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              📝 Revision Notes
            </button>
            <button
              onClick={() => setActiveTab('explanation')}
              className={`flex-1 py-3 px-4 text-center font-semibold transition-colors ${
                activeTab === 'explanation'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              💡 Explanation
            </button>
          </div>

          <div className="min-h-96">
            {activeTab === 'notes' && (
              <div>
                {notes ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold text-white">Revision Notes for {topic}</h3>
                      <button
                        onClick={() => speakText(notes)}
                        className="bg-success hover:bg-success/80 text-white p-2 rounded-lg transition-colors"
                        title="Listen to notes"
                      >
                        <Mic className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="bg-slate-700 p-4 rounded-lg">
                      <pre className="text-slate-300 whitespace-pre-wrap font-sans">{notes}</pre>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-slate-400">
                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Enter a topic and click "Revision Notes" to generate AI-powered study notes.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'explanation' && (
              <div>
                {explanation ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-semibold text-white">Explanation for {topic}</h3>
                      <button
                        onClick={() => speakText(explanation)}
                        className="bg-success hover:bg-success/80 text-white p-2 rounded-lg transition-colors"
                        title="Listen to explanation"
                      >
                        <Mic className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="bg-slate-700 p-4 rounded-lg">
                      <p className="text-slate-300 leading-relaxed">{explanation}</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-slate-400">
                    <Lightbulb className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Enter a topic and click "Explanation" to get an AI-generated detailed explanation.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {sessionId && (
          <div className="mt-6 text-center">
            <a
              href={`/plan?sessionId=${sessionId}`}
              className="bg-warning hover:bg-warning/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors inline-block"
            >
              📋 Back to Study Plan
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export default Notes