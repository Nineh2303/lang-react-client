import { useEffect, useState, useMemo } from 'react'
import { useExamStore } from '@/stores/examStore'
import { Link } from 'react-router-dom'
import { Search, Clock, BookOpen, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ExamListView() {
  const { exams, loading, fetchExams } = useExamStore()
  const [search, setSearch] = useState('')

  useEffect(() => { fetchExams() }, [])

  const filtered = useMemo(() => {
    if (!search.trim()) return exams
    const q = search.toLowerCase()
    return exams.filter(e => e.title.toLowerCase().includes(q))
  }, [exams, search])

  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Danh sách bài thi</h1>
      </div>

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Tìm kiếm bài thi..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl border bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(exam => (
            <Link
              key={exam.id}
              to={`/exams/${exam.id}`}
              className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-sm hover:shadow-md transition-all hover:border-primary/40"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <FileText className="size-5 text-primary" />
                </div>
                <h2 className="font-semibold text-slate-800 dark:text-slate-100 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {exam.title}
                </h2>
              </div>
              {exam.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{exam.description}</p>
              )}
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                {exam.time_limit_minutes && (
                  <span className="flex items-center gap-1"><Clock className="size-3" />{exam.time_limit_minutes} phút</span>
                )}
                <span className="flex items-center gap-1"><BookOpen className="size-3" />Bắt đầu thi →</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-16 text-center text-slate-400 dark:text-slate-500">
          <p className="font-medium">Không tìm thấy bài thi.</p>
          <p className="text-sm mt-1">Hãy thử từ khóa khác.</p>
        </div>
      )}
    </div>
  )
}
