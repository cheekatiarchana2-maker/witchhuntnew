const RecommendationBox = ({ recommendation }) => {
  return (
    <div className="glass-card p-6 bg-gradient-to-r from-slate-900/90 via-blue-950/90 to-purple-950/90 border border-blue-500/20 shadow-lg shadow-blue-500/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">AI Suggestion</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">{recommendation.title}</h2>
        </div>
        <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-sm text-slate-300">
          <p>{recommendation.message}</p>
          <ol className="mt-3 space-y-2 text-white list-decimal list-inside">
            {recommendation.topTopics.map((topic, index) => (
              <li key={index}>{topic}</li>
            ))}
          </ol>
        </div>
      </div>
      <p className="mt-4 text-slate-300">Skip low-priority topics for now and focus on the highest impact material first.</p>
    </div>
  )
}

export default RecommendationBox
