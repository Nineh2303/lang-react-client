import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAttemptStore } from '@/stores/attemptStore'
import { useAppStore } from '@/stores/app'
import type { IAttemptResult } from '@/interface/IExam'
import { CheckCircle, XCircle, ChevronDown, ChevronUp, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'

function typeLabel(t: string) {
  return ({ multiple_choice: 'Trắc nghiệm', true_false: 'Đúng / Sai', short_answer: 'Tự luận' } as Record<string, string>)[t] ?? t
}

export default function ExamResultView() {
  const { id, attemptId } = useParams<{ id: string; attemptId: string }>()
  const navigate = useNavigate()
  const attemptStore = useAttemptStore()
  const appStore = useAppStore()

  const [result, setResult] = useState<IAttemptResult | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!attemptId) return
    attemptStore.fetchResult(attemptId).then(setResult)
  }, [attemptId])

  function toggle(itemId: string) {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(itemId) ? next.delete(itemId) : next.add(itemId)
      return next
    })
  }

  if (!result) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full size-8 border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const score = result.earned_points ?? 0
  const totalPoints = result.total_points ?? 0
  const passed = result.attempt.passed ?? false

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      {/* Score hero */}
      <div className={cn(
        'mb-8 rounded-2xl border p-8 text-center',
        passed ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800' : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900'
      )}>
        <div className={cn('text-6xl font-extrabold mb-2', passed ? 'text-emerald-600' : 'text-red-500')}>
          {score}/{totalPoints}
        </div>
        <p className="text-lg text-slate-500 dark:text-slate-400 mb-1">điểm</p>
        <span className={cn(
          'inline-block mb-3 text-sm px-3 py-1 rounded-full font-semibold',
          passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
        )}>
          {passed ? '🎉 Đạt yêu cầu!' : 'Chưa đạt'}
        </span>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {result.earned_points}/{result.total_points} điểm &nbsp;•&nbsp;
          {result.answers.filter(a => a.is_correct).length} đúng,{' '}
          {result.answers.filter(a => !a.is_correct).length} sai
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Thí sinh: <strong className="text-slate-700 dark:text-slate-200">{appStore.fullName}</strong>
        </p>
      </div>

      {/* Answer review */}
      <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100">Xem lại đáp án</h2>
      <div className="flex flex-col gap-3">
        {result.answers.map((item, i) => (
          <div
            key={item.id}
            className={cn('rounded-xl border overflow-hidden', item.is_correct ? 'border-emerald-200' : 'border-red-200')}
          >
            <button
              type="button"
              onClick={() => toggle(item.id)}
              className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              {item.is_correct
                ? <CheckCircle className="size-5 shrink-0 text-emerald-500 mt-0.5" />
                : <XCircle className="size-5 shrink-0 text-red-500 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500 mb-1">Câu {i + 1} · {typeLabel(item.question.question_type)} · {item.question.points} điểm</p>
                <p className="text-sm font-medium leading-snug text-slate-800 dark:text-slate-100">{item.question.content}</p>
              </div>
              {expanded.has(item.id)
                ? <ChevronUp className="size-4 shrink-0 text-slate-400 mt-0.5" />
                : <ChevronDown className="size-4 shrink-0 text-slate-400 mt-0.5" />}
            </button>

            {expanded.has(item.id) && (
              <div className="border-t border-slate-100 dark:border-slate-700 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 flex flex-col gap-2 text-sm">
                <p>
                  <span className="font-medium text-slate-700 dark:text-slate-300">Câu trả lời của bạn:</span>
                  <span className={cn('ml-1', item.is_correct ? 'text-emerald-600' : 'text-red-500')}>
                    {item.answer || '(Chưa trả lời)'}
                  </span>
                </p>
                {item.question.correct_answer && !item.is_correct && (
                  <p>
                    <span className="font-medium text-slate-700 dark:text-slate-300">Đáp án đúng:</span>
                    <span className="ml-1 text-emerald-600">{item.question.correct_answer}</span>
                  </p>
                )}
                {item.question.explanation && (
                  <p className="text-slate-500 italic">{item.question.explanation}</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-3 justify-center">
        <button
          onClick={() => navigate('/exams')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <BookOpen className="size-4" /> Làm đề khác
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Về trang chủ
        </button>
      </div>
    </div>
  )
}
