import Sidebar from './Sidebar'

const MainLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Sidebar - Wider to include dashboard features */}
      <div className="w-96 flex-shrink-0 z-40 overflow-hidden">
        <Sidebar />
      </div>
      
      {/* Main Content Area - Minimal */}
      <div className="flex-1 overflow-auto bg-slate-900/50">
        {children}
      </div>
    </div>
  )
}

export default MainLayout
