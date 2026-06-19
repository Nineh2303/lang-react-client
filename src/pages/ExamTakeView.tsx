import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useExamStore } from '@/stores/examStore'
import { useAttemptStore } from '@/stores/attemptStore'
import ExamTimer from '@/components/ExamTimer'
import QuestionDisplay from '@/components/QuestionDisplay'
import { cn } from '@/lib/utils'

export default function ExamTakeView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const examStore = useExamStore()
  const attemptStore = useAttemptStore()

  const [submitting, setSubmitting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Anti-cheat: prevent copy, cut, right-click, keyboard shortcuts
  useEffect(() => {
    const preventDefault = (e: Event) => e.preventDefault()
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 'C', 'x', 'X'].includes(e.key)) e.preventDefault()
    }
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isSubmitted) e.preventDefault()
    }

    document.addEventListener('copy', preventDefault)
    document.addEventListener('cut', preventDefault)
    document.addEventListener('dragstart', preventDefault)
    document.addEventListener('contextmenu', preventDefault)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('copy', preventDefault)
      document.removeEventListener('cut', preventDefault)
      document.removeEventListener('dragstart', preventDefault)
      document.removeEventListener('contextmenu', preventDefault)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [isSubmitted])

  useEffect(() => {
    if (!id) return
    ;(async () => {
      await examStore.fetchExam(id)
      await examStore.fetchQuestions(id)

      // loadAttemptFromStorage is sync - read fresh state via getState()
      const { currentAttempt, loadAttemptFromStorage, loadSavedAnswers } = useAttemptStore.getState()
      if (!currentAttempt) {
        loadAttemptFromStorage()
      }
      // Re-read after possible update
      const attempt = useAttemptStore.getState().currentAttempt
      if (!attempt) {
        navigate(`/exams/${id}`, { replace: true })
        return
      }
      loadSavedAnswers()
    })()
  }, [id])

  const questions = attemptStore.currentAttempt?.questions?.length
    ? attemptStore.currentAttempt.questions
    : examStore.currentQuestions

  const answeredCount = questions.filter(q => attemptStore.getAnswer(q.id)).length
  const progress = questions.length ? (answeredCount / questions.length) * 100 : 0

  function scrollToQuestion(i: number) {
    const el = document.getElementById(`question-${i}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function submit() {
    if (submitting) return
    setSubmitting(true)
    try {
      const { attemptId } = await attemptStore.submitAttempt()
      setIsSubmitted(true)
      navigate(`/exams/${id}/result/${attemptId}`)
    } catch {
      setSubmitting(false)
    }
  }

  async function confirmLeave() {
    setShowLeaveConfirm(false)
    await attemptStore.cancelAttempt()
    navigate(`/exams/${id}`, { replace: true })
  }

  return (
    <div className="flex flex-col select-none">
      {/* Exam header sticky */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-700/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-sm">
        <div className="container mx-auto max-w-3xl px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h1 className="font-semibold text-sm truncate text-slate-800 dark:text-slate-100">{examStore.currentExam?.title}</h1>
            <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">{answeredCount}/{questions.length} đã trả lời</span>
          </div>
          {examStore.currentExam?.time_limit_minutes && attemptStore.currentAttempt?.started_at && (
            <ExamTimer
              minutes={examStore.currentExam.time_limit_minutes}
              startedAt={attemptStore.currentAttempt.started_at}
              onTimeUp={submit}
            />
          )}
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </header>

      {/* Question dot navigation */}
      <div className="sticky top-[60px] z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-100 dark:border-slate-800">
        <div className="container mx-auto max-w-3xl px-4 py-3">
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                className={cn(
                  'size-7 rounded-full text-xs font-medium transition-all',
                  attemptStore.getAnswer(q.id)
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                )}
                onClick={() => scrollToQuestion(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Questions */}
      <main className="container mx-auto max-w-3xl px-4 py-6 pb-24">
        <div className="flex flex-col gap-8">
          {questions.map((q, i) => (
            <div
              key={q.id}
              id={`question-${i}`}
              className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900 p-5 shadow-sm transition-all scroll-mt-28"
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                    attemptStore.getAnswer(q.id) ? 'bg-emerald-500 text-white' : 'bg-primary text-white'
                  )}
                >
                  {i + 1}
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{q.points} điểm</p>
                  <p className="font-medium leading-relaxed text-slate-800 dark:text-slate-100">{q.content}</p>
                </div>
              </div>
              <QuestionDisplay
                question={q}
                value={attemptStore.getAnswer(q.id)}
                onChange={(v) => attemptStore.setAnswer(q.id, v)}
              />
            </div>
          ))}
        </div>

        {/* Submit button fixed bottom */}
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 dark:border-slate-700/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur py-3 px-4">
          <div className="container mx-auto max-w-3xl flex items-center justify-between">
            <span className="text-sm text-slate-600 dark:text-slate-400">{answeredCount}/{questions.length} câu đã trả lời</span>
            <button
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2 rounded-lg transition-colors"
              onClick={() => setShowConfirm(true)}
            >
              Nộp bài
            </button>
          </div>
        </div>
      </main>

      {/* Submit confirm modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-xl flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Nộp bài?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Bạn đã trả lời {answeredCount}/{questions.length} câu.{' '}
              {answeredCount < questions.length && <span className="text-amber-600">Còn {questions.length - answeredCount} câu chưa trả lời.</span>}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium transition-colors hover:bg-slate-50 dark:hover:bg-slate-800">Quay lại</button>
              <button disabled={submitting} onClick={submit} className="flex-1 py-2 rounded-lg bg-primary text-white text-sm font-medium transition-colors hover:bg-primary/90 disabled:opacity-50">
                {submitting ? 'Đang nộp…' : 'Xác nhận nộp bài'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave confirm modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900 p-6 shadow-xl flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-rose-600 dark:text-rose-400">Cảnh báo thoát</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Bạn đang trong thời gian làm bài. Nếu thoát lúc này, kết quả sẽ không được ghi nhận và lượt thi này sẽ bị hủy.<br /><br />
              Bạn có chắc chắn muốn thoát không?
            </p>
            <div className="flex gap-3 mt-2">
              <button onClick={() => setShowLeaveConfirm(false)} className="flex-1 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium">Ở lại</button>
              <button onClick={confirmLeave} className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium">Thoát</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
