import { useState, useMemo } from 'react'
import axios from 'axios'
import { Upload, BookOpen, Clock, Target, Brain, CheckCircle, XCircle, Zap, Mic, FileText, Lightbulb } from 'lucide-react'

const SyllabusUpload = () => {
  const [syllabus, setSyllabus] = useState('')
  const [availableTime, setAvailableTime] = useState('')
  const [examType, setExamType] = useState('CBSE')
  const [customExamName, setCustomExamName] = useState('')
  const [loading, setLoading] = useState(false)
  const [, setUploadPhase] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [topicPriority, setTopicPriority] = useState(null)
  const [uploaded, setUploaded] = useState(false)
  const [studyPlan, setStudyPlan] = useState([])
  const [selectedTopic, setSelectedTopic] = useState('')
  const [showNotes, setShowNotes] = useState(false)
  const [showMCQ, setShowMCQ] = useState(false)
  const [notes, setNotes] = useState('')
  const [explanation, setExplanation] = useState('')
  const [notesFileName, setNotesFileName] = useState('')
  const [notesFileContent, setNotesFileContent] = useState('')
  const [notesSource, setNotesSource] = useState('generated')
  const [mcqs, setMcqs] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [performanceData, setPerformanceData] = useState([])
  const [conceptData, setConceptData] = useState([])
  const [generating, setGenerating] = useState(false)

  const conceptKeywords = [
    { name: 'Loops', patterns: ['for ', 'while', 'do while', 'iteration', 'loop(', 'loop', 'repeat'] },
    { name: 'Arrays', patterns: ['array', 'matrix', 'vector', 'index', 'element', 'dimensions', 'arr[', '2d array'] },
    { name: 'Recursion', patterns: ['recurs', 'base case', 'recursive', 'stack', 'call stack', 'factorial', 'fib', 'Fibonacci'] },
    { name: 'OOP Basics', patterns: ['class', 'object', 'inheritance', 'polymorphism', 'encapsulation', 'constructor', 'public class', 'extends', 'implements'] },
    { name: 'Exception Handling', patterns: ['try', 'catch', 'finally', 'throw', 'exception', 'error handling', 'stack trace'] },
    { name: 'Functions', patterns: ['function', 'method', 'procedure', 'lambda', 'callback', 'return', 'def ', 'func '] },
    { name: 'Data Structures', patterns: ['stack', 'queue', 'linked list', 'tree', 'graph', 'hashmap', 'set', 'heap', 'map'] },
    { name: 'Algorithms', patterns: ['sort', 'search', 'binary search', 'merge sort', 'quick sort', 'dp', 'dynamic programming', 'greedy', 'divide and conquer'] },
    { name: 'Strings', patterns: ['string', 'substring', 'palindrome', 'concat', 'split', 'replace', 'charAt', 'substring'] },
    { name: 'Input/Output', patterns: ['input', 'output', 'cin', 'cout', 'scanner', 'printf', 'scanf', 'read', 'write', 'console.log'] },
  ]

  const getExamFrequencyScore = (concept) => {
    const map = {
      'Recursion': 0.95,
      'Arrays': 0.9,
      'OOP Basics': 0.85,
      'Data Structures': 0.88,
      'Algorithms': 0.9,
      'Loops': 0.8,
      'Exception Handling': 0.7,
      'Functions': 0.75,
      'Strings': 0.72,
      'Input/Output': 0.6,
    }
    return map[concept] ?? 0.55
  }

  const getTopicPerformance = (conceptName) => {
    const attempts = performanceData.filter(item => item.topic === conceptName)
    if (!attempts.length) return { attempts: 0, accuracy: 0 }
    const correct = attempts.filter(item => item.correct).length
    return { attempts: attempts.length, accuracy: correct / attempts.length }
  }

  const getTopicDifficulty = (conceptName) => {
    const { accuracy } = getTopicPerformance(conceptName)
    if (accuracy >= 0.85) return 'Easy'
    if (accuracy >= 0.6) return 'Medium'
    return 'Hard'
  }

  const formatWeakness = (conceptName) => {
    const { attempts, accuracy } = getTopicPerformance(conceptName)
    if (!attempts) return 'No attempts yet'
    if (accuracy < 0.6) return `Low accuracy in ${conceptName} MCQs (${Math.round(accuracy * 100)}%)`
    if (accuracy < 0.85) return `Average accuracy in ${conceptName} MCQs (${Math.round(accuracy * 100)}%)`
    return `Strong accuracy in ${conceptName} MCQs (${Math.round(accuracy * 100)}%)`
  }

  const generateSmartNotesForConcept = (conceptName) => {
    const notesMap = {
      'Loops': `Loops allow repeated execution of a block until a condition changes.
Example: for (let i = 0; i < n; i++) { ... }
Tip: avoid off-by-one errors and use while loops when the number of iterations is unknown.`,
      'Arrays': `Arrays hold ordered values in contiguous memory.
Example: const arr = [1, 2, 3];
Watch: zero-based indexing, bounds, and multi-dimensional access like arr[i][j].`,
      'Recursion': `Recursion solves a problem by calling the same function on smaller inputs.
Example: function factorial(n) { return n <= 1 ? 1 : n * factorial(n - 1); }
Key: always define a base case and ensure progress toward termination.`,
      'OOP Basics': `OOP organizes code into classes and objects.
Example: class Animal { constructor(name) { this.name = name } }
Remember: encapsulation, inheritance, polymorphism, and using methods to model behavior.`,
      'Exception Handling': `Use try/catch to manage runtime failures and keep programs stable.
Example: try { riskyOperation() } catch (e) { console.error(e) } finally { cleanup() }
Exam tip: distinguish checked vs unchecked exceptions and always clean up resources.`,
      'Functions': `Functions encapsulate reusable logic with inputs and outputs.
Example: function add(a, b) { return a + b }
Tip: keep functions single-purpose and avoid side effects for easier debugging.`,
      'Data Structures': `Choose the right structure for the problem.
Example: stack for LIFO, queue for FIFO, hash map for fast lookup, tree for hierarchical data.
Remember complexity: insertion, deletion, search.`,
      'Algorithms': `Algorithms solve problems efficiently.
Example: binary search is O(log n), merge sort is O(n log n).
Focus on when to use greedy, divide-and-conquer, and dynamic programming.`,
      'Strings': `Strings represent text and support parsing, matching, and transformation.
Example: const s = 'exam'; s.split('a') => ['ex', 'm']
Key: practice substring, replace, and pattern matching operations.`,
      'Input/Output': `Input/output handles data exchange with users or test files.
Example: console.log('output') or Scanner in Java.
Tip: always validate input and format output exactly as expected.`,
    }
    return notesMap[conceptName] ?? 'Review the core ideas and practice applied examples.'
  }

  const generateLastMinuteBulletsForConcept = (conceptName) => {
    const bulletMap = {
      'Loops': ['Loop until the condition fails.', 'Watch start and end indexes.', 'Use for loops for fixed iterations.', 'Avoid infinite loops.'],
      'Arrays': ['Indexing starts at 0.', 'Check bounds before access.', 'Use arrays for fixed-size collections.', 'Prefer nested loops for matrices.'],
      'Recursion': ['Always define base case first.', 'Ensure recursive step reduces problem size.', 'Trace one call stack manually.', 'Avoid deep recursion without tail-call optimization.'],
      'OOP Basics': ['Classes encapsulate state and behavior.', 'Use inheritance for shared behavior.', 'Keep methods single-purpose.', 'Use constructors to initialize objects.'],
      'Exception Handling': ['Wrap risky code in try/catch.', 'Always handle or rethrow exceptions.', 'Use finally for cleanup.', 'Know the difference between throw and throws.'],
      'Functions': ['Functions should have clear inputs/outputs.', 'Avoid side effects when possible.', 'Reuse code through parameters.', 'Return early for invalid input.'],
      'Data Structures': ['Use stacks for reverse order, queues for FIFO.', 'Choose hash maps for fast lookup.', 'Trees model hierarchy.', 'Graph edges represent relationships.'],
      'Algorithms': ['Binary search needs sorted data.', 'Sort before searching.', 'Use greedy when local choices are optimal.', 'DP stores overlapping subproblem results.'],
      'Strings': ['Use split/substring for parsing.', 'Remember string immutability in many languages.', 'Use built-in functions for search and replace.', 'Check edge cases with empty strings.'],
      'Input/Output': ['Validate all input values.', 'Format output exactly as required.', 'Read input once and store if needed.', 'Use buffered I/O for large data.'],
      'General Concepts': ['Review the syllabus headings and core themes.', 'Use past paper patterns to identify repeated topics.', 'Keep definitions short and exact.', 'Practice one example for each concept.'],
    }
    return bulletMap[conceptName] ?? ['Review the core idea quickly.', 'Focus on exam-critical patterns.', 'Use short examples to confirm understanding.']
  }

  const getOptionLabel = (index) => ['A', 'B', 'C', 'D'][index] || String.fromCharCode(65 + index)

  const formatMCQOptions = (options = []) => {
    const distinctOptions = [...new Set(options)]
    const padded = [...distinctOptions]
    while (padded.length < 4) padded.push('Review the concept')
    return padded.slice(0, 4).map((option, index) => ({
      label: getOptionLabel(index),
      text: option,
    }))
  }

  const parseSyllabusToConcepts = (rawText, totalTime) => {
    const lines = rawText
      .split(/\r?\n|•|[-–—]|\t/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => line.replace(/\s+/g, ' '))

    const uniqueTopics = [...new Set(lines)].map((line, idx) => ({
      id: `topic-${idx}`,
      title: line,
    }))

    const concepts = uniqueTopics.map((topic) => {
      const normalized = topic.title.toLowerCase()
      const matched = conceptKeywords.find(item =>
        item.patterns.some(pattern => normalized.includes(pattern))
      )
      const category = matched?.name || 'General Concepts'
      const examScore = getExamFrequencyScore(matched?.name || category)
      const { attempts, accuracy } = getTopicPerformance(topic.title)
      const priorityScore = Math.min(1, Math.max(0.25, 0.35 + examScore * 0.45 + (1 - accuracy) * 0.2))
      const impact = priorityScore > 0.8 ? 'High' : priorityScore > 0.6 ? 'Medium' : 'Low'
      const timeEstimate = Math.max(1, ((priorityScore * totalTime) / Math.max(1, uniqueTopics.length)).toFixed(1))

      return {
        topic: topic.title,
        category,
        snippets: [topic.title],
        priorityScore,
        impact,
        recommendedTime: timeEstimate,
        weaknessStatus: formatWeakness(topic.title),
        reason: `Derived from uploaded syllabus content and topic importance`,
        priorityBadge: impact,
        status: attempts ? 'Attempted' : 'Not Attempted',
        attempts,
        accuracy,
        difficulty: getTopicDifficulty(topic.title),
        smartNotes: generateSmartNotesForConcept(matched?.name || category),
        lastMinuteBullets: generateLastMinuteBulletsForConcept(matched?.name || category),
      }
    })

    return concepts.sort((a, b) => b.priorityScore - a.priorityScore)
  }


  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (examType === 'Other' && !customExamName.trim()) {
      alert('Please enter your exam name')
      return
    }

    setLoading(true)
    setUploadPhase('idle')
    setConceptData([])
    setStudyPlan([])
    setTopicPriority(null)
    setSelectedTopic('')
    setShowMCQ(false)
    setShowNotes(false)
    setNotes('')
    setExplanation('')
    setMcqs([])
    setSelectedAnswers({})
    setPerformanceData([])

    try {
      const response = await axios.post('http://localhost:5000/api/syllabus/upload', {
        syllabus,
        availableTime: parseInt(availableTime),
        examType: examType === 'Other' ? customExamName : examType,
        userId: 'user_' + Date.now()
      })

      setSessionId(response.data.sessionId)
      setTopicPriority(response.data.topicPriority)
      setUploadPhase('success')
      setUploaded(true)
      setConceptData(parseSyllabusToConcepts(syllabus, Number(availableTime) || 5))

      setTimeout(() => {
        setUploadPhase('analyzing')
      }, 1200)

      setTimeout(async () => {
        try {
          const planResponse = await axios.get(`http://localhost:5000/api/plan/${response.data.sessionId}`)
          setStudyPlan(planResponse.data || [])
        } catch {
          console.info('No existing plan found yet.')
        }
      }, 2400)
    } catch (error) {
      console.error('Error uploading syllabus:', error)
      alert('Error uploading syllabus. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const generateMCQs = async () => {
    if (!selectedTopic) return

    setGenerating(true)
    try {
      const response = await axios.post('http://localhost:5000/api/mcqs/generate', {
        sessionId,
        topicName: selectedTopic,
        count: 5
      })

      const preparedMcqs = response.data.mcqs.map((mcq, index) => ({
      ...mcq,
      id: `${selectedTopic}-${index}`,
    }))

      setMcqs(preparedMcqs)
      setCurrentQuestion(0)
      setSelectedAnswers({})
      setShowMCQ(true)
    } catch (error) {
      console.error('Error generating MCQs:', error)
      alert('Error generating MCQs. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleNotesFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = ['text/plain', 'text/markdown']
    const allowedExt = /\.(txt|md)$/i
    if (!allowedTypes.includes(file.type) && !allowedExt.test(file.name)) {
      alert('Please upload a .txt or .md notes file.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setNotesFileContent(reader.result || '')
      setNotesFileName(file.name)
    }
    reader.onerror = () => {
      alert('Unable to read the selected file. Please try a plain text or markdown file.')
    }
    reader.readAsText(file)
  }

  const analyzeNotesFile = async () => {
    if (!selectedTopic) {
      alert('Select a topic before analyzing notes.')
      return
    }
    if (!notesFileContent) {
      alert('Please upload your notes file first.')
      return
    }

    setGenerating(true)
    try {
      const response = await axios.post('http://localhost:5000/api/notes/summary', {
        topic: selectedTopic,
        notesText: notesFileContent,
      })

      setNotes(response.data.summary || response.data.notes || '')
      setNotesSource(response.data.source || 'uploaded-notes')
      setExplanation('')
      setShowNotes(true)
    } catch (error) {
      console.error('Error summarizing notes file:', error)
      alert('Error analyzing notes file. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const getRevisionNotes = async () => {
    if (!selectedTopic) return

    setGenerating(true)
    try {
      const response = await axios.get('http://localhost:5000/api/notes/revision', {
        params: { topic: selectedTopic }
      })

      setNotes(response.data.notes)
      setNotesSource('generated')
      setExplanation('')
      setShowNotes(true)
    } catch (error) {
      console.error('Error getting notes:', error)
      alert('Error generating notes. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const getExplanation = async () => {
    if (!selectedTopic) return

    setGenerating(true)
    try {
      const response = await axios.get('http://localhost:5000/api/notes/explanation', {
        params: { topic: selectedTopic, difficulty: 'simple' }
      })

      setExplanation(response.data.explanation)
      setShowNotes(true)
    } catch (error) {
      console.error('Error getting explanation:', error)
      alert('Error generating explanation. Please try again.')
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
        topicId: selectedTopic
      }))

      await axios.post('http://localhost:5000/api/mcqs/submit-answers', {
        sessionId,
        responses
      })

      // Update performance data
      const newPerformance = responses.map(r => ({
        topic: selectedTopic,
        question: r.questionId,
        correct: r.isCorrect,
        weakness: r.isCorrect ? 0 : 1
      }))
      setPerformanceData(prev => [...prev, ...newPerformance])

      setShowMCQ(false)
      setMcqs([])
      setSelectedAnswers({})
    } catch (error) {
      console.error('Error submitting answers:', error.response?.data || error.message || error)
      const message = error.response?.data?.error || error.message || 'Please try again.'
      alert(`Error submitting answers: ${message}`)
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

  const topicList = useMemo(() => {
    if (studyPlan.length > 0) {
      return studyPlan
    }
    if (topicPriority) {
      return topicPriority.flatMap(group => 
        group.topics.map(topic => ({
          topic: topic.name,
          priorityScore: topic.weightage,
          weaknessScore: 0,
          weaknessStatus: 'Not Attempted',
          recommendedTime: (Math.random() * 2 + 1).toFixed(1),
          reason: 'High impact topic for the final exam',
          priorityBadge: topic.weightage > 0.8 ? 'High' : topic.weightage > 0.6 ? 'Medium' : 'Low',
          status: 'Not Attempted',
          accuracy: 0,
        }))
      )
    }
    return []
  }, [studyPlan, topicPriority])

  const displayTopics = conceptData.length > 0 ? conceptData : topicList
  const selectedTopicData = displayTopics.find((item) => item.topic === selectedTopic) || {}
  const totalTime = Number(availableTime) || 5
  const allocatedHours = displayTopics.reduce((sum, topic) => sum + (parseFloat(topic.recommendedTime) || 0), 0)
  const totalTimeLeft = Math.max(0, totalTime - allocatedHours)

  const topTopics = displayTopics.slice(0, 3).map(t => t.topic)

  const recommendations = {
    title: `You have ${totalTimeLeft.toFixed(1)} hours left.`,
    message: `Focus on top ${Math.min(3, topTopics.length)} topics:`,
    topTopics,
  }

  const currentMcq = mcqs[currentQuestion] || {}
  const currentOptions = formatMCQOptions(currentMcq.options)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          📚 AI Study Workspace
        </h1>

        {!uploaded ? (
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
                {['CBSE', 'JEE', 'NEET', 'Other'].map(type => (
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
          <div className="space-y-8">
            {/* AI STATUS + SUGGESTION */}
            <div className="glass-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <Brain className="w-6 h-6 mr-2 text-primary" />
                  AI Study Strategy
                </h2>
                <div className="text-right">
                  <p className="text-slate-300 text-sm">Total Time: {totalTime} hrs</p>
                  <p className="text-slate-300 text-sm">Time Left: {totalTimeLeft.toFixed(1)} hrs</p>
                </div>
              </div>
              <div className="bg-slate-700/50 p-4 rounded-lg">
                <p className="text-white font-semibold mb-2">{recommendations.title}</p>
                <p className="text-slate-300 mb-3">{recommendations.message}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {recommendations.topTopics.map((topic, idx) => (
                    <span key={idx} className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm">
                      {topic}
                    </span>
                  ))}
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  {displayTopics.slice(0, 3).map((topic, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-600 bg-slate-900/70 p-4">
                      <p className="text-slate-400 text-sm mb-2">{topic.topic}</p>
                      <p className="text-white font-semibold text-lg">{topic.impact} impact</p>
                      <p className="text-slate-300 text-sm">{topic.recommendedTime} hrs</p>
                      <p className="text-slate-300 text-sm mt-2">{topic.weaknessStatus}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* TOPIC STRATEGY */}
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Target className="w-6 h-6 mr-2 text-primary" />
                Topic Strategy
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayTopics.map((topic, idx) => (
                  <div key={idx} className="glass-card group hover:-translate-y-1 transition-transform duration-300">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-white">{topic.topic}</h3>
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          topic.priorityBadge === 'High' ? 'bg-red-500/15 text-red-300 border border-red-500/20' :
                          topic.priorityBadge === 'Medium' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/20' :
                          'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                        }`}>
                          {topic.priorityBadge}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm">{topic.snippets?.slice(0, 2).join(' • ') || topic.reason}</p>
                      <div className="grid gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-300">Priority:</span>
                          <span className="text-white font-semibold">{(topic.priorityScore * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Weakness:</span>
                          <span className="text-white font-semibold">{topic.weaknessStatus}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Time:</span>
                          <span className="text-white font-semibold">{topic.recommendedTime} hrs</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <button
                          onClick={() => {
                            setSelectedTopic(topic.topic)
                            generateMCQs()
                          }}
                          disabled={generating}
                          className="w-full bg-primary hover:bg-primary/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 text-sm"
                        >
                          🧠 Start MCQ
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTopic(topic.topic)
                            getRevisionNotes()
                          }}
                          disabled={generating}
                          className="w-full bg-secondary hover:bg-secondary/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 text-sm"
                        >
                          📝 View Notes
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTopic(topic.topic)
                            getExplanation()
                          }}
                          disabled={generating}
                          className="w-full bg-warning hover:bg-warning/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 text-sm"
                        >
                          💡 Last-Minute Notes
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SMART NOTES */}
            <div className="glass-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <FileText className="w-6 h-6 mr-2 text-primary" />
                  Smart Notes
                </h2>
                <span className="text-slate-400 text-sm">{selectedTopic || 'Select a topic for detail'}</span>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="bg-slate-700/50 p-5 rounded-2xl">
                  <h3 className="text-lg font-semibold text-white mb-3">Concept Breakdown</h3>
                  <p className="text-slate-300 whitespace-pre-wrap leading-7">
                    {selectedTopicData.smartNotes || 'Select a topic from the strategy cards to get a detailed conceptual breakdown with examples.'}
                  </p>
                </div>
                <div className="bg-slate-700/50 p-5 rounded-2xl">
                  <h3 className="text-lg font-semibold text-white mb-3">Related Syllabus Snippets</h3>
                  {selectedTopicData.snippets?.length ? (
                    <ul className="list-disc list-inside space-y-2 text-slate-300 text-sm">
                      {selectedTopicData.snippets.map((snippet, idx) => (
                        <li key={idx}>{snippet}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">Related syllabus items will appear here once you select a topic.</p>
                  )}
                </div>
              </div>
            </div>

            {/* NOTES SECTION */}
            {showNotes && (
              <div className="glass-card">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center">
                      <BookOpen className="w-6 h-6 mr-2 text-primary" />
                      Study Notes for {selectedTopic}
                    </h2>
                    <p className="text-slate-400 text-sm">{notesSource === 'uploaded-notes' ? 'Summary from uploaded notes' : 'Automatically generated revision notes'}</p>
                  </div>
                  <button
                    onClick={() => setShowNotes(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-4 mb-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-start">
                    <div>
                      <p className="text-slate-300 text-sm mb-2">Upload your own notes file so the app can analyze and summarize it. If you don't have a file, click Generate Notes Automatically.</p>
                      <label className="block text-slate-300 text-sm mb-2">Upload notes (.txt, .md):</label>
                      <input
                        type="file"
                        accept=".txt,.md"
                        onChange={handleNotesFileChange}
                        className="w-full text-slate-300 file:border file:border-slate-600 file:bg-slate-900 file:text-slate-100 file:px-3 file:py-2 rounded-lg"
                      />
                      {notesFileName && (
                        <p className="text-slate-400 text-xs mt-2">Selected file: {notesFileName}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <button
                        onClick={analyzeNotesFile}
                        disabled={generating || !notesFileContent}
                        className="w-full bg-primary hover:bg-primary/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 text-sm"
                      >
                        📄 Analyze Uploaded Notes
                      </button>
                      <button
                        onClick={getRevisionNotes}
                        disabled={generating}
                        className="w-full bg-secondary hover:bg-secondary/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 text-sm"
                      >
                        📝 Generate Notes Automatically
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {notes && (
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-white">Revision Notes</h3>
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
                  )}
                  {explanation && (
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-white">Explanation</h3>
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
                  )}
                </div>
              </div>
            )}

            {/* MCQ SECTION */}
            {showMCQ && mcqs.length > 0 && (
              <div className="glass-card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    <Brain className="w-6 h-6 mr-2 text-primary" />
                    MCQ Practice for {selectedTopic}
                  </h2>
                  <button
                    onClick={() => setShowMCQ(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">Question {currentQuestion + 1} of {mcqs.length}</h3>
                    <span className="text-slate-400">Topic: {selectedTopic}</span>
                  </div>

                  <div className="bg-slate-700/50 p-6 rounded-lg">
                    <p className="text-white text-lg mb-4">{currentMcq.question}</p>
                    <div className="space-y-3">
                      {currentOptions.map((option) => (
                        <label
                          key={option.label}
                          className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                            selectedAnswers[currentMcq.id] === option.text
                              ? 'bg-primary/20 border border-primary'
                              : 'bg-slate-700 hover:bg-slate-600'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${currentQuestion}`}
                            value={option.text}
                            checked={selectedAnswers[currentMcq.id] === option.text}
                            onChange={() => handleAnswerSelect(currentMcq.id, option.text)}
                            className="mt-1"
                          />
                          <div>
                            <span className="text-white font-semibold">Option {option.label}:</span>
                            <p className="text-slate-300 mt-1">{option.text}</p>
                          </div>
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

                  <div className="flex justify-center">
                    <div className="flex space-x-2">
                      {mcqs.map((_, idx) => (
                        <div
                          key={idx}
                          className={`w-3 h-3 rounded-full ${
                            idx === currentQuestion
                              ? 'bg-primary'
                              : selectedAnswers[mcqs[idx].id]
                              ? 'bg-success'
                              : 'bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PERFORMANCE ANALYSIS */}
            {performanceData.length > 0 && (
              <div className="glass-card">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                  <CheckCircle className="w-6 h-6 mr-2 text-primary" />
                  Performance Analysis
                </h2>
                <div className="space-y-4">
                  {performanceData.map((item, idx) => (
                    <div key={idx} className="border border-slate-600 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-white font-semibold">{item.topic}</h3>
                        <span className={`px-2 py-1 rounded text-sm ${
                          item.correct ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                        }`}>
                          {item.correct ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm">{item.question}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STUDY PLAN */}
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Clock className="w-6 h-6 mr-2 text-primary" />
                Study Plan
              </h2>
              <div className="space-y-4">
                {displayTopics.map((topic, idx) => (
                  <div key={idx} className="flex justify-between items-center border border-slate-600 rounded-lg p-4">
                    <div>
                      <h3 className="text-white font-semibold">{topic.topic}</h3>
                      <p className="text-slate-400 text-sm">Priority: {topic.priorityBadge} • Time: {topic.recommendedTime} hrs</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-300 text-sm">Status: {topic.status}</p>
                      <p className="text-slate-300 text-sm">Weakness: {topic.weaknessStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* LAST-MINUTE NOTES */}
            <div className="glass-card">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Zap className="w-6 h-6 mr-2 text-primary" />
                Last-Minute Revision Notes
              </h2>
              <div className="space-y-4">
                {displayTopics.slice(0, 3).map((topic, idx) => (
                  <div key={idx} className="border border-slate-600 rounded-lg p-4">
                    <h3 className="text-white font-semibold mb-2">{topic.topic}</h3>
                    <ul className="text-slate-300 text-sm space-y-1 list-disc list-inside">
                      {(topic.lastMinuteBullets || generateLastMinuteBulletsForConcept(topic.topic)).slice(0, 5).map((bullet, bulletIdx) => (
                        <li key={bulletIdx}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SyllabusUpload