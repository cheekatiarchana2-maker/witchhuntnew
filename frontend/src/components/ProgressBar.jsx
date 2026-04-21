const ProgressBar = ({ value = 0 }) => {
  return (
    <div className="w-full rounded-full bg-slate-800/80 p-1">
      <div
        className="h-3 rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export default ProgressBar
