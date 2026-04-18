import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { Brain, CheckCircle, XCircle, Clock } from 'lucide-react'

const MCQTest = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')

  const [topic, setTopic] = useState('')
  const [mcqs, setMcqs] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  const generateMCQs = async () => {
    if (!topic.trim()) return

    setGenerating(true)
    try {
      const response = await axios.post('http://localhost:5000/api/mcqs/generate', {
        sessionId,
        topicName: topic,
        count: 5
      })

      setMcqs(response.data.mcqs)
      setCurrentQuestion(0)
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
        questionId: mcq.question,
        userAnswer: selectedAnswers[mcq.question] || '',
        correctAnswer: mcq.correctAnswer,
        isCorrect: selectedAnswers[mcq.question] === mcq.correctAnswer,
        topicId: topic
      }))

      await axios.post('http://localhost:5000/api/mcqs/submit-answers', {
        sessionId,
        responses
      })

      setShowResults(true)
    } catch (error) {
      console.error('Error submitting answers:', error)
      alert('Error submitting answers. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const currentMcq = mcqs[currentQuestion]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          🧠 MCQ Practice Test
        </h1>

        {!mcqs.length ? (
          <div className="glass-card">
            <h2 className="text-xl font-semibold text-white mb-4">Generate MCQs</h2>
            <div className="flex gap-4">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter topic name..."
                className="flex-1 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <button
                onClick={generateMCQs}
                disabled={generating || !topic.trim()}
                className="bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
              >
                {generating ? 'Generating...' : '🎯 Generate MCQs'}
              </button>
            </div>
          </div>
        ) : showResults ? (
          <div className="space-y-6">
            <div className="glass-card text-center">
              <h2 className="text-2xl font-bold text-success mb-4">Test Completed!</h2>
              <p className="text-slate-300">
                Your answers have been submitted and analyzed.
              </p>
            </div>

            <div className="glass-card">
              <h3 className="text-xl font-semibold text-white mb-4">Review Answers</h3>
              <div className="space-y-4">
                {mcqs.map((mcq, idx) => (
                  <div key={idx} className="border border-slate-600 rounded-lg p-4">
                    <p className="text-white font-semibold mb-2">{mcq.question}</p>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {mcq.options.map((option, optIdx) => (
                        <div
                          key={optIdx}
                          className={`p-2 rounded ${
                            option === mcq.correctAnswer
                              ? 'bg-success/20 border border-success'
                              : selectedAnswers[mcq.question] === option && option !== mcq.correctAnswer
                              ? 'bg-danger/20 border border-danger'
                              : 'bg-slate-700'
                          }`}
                        >
                          <span className="text-slate-300">{option}</span>
                          {option === mcq.correctAnswer && (
                            <CheckCircle className="w-4 h-4 text-success inline ml-2" />
                          )}
                          {selectedAnswers[mcq.question] === option && option !== mcq.correctAnswer && (
                            <XCircle className="w-4 h-4 text-danger inline ml-2" />
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-slate-400 text-sm">{mcq.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setMcqs([])
                  setTopic('')
                }}
                className="flex-1 bg-primary hover:bg-primary/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                🔄 New Test
              </button>
              <a
                href={`/analysis?sessionId=${sessionId}`}
                className="flex-1 bg-warning hover:bg-warning/80 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-center"
              >
                📊 View Analysis
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass-card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">Question {currentQuestion + 1} of {mcqs.length}</h2>
                <span className="text-slate-400">Topic: {topic}</span>
              </div>

              <div className="mb-6">
                <p className="text-white text-lg mb-4">{currentMcq.question}</p>
                <div className="space-y-3">
                  {currentMcq.options.map((option, idx) => (
                    <label
                      key={idx}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedAnswers[currentMcq.question] === option
                          ? 'bg-primary/20 border border-primary'
                          : 'bg-slate-700 hover:bg-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQuestion}`}
                        value={option}
                        checked={selectedAnswers[currentMcq.question] === option}
                        onChange={() => handleAnswerSelect(currentMcq.question, option)}
                        className="mr-3"
                      />
                      <span className="text-slate-300">{option}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestion === 0}
                  className="bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                >
                  Previous
                </button>

                {currentQuestion < mcqs.length - 1 ? (
                  <button
                    onClick={() => setCurrentQuestion(prev => prev + 1)}
                    className="bg-primary hover:bg-primary/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={submitAnswers}
                    disabled={loading || Object.keys(selectedAnswers).length < mcqs.length}
                    className="bg-success hover:bg-success/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Submitting...' : 'Submit Test'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-center">
              <div className="flex space-x-2">
                {mcqs.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-3 h-3 rounded-full ${
                      idx === currentQuestion
                        ? 'bg-primary'
                        : selectedAnswers[mcqs[idx].question]
                        ? 'bg-success'
                        : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MCQTest