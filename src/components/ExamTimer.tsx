import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ExamTimerProps {
  minutes: number
  startedAt?: string
  onTimeUp: () => void
}

export default function ExamTimer({ minutes, startedAt, onTimeUp }: ExamTimerProps) {
  const [remaining, setRemaining] = useState(() => calcRemainingStatic(minutes, startedAt))
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // Use ref to avoid stale closure on onTimeUp callback
  const onTimeUpRef = useRef(onTimeUp)
  const firedRef = useRef(false)

  useEffect(() => {
    onTimeUpRef.current = onTimeUp
  }, [onTimeUp])

  function calcRemaining() {
    return calcRemainingStatic(minutes, startedAt)
  }

  useEffect(() => {
    firedRef.current = false
    const rem = calcRemaining()
    setRemaining(rem)

    if (rem <= 0) {
      if (!firedRef.current) {
        firedRef.current = true
        onTimeUpRef.current()
      }
      return
    }

    intervalRef.current = setInterval(() => {
      const r = calcRemainingStatic(minutes, startedAt)
      setRemaining(r)
      if (r <= 0 && !firedRef.current) {
        firedRef.current = true
        if (intervalRef.current) clearInterval(intervalRef.current)
        onTimeUpRef.current()
      }
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [minutes, startedAt])

  const m = Math.floor(remaining / 60)
  const s = remaining % 60
  const formatted = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`

  const isWarning = remaining <= 300 && remaining > 60
  const isDanger = remaining <= 60

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-mono font-semibold transition-colors',
        isDanger ? 'border-red-300 bg-red-50 text-red-600' :
          isWarning ? 'border-amber-300 bg-amber-50 text-amber-700' :
            'border-slate-200 bg-slate-50 text-slate-600'
      )}
    >
      <Clock className="size-3.5" />
      {formatted}
    </div>
  )
}

function calcRemainingStatic(minutes: number, startedAt?: string): number {
  if (startedAt) {
    const start = new Date(startedAt).getTime()
    const limitMs = minutes * 60 * 1000
    const end = start + limitMs
    return Math.max(0, Math.floor((end - Date.now()) / 1000))
  }
  return minutes * 60
}
