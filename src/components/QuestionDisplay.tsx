import { cn } from '@/lib/utils'
import type { IQuestion } from '@/interface/IExam'

interface QuestionDisplayProps {
  question: IQuestion
  value: string
  onChange: (val: string) => void
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QuestionDisplay({ question, value, onChange }: QuestionDisplayProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Multiple choice */}
      {question.question_type === 'multiple_choice' && (
        <div className="flex flex-col gap-2">
          {(question.options ?? []).map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              className={cn(
                'flex items-center gap-3 rounded-lg border p-3.5 text-left transition-all hover:bg-primary/5',
                value === opt.id ? 'border-primary bg-primary/5' : 'border-slate-200 dark:border-slate-700'
              )}
              onClick={() => onChange(opt.id)}
            >
              <div
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold',
                  value === opt.id
                    ? 'border-primary bg-primary text-white'
                    : 'border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400'
                )}
              >
                {LETTERS[idx] ?? idx + 1}
              </div>
              <span className="text-sm text-slate-700 dark:text-slate-200">{opt.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* True / False */}
      {question.question_type === 'true_false' && (
        <div className="flex gap-3">
          {(['true', 'false'] as const).map(v => (
            <button
              key={v}
              type="button"
              className={cn(
                'flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors',
                value === v
                  ? 'bg-primary text-white border-primary'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              )}
              onClick={() => onChange(v)}
            >
              {v === 'true' ? '✓ Đúng' : '✗ Sai'}
            </button>
          ))}
        </div>
      )}

      {/* Short answer */}
      {question.question_type === 'short_answer' && (
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Nhập câu trả lời của bạn..."
          className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      )}
    </div>
  )
}
