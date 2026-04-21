import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock, Zap } from 'lucide-react'

const badgeStyles = {
  High: 'bg-red-500/15 text-red-300 border border-red-500/20',
  Medium: 'bg-amber-500/15 text-amber-300 border border-amber-500/20',
  Low: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20',
}

const statusMap = {
  'Not Attempted': '⚪ Not Attempted',
  Medium: '⚠️ Medium',
  Weak: '🔴 Weak',
}

const TopicCard = ({ topic, sessionId }) => {
  const navigate = useNavigate()
  const topicId = encodeURIComponent(topic.topic)

  return (
    <div className="glass-card group hover:-translate-y-1 transition-transform duration-300">
      <div className="grid gap-4 lg:grid-cols-[1.8fr_2.2fr_1fr] items-start">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-semibold text-white">{topic.topic}</h3>
            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${badgeStyles[topic.priorityBadge] || badgeStyles.Medium}`}>
              {topic.priorityBadge}
            </span>
          </div>
          <p className="text-slate-400 text-sm">{topic.reason}</p>
        </div>

        <div className="grid gap-3 rounded-3xl border border-slate-700 bg-slate-950/70 p-4">
          <div className="flex items-center justify-between text-slate-300 text-sm">
            <span>Priority</span>
            <span className="font-semibold text-white">{(topic.priorityScore * 100).toFixed(1)}%</span>
          </div>
          <div className="flex items-center justify-between text-slate-300 text-sm">
            <span>Weakness</span>
            <span className="font-semibold text-white">{statusMap[topic.weaknessStatus] || '⚪ Not Attempted'}</span>
          </div>
          <div className="flex items-center justify-between text-slate-300 text-sm">
            <span>Time</span>
            <span className="font-semibold text-white">{topic.recommendedTime?.toFixed?.(1) ?? topic.allocatedTime} hrs</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Zap className="w-4 h-4" />
            <span>Weakness-based focus</span>
          </div>
        </div>

        <div className="space-y-3 text-right">
          <a
            onClick={() => navigate('/mcq', { state: { topic: topic.topic } })}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Start MCQ <ArrowRight className="w-4 h-4" />
          </a>
          <a
            onClick={() => navigate('/notes', { state: { topic: topic.topic } })}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            View Notes
          </a>
          <a
            onClick={() => navigate('/notes', { state: { topics: [topic.topic] } })}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
          >
            Last-Minute Notes
          </a>
        </div>
      </div>
    </div>
  )
}

export default TopicCard
