import { Routes, Route } from 'react-router-dom'
import Home from './components/Home'
import SyllabusUpload from './components/SyllabusUpload'
import MCQTest from './components/MCQTest'
import StudyPlan from './components/StudyPlan'
import Notes from './components/Notes'
import Analysis from './components/Analysis'
import './index.css'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/syllabus" element={<SyllabusUpload />} />
        <Route path="/mcq" element={<MCQTest />} />
        <Route path="/plan" element={<StudyPlan />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/analysis" element={<Analysis />} />
      </Routes>
    </div>
  )
}

export default App
