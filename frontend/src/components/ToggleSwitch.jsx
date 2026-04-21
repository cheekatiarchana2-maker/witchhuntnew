const ToggleSwitch = ({ enabled, onToggle, label }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-500"
    >
      <span className={`inline-flex h-5 w-10 items-center rounded-full p-1 transition ${enabled ? 'bg-emerald-500/90' : 'bg-slate-700/90'}`}>
        <span className={`h-4 w-4 rounded-full bg-white shadow-md transition ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
      </span>
      <span>{label}</span>
    </button>
  )
}

export default ToggleSwitch
