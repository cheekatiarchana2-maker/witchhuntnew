import { createContext, useState, useContext } from 'react'

const StudyContext = createContext()

export const StudyProvider = ({ children }) => {
  const [lastMinuteMode, setLastMinuteMode] = useState(false)
  const [sessionId, setSessionId] = useState(null)

  return (
    <StudyContext.Provider value={{ lastMinuteMode, setLastMinuteMode, sessionId, setSessionId }}>
      {children}
    </StudyContext.Provider>
  )
}

export const useStudy = () => {
  const context = useContext(StudyContext)
  if (!context) {
    throw new Error('useStudy must be used within StudyProvider')
  }
  return context
}
