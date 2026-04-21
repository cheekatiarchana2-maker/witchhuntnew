import { useState, useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { Brain, CheckCircle, XCircle, Clock } from 'lucide-react'

const MCQTest = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')
  const location = useLocation()
  const topic = location.state?.topic || ''

  const [mcqs, setMcqs] = useState([])
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (topic) {
      generateMCQs()
    }
  }, [topic])

  const generateMCQs = async () => {
    if (!topic.trim()) return

    setGenerating(true)
    try {
      const response = await axios.post('http://localhost:5000/api/mcqs/generate', {
        sessionId,
        topicName: topic,
        count: 10
      })

      const preparedMcqs = response.data.mcqs.map((mcq, index) => ({
        ...mcq,
        id: `${topic}-${index}`,
      }))

      setMcqs(preparedMcqs)
      setSelectedAnswers({})
      setShowResults(false)
    } catch (error) {
      console.error('Error generating MCQs:', error)
      alert('Error generating MCQs. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleAnswerSelect = (questionId, answer) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }))
  }

  const submitAnswers = async () => {
    setLoading(true)
    try {
      const responses = mcqs.map(mcq => ({
        questionId: mcq.id || mcq.question,
        questionText: mcq.question,
        userAnswer: selectedAnswers[mcq.id || mcq.question] || '',
        correctAnswer: mcq.correctAnswer,
        isCorrect: selectedAnswers[mcq.id || mcq.question] === mcq.correctAnswer,
        topicId: topic
      }))

      await axios.post('http://localhost:5000/api/mcqs/submit-answers', {
        sessionId,
        responses
      })

      setShowResults(true)
    } catch (error) {
      console.error('Error submitting answers:', error.response?.data || error.message || error)
      const message = error.response?.data?.error || error.message || 'Please try again.'
      alert(`Error submitting answers: ${message}`)
    } finally {
      setLoading(false)
    }
  }

  const correctAnswers = mcqs.filter(mcq => selectedAnswers[mcq.id] === mcq.correctAnswer).length
  const accuracy = mcqs.length > 0 ? Math.round((correctAnswers / mcqs.length) * 100) : 0

  return (
    <div className="w-full px-4 pb-8 pt-8 animate-fadeIn">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="glass-card p-6 animate-slideUp">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">🧠 MCQ Practice Test</h1>
              <p className="text-slate-300">Topic: <span className="text-cyan-300 font-semibold">{topic}</span></p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-slate-400">Questions</p>
                <p className="text-2xl font-bold text-cyan-300">{mcqs.length}</p>
              </div>
              {!showResults && mcqs.length > 0 && (
                <div className="text-right">
                  <p className="text-sm text-slate-400">Answered</p>
                  <p className="text-2xl font-bold text-emerald-300">{Object.keys(selectedAnswers).length}</p>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Loading State */}
        {!mcqs.length && generating && (
          <div className="glass-card text-center p-12 animate-scaleIn">
            <div className="flex justify-center mb-6">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Generating MCQs for {topic}</h2>
            <p className="text-slate-400">Please wait while we create practice questions...</p>
          </div>
        )}

        {/* Results State */}
        {showResults && (
          <div className="space-y-6">
            {/* Score Summary */}
            <div className="glass-card p-8 text-center animate-scaleIn">
              <h2 className="text-3xl font-bold text-emerald-400 mb-2">Test Completed! ✓</h2>
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <p className="text-slate-400 text-sm">Correct</p>
                  <p className="text-3xl font-bold text-emerald-300 mt-2">{correctAnswers}/{mcqs.length}</p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <p className="text-slate-400 text-sm">Accuracy</p>
                  <p className="text-3xl font-bold text-cyan-300 mt-2">{accuracy}%</p>
                </div>
                <div className="bg-slate-700/50 rounded-lg p-4">
                  <p className="text-slate-400 text-sm">Status</p>
                  <p className={`text-3xl font-bold mt-2 ${accuracy >= 70 ? 'text-emerald-300' : 'text-orange-300'}`}>
                    {accuracy >= 70 ? 'Good' : 'Improve'}
                  </p>
                </div>
              </div>
            </div>

            {/* All Answers Review - Visible at once */}
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold text-white">Complete Answer Review</h3>
              {mcqs.map((mcq, idx) => {
                const userAnswer = selectedAnswers[mcq.id]
                const isCorrect = userAnswer === mcq.correctAnswer
                return (
                  <div key={idx} className="glass-card p-6 animate-slideUp border-l-4" style={{
                    borderColor: isCorrect ? '#10b981' : '#ef4444',
                    animationDelay: '0ms'
                  }}>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        {isCorrect ? (
                          <CheckCircle className="w-6 h-6 text-emerald-400 mt-1" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-400 mt-1" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-semibold mb-4">Q{idx + 1}: {mcq.question}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                          {mcq.options.map((option, optIdx) => {
                            const isAnswer = option === mcq.correctAnswer
                            const isUserAnswer = option === userAnswer
                            let bgClass = 'bg-slate-700/30'
                            
                            if (isAnswer) bgClass = 'bg-emerald-500/20 border-l-4 border-emerald-400'
                            else if (isUserAnswer && !isAnswer) bgClass = 'bg-red-500/20 border-l-4 border-red-400'
                            
                            return (
                              <div key={optIdx} className={`p-4 rounded-lg ${bgClass}`}>
                                <span className="text-slate-300 font-semibold">Option {String.fromCharCode(65 + optIdx)}:</span>
                                <p className="text-white mt-2">{option}</p>
                                {isAnswer && <span className="text-emerald-300 text-sm mt-2 inline-block">✓ Correct</span>}
                                {isUserAnswer && !isAnswer && <span className="text-red-300 text-sm mt-2 inline-block">✗ Your answer</span>}
                              </div>
                            )
                          })}
                        </div>

                        <div className="bg-slate-800/50 p-4 rounded-lg">
                          <p className="text-slate-300 text-sm font-semibold mb-2">Explanation:</p>
                          <p className="text-slate-300">{mcq.explanation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => {
                  setShowResults(false)
                  setSelectedAnswers({})
                  generateMCQs()
                }}
                className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
              >
                🔄 Start New Test
              </button>
              <a
                href={`/analysis?sessionId=${sessionId}`}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg transition-all text-center"
              >
                📊 View Full Analysis
              </a>
            </div>
          </div>
        )}

        {/* Test In Progress - All Questions Visible at Once */}
        {mcqs.length > 0 && !showResults && (
          <div className="space-y-6">
            {/* Progress Info */}
            <div className="glass-card p-4 animate-slideUp">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-slate-400">Progress: {Object.keys(selectedAnswers).length}/{mcqs.length} answered</span>
                <span className="text-sm font-semibold text-cyan-300">{Math.round((Object.keys(selectedAnswers).length / mcqs.length) * 100)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all"
                  style={{ width: `${(Object.keys(selectedAnswers).length / mcqs.length) * 100}%` }}
                />
              </div>
            </div>

            {/* All Questions in Single View - NO Pagination */}
            <div className="space-y-4">
              {mcqs.map((mcq, idx) => (
                <div 
                  key={idx} 
                  className="glass-card p-6 animate-scaleIn"
                  style={{ animationDelay: '0ms' }}
                >
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-white">Question {idx + 1}</h3>
                      {selectedAnswers[mcq.id] && (
                        <span className="text-emerald-300 text-sm font-semibold">✓ Answered</span>
                      )}
                    </div>
                    <p className="text-white text-lg">{mcq.question}</p>
                  </div>

                  {/* All Options Visible */}
                  <div className="space-y-3">
                    {mcq.options.map((option, optIdx) => (
                      <label
                        key={optIdx}
                        className={`flex items-start gap-3 p-4 rounded-lg cursor-pointer transition-all ${
                          selectedAnswers[mcq.id] === option
                            ? 'bg-cyan-500/30 border-2 border-cyan-400'
                            : 'bg-slate-700/50 hover:bg-slate-700 border-2 border-transparent'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${idx}`}
                          value={option}
                          checked={selectedAnswers[mcq.id] === option}
                          onChange={() => handleAnswerSelect(mcq.id, option)}
                          className="mt-1 w-4 h-4 cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="text-white font-semibold block mb-1">{`Option ${String.fromCharCode(65 + optIdx)}`}</span>
                          <p className="text-slate-300">{option}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Button */}
            <div className="sticky bottom-4 glass-card p-6 animate-slideUp">
              <button
                onClick={submitAnswers}
                disabled={loading || Object.keys(selectedAnswers).length < mcqs.length}
                className={`w-full font-bold py-3 px-6 rounded-lg transition-all text-lg ${
                  Object.keys(selectedAnswers).length === mcqs.length
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white'
                    : 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-50'
                }`}
              >
                {loading ? 'Submitting Test...' : `Submit All Answers (${Object.keys(selectedAnswers).length}/${mcqs.length})`}
              </button>
              <p className="text-center text-sm text-slate-400 mt-3">
                {Object.keys(selectedAnswers).length < mcqs.length 
                  ? `Answer ${mcqs.length - Object.keys(selectedAnswers).length} more questions to submit`
                  : 'Ready to submit! All questions answered.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MCQTest