import { create } from 'zustand'
import { examApi } from '@/apis/examApi'
import type { IExamAttempt, IAttemptResult } from '@/interface/IExam'
import type { ISubmitAttemptRequest } from '@/stores/models/exam/request/IAttemptRequest'

const STORAGE_KEY_PREFIX = 'exam_answers_'
const ATTEMPT_KEY = 'exam_current_attempt'

interface AttemptState {
  currentAttempt: IExamAttempt | null
  answers: Record<string, string>
  error: string | null

  saveToStorage: () => void
  loadSavedAnswers: () => void
  clearSavedAnswers: () => void
  saveAttemptToStorage: () => void
  loadAttemptFromStorage: () => boolean
  setAnswer: (questionId: string, answer: string) => void
  getAnswer: (questionId: string) => string
  resetAnswers: () => void
  startAttempt: (examId: string) => Promise<IExamAttempt>
  submitAttempt: () => Promise<{ attemptId: string }>
  fetchResult: (attemptId: string) => Promise<IAttemptResult>
  cancelAttempt: () => Promise<void>
}

export const useAttemptStore = create<AttemptState>((set, get) => ({
  currentAttempt: null,
  answers: {},
  error: null,

  saveToStorage: () => {
    const { currentAttempt, answers } = get()
    if (!currentAttempt) return
    localStorage.setItem(STORAGE_KEY_PREFIX + currentAttempt.id, JSON.stringify(answers))
  },

  loadSavedAnswers: () => {
    const { currentAttempt } = get()
    if (!currentAttempt) return
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + currentAttempt.id)
    if (saved) {
      try {
        set({ answers: JSON.parse(saved) })
      } catch {
        // corrupt data — ignore
      }
    }
  },

  clearSavedAnswers: () => {
    const { currentAttempt } = get()
    if (currentAttempt) {
      localStorage.removeItem(STORAGE_KEY_PREFIX + currentAttempt.id)
    }
    localStorage.removeItem(ATTEMPT_KEY)
    set({ currentAttempt: null, answers: {} })
  },

  saveAttemptToStorage: () => {
    const { currentAttempt } = get()
    if (currentAttempt) {
      localStorage.setItem(ATTEMPT_KEY, JSON.stringify(currentAttempt))
    }
  },

  loadAttemptFromStorage: (): boolean => {
    const saved = localStorage.getItem(ATTEMPT_KEY)
    if (saved) {
      try {
        set({ currentAttempt: JSON.parse(saved) })
        return true
      } catch {
        return false
      }
    }
    return false
  },

  setAnswer: (questionId: string, answer: string) => {
    set(state => ({ answers: { ...state.answers, [questionId]: answer } }))
    get().saveToStorage()
  },

  getAnswer: (questionId: string): string => {
    return get().answers[questionId] ?? ''
  },

  resetAnswers: () => {
    set({ answers: {} })
  },

  startAttempt: async (examId: string): Promise<IExamAttempt> => {
    set({ error: null })
    try {
      const attempt = await examApi.startAttempt(examId)
      set({ currentAttempt: attempt, answers: {} })
      get().saveAttemptToStorage()
      return attempt
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Không thể bắt đầu bài thi.' })
      throw e
    }
  },

  submitAttempt: async (): Promise<{ attemptId: string }> => {
    const { currentAttempt, answers } = get()
    if (!currentAttempt) throw new Error('Chưa có lần thi nào đang diễn ra.')
    set({ error: null })

    const request: ISubmitAttemptRequest = {
      attempt_id: currentAttempt.id,
      answers: Object.entries(answers).map(([question_id, answer]) => ({
        question_id,
        answer: answer || null,
      })),
    }

    try {
      const result = await examApi.submitAttempt(request)
      get().clearSavedAnswers()
      return { attemptId: result.attempt_id }
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Nộp bài thất bại.' })
      throw e
    }
  },

  fetchResult: async (attemptId: string): Promise<IAttemptResult> => {
    set({ error: null })
    try {
      return await examApi.getAttemptResult(attemptId)
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Không thể tải kết quả.' })
      throw e
    }
  },

  cancelAttempt: async () => {
    const { currentAttempt } = get()
    if (!currentAttempt) return
    try {
      await examApi.cancelAttempt(currentAttempt.id)
    } catch {
      // ignore
    } finally {
      get().clearSavedAnswers()
    }
  },
}))

