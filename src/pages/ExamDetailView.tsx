import { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExamStore } from '@/stores/examStore'
import { useAttemptStore } from '@/stores/attemptStore'
import { useAppStore } from '@/stores/app'
import { examApi } from '@/apis/examApi'
import type { ITopResultItem } from '@/stores/models/exam/response/ITopResultResponse'
import {
  ArrowLeft, Clock, BookOpen, Target, AlertCircle, User,
  FileText, Lightbulb, ShieldCheck, RotateCcw, Zap, CheckCircle2, Trophy, Medal
} from 'lucide-react'
import { cn } from '@/lib/utils'

const rankMedals = ['🥇', '🥈', '🥉']

function formatTime(seconds: number | null) {
  if (!seconds) return '—'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function ExamDetailView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const examStore = useExamStore()
  const attemptStore = useAttemptStore()
  const appStore = useAppStore()

  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [topResults, setTopResults] = useState<ITopResultItem[]>([])

  useEffect(() => {
    if (!id) return
    ;(async () => {
      await examStore.fetchExam(id)
      await examStore.fetchQuestions(id)
      try {
        const res = await examApi.getExamTopResults(id)
        setTopResults(res.data ?? [])
      } catch { /* no results yet */ }
    })()
  }, [id])

  const questionStats = useMemo(() => {
    const qs = examStore.currentQuestions
    const poolSize = qs.length || 1
    const displayCount = examStore.currentExam?.display_question_count || qs.length
    const ratio = displayCount / poolSize
    const rawMc = qs.filter(q => q.question_type === 'multiple_choice').length
    const rawTf = qs.filter(q => q.question_type === 'true_false').length
    const rawSa = qs.filter(q => q.question_type === 'short_answer').length
    let mc = Math.round(rawMc * ratio)
    let tf = Math.round(rawTf * ratio)
    let sa = Math.round(rawSa * ratio)
    if (qs.length > 0) {
      const diff = displayCount - (mc + tf + sa)
      if (diff !== 0) {
        if (rawMc >= rawTf && rawMc >= rawSa) mc += diff
        else if (rawTf >= rawMc && rawTf >= rawSa) tf += diff
        else sa += diff
      }
    }
    const totalPoints = Math.round(qs.reduce((sum, q) => sum + q.points, 0) * ratio)
    return { mc, tf, sa, totalPoints, displayCount }
  }, [examStore.currentQuestions, examStore.currentExam])

  const estimatedMinutes = useMemo(() => {
    const qs = examStore.currentQuestions
    const poolSize = qs.length || 1
    const displayCount = examStore.currentExam?.display_question_count || qs.length
    const ratio = displayCount / poolSize
    const seconds = qs.reduce((sum, q) => {
      if (q.question_type === 'multiple_choice') return sum + 30
      if (q.question_type === 'true_false') return sum + 15
      return sum + 60
    }, 0)
    return Math.ceil((seconds * ratio) / 60)
  }, [examStore.currentQuestions, examStore.currentExam])

  const difficulty = useMemo(() => {
    const count = questionStats.displayCount
    if (count >= 30) return { label: 'Khó', color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950/30' }
    if (count >= 15) return { label: 'Trung bình', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/30' }
    return { label: 'Dễ', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/30' }
  }, [questionStats.displayCount])

  async function startExam() {
    if (!id) return
    setError('')
    setStarting(true)
    try {
      await attemptStore.startAttempt(id)
      navigate(`/exams/${id}/take`)
    } catch {
      setError('Không thể bắt đầu bài thi. Vui lòng thử lại.')
      setStarting(false)
    }
  }

  const cardClass = "rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900 shadow-sm"

  if (!examStore.currentExam) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full size-10 border-[3px] border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 w-full">
      <div className="flex-1 md:p-8">
        <div className="w-full max-w-6xl px-4 md:px-6 mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 mb-8 transition-colors"
          >
            <ArrowLeft className="size-5" /> Quay lại danh sách
          </button>

          {/* Hero header */}
          <div className="mb-8">
            <div className="flex items-start gap-4 mb-3">
              <h1 className="text-3xl font-bold tracking-tight flex-1">{examStore.currentExam.title}</h1>
              <span className={cn('mt-1.5 shrink-0 text-sm px-3 py-1 rounded-full font-medium', difficulty.bg, difficulty.color)}>
                {difficulty.label}
              </span>
            </div>
            {examStore.currentExam.description && (
              <p className="text-base text-slate-500 dark:text-slate-400 leading-relaxed">{examStore.currentExam.description}</p>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: <Clock className="size-6 mx-auto text-blue-500" />, val: examStore.currentExam.time_limit_minutes ?? '∞', label: 'phút' },
              { icon: <BookOpen className="size-6 mx-auto text-violet-500" />, val: questionStats.displayCount, label: 'câu hỏi' },
              { icon: <Zap className="size-6 mx-auto text-amber-500" />, val: questionStats.totalPoints, label: 'tổng điểm' },
              { icon: <Target className="size-6 mx-auto text-emerald-500" />, val: examStore.currentExam.passing_score, label: 'điểm đạt' },
            ].map((s, i) => (
              <div key={i} className={cn(cardClass, 'py-5 gap-2 text-center flex flex-col items-center')}>
                {s.icon}
                <p className="text-2xl font-bold">{s.val}</p>
                <p className="text-sm text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>

          {/* 2-col layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left */}
            <div className="flex flex-col gap-6">
              {/* Exam structure */}
              <div className={cardClass}>
                <div className="py-6 px-5">
                  <h2 className="font-semibold text-base mb-4 flex items-center gap-2">
                    <FileText className="size-5 text-slate-400" /> Cấu trúc đề thi
                  </h2>
                  <div className="grid grid-cols-3 gap-3">
                    {questionStats.mc > 0 && (
                      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/20">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xs font-bold text-blue-600">MC</div>
                        <div><p className="text-base font-semibold">{questionStats.mc} câu</p><p className="text-xs text-slate-400">Trắc nghiệm</p></div>
                      </div>
                    )}
                    {questionStats.tf > 0 && (
                      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/20">
                        <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center text-xs font-bold text-violet-600">TF</div>
                        <div><p className="text-base font-semibold">{questionStats.tf} câu</p><p className="text-xs text-slate-400">Đúng / Sai</p></div>
                      </div>
                    )}
                    {questionStats.sa > 0 && (
                      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-xs font-bold text-amber-600">SA</div>
                        <div><p className="text-base font-semibold">{questionStats.sa} câu</p><p className="text-xs text-slate-400">Tự luận</p></div>
                      </div>
                    )}
                  </div>
                  {estimatedMinutes > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <p className="text-sm text-slate-400">⏱️ Ước tính hoàn thành: <strong className="text-slate-700 dark:text-slate-200">~{estimatedMinutes} phút</strong></p>
                    </div>
                  )}
                </div>
              </div>

              {/* Start exam */}
              <div className={cardClass}>
                <div className="flex flex-col gap-4 py-6 px-5">
                  <h2 className="font-semibold text-base flex items-center gap-2"><ShieldCheck className="size-5 text-emerald-400" /> Xác nhận thí sinh</h2>
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="size-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-base text-slate-800 dark:text-slate-100">{appStore.fullName}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{appStore.email}</p>
                    </div>
                    <span className="ml-auto text-xs font-medium px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500">Đã xác thực</span>
                  </div>
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  <button
                    disabled={starting}
                    onClick={startExam}
                    className="w-full py-3 text-lg font-semibold rounded-lg bg-primary hover:bg-primary/90 text-white disabled:opacity-60 transition-colors"
                  >
                    {starting ? 'Đang chuẩn bị…' : '🚀 Bắt đầu làm bài'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right */}
            <div className="flex flex-col gap-6">
              {/* Leaderboard */}
              <div className={cardClass}>
                <div className="py-6 px-5">
                  <h2 className="font-semibold text-base mb-4 flex items-center gap-2"><Trophy className="size-5 text-amber-400" /> Bảng xếp hạng — Top 3</h2>
                  {topResults.length > 0 ? (
                    <div className="space-y-2.5">
                      {topResults.map(item => (
                        <div key={item.rank} className={cn(
                          'flex items-center gap-3 p-3.5 rounded-xl transition-colors',
                          item.rank === 1 ? 'bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800' :
                          item.rank === 2 ? 'bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700' :
                          item.rank === 3 ? 'bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800' :
                          'bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800'
                        )}>
                          <div className="w-10 h-10 flex items-center justify-center shrink-0">
                            {item.rank <= 3 ? <span className="text-2xl">{rankMedals[item.rank - 1]}</span> : <span className="text-sm font-bold text-slate-400">#{item.rank}</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn('text-base font-semibold truncate', item.rank === 1 ? 'text-amber-700 dark:text-amber-300' : 'text-slate-700 dark:text-slate-200')}>{item.full_name}</p>
                            <p className="text-sm text-slate-400">{item.attempt_count} lần thi · {formatTime(item.best_time)}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className={cn('text-xl font-bold', item.passed ? 'text-emerald-600' : 'text-red-500')}>{item.best_score}<span className="text-sm font-normal text-slate-400">/{item.total_points}</span></p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400">
                      <Medal className="size-10 mx-auto mb-3 text-slate-300" />
                      <p className="text-base">Chưa có kết quả. Hãy là người đầu tiên!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div className={cardClass}>
                <div className="py-6 px-5">
                  <h2 className="font-semibold text-base mb-4 flex items-center gap-2"><Lightbulb className="size-5 text-amber-400" /> Lưu ý trước khi thi</h2>
                  <ul className="space-y-3 text-base text-slate-600 dark:text-slate-400">
                    <li className="flex items-start gap-3"><CheckCircle2 className="size-5 shrink-0 text-emerald-400 mt-0.5" /><span>Thi lại nhiều lần — ghi nhận <strong>kết quả cao nhất</strong>.</span></li>
                    <li className="flex items-start gap-3"><CheckCircle2 className="size-5 shrink-0 text-emerald-400 mt-0.5" /><span>Câu trả lời <strong>tự động lưu</strong> — refresh không mất bài.</span></li>
                    {examStore.currentExam.time_limit_minutes ? (
                      <li className="flex items-start gap-3"><AlertCircle className="size-5 shrink-0 text-amber-400 mt-0.5" /><span>Giới hạn <strong>{examStore.currentExam.time_limit_minutes} phút</strong>. Hết giờ tự động nộp.</span></li>
                    ) : (
                      <li className="flex items-start gap-3"><CheckCircle2 className="size-5 shrink-0 text-emerald-400 mt-0.5" /><span>Không giới hạn thời gian.</span></li>
                    )}
                    <li className="flex items-start gap-3"><RotateCcw className="size-5 shrink-0 text-blue-400 mt-0.5" /><span>Quay lại câu trước bất cứ lúc nào.</span></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
