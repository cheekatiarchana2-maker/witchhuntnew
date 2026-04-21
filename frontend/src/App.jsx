import { Routes, Route } from 'react-router-dom'
import Home from './components/Home'
import SyllabusUpload from './components/SyllabusUpload'
import Analysis from './components/Analysis'
import Dashboard from './components/Dashboard'
import MCQTest from './components/MCQTest'
import Notes from './components/Notes'
import StudyPlan from './components/StudyPlan'
import MainLayout from './components/MainLayout'
import { StudyProvider } from './context/StudyContext'
import './index.css'

function App() {
  return (
    <StudyProvider>
      <Routes>
        {/* Home page without sidebar */}
        <Route path="/" element={<Home />} />

        {/* All other pages with sidebar */}
        <Route path="/syllabus" element={<MainLayout><SyllabusUpload /></MainLayout>} />
        <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
        <Route path="/mcq" element={<MainLayout><MCQTest /></MainLayout>} />
        <Route path="/analysis" element={<MainLayout><Analysis /></MainLayout>} />
        <Route path="/generate-notes" element={<MainLayout><Notes /></MainLayout>} />
        <Route path="/study-plan" element={<MainLayout><StudyPlan /></MainLayout>} />
        <Route path="/sessions" element={<MainLayout><div className="p-8"><h1 className="text-white text-3xl">My Sessions</h1></div></MainLayout>} />
        <Route path="/settings" element={<MainLayout><div className="p-8"><h1 className="text-white text-3xl">Settings</h1></div></MainLayout>} />
        <Route path="/profile" element={<MainLayout><div className="p-8"><h1 className="text-white text-3xl">Profile</h1></div></MainLayout>} />
      </Routes>
    </StudyProvider>
  )
}

export default App
