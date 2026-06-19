import { create } from 'zustand'
import { examApi } from '@/apis/examApi'
import type { IExam, IQuestion } from '@/interface/IExam'
import type { ICreateExamRequest, IUpdateExamRequest } from '@/stores/models/exam/request/IExamRequest'
import type { ICreateQuestionRequest, IUpdateQuestionRequest } from '@/stores/models/exam/request/IQuestionRequest'

interface ExamState {
  exams: IExam[]
  currentExam: IExam | null
  currentQuestions: IQuestion[]
  loading: boolean
  error: string | null

  fetchExams: () => Promise<void>
  fetchAllExams: () => Promise<void>
  fetchExam: (id: string) => Promise<void>
  fetchQuestions: (examId: string) => Promise<void>
  createExam: (payload: ICreateExamRequest) => Promise<IExam>
  updateExam: (id: string, payload: Omit<IUpdateExamRequest, 'id'>) => Promise<void>
  deleteExam: (id: string) => Promise<void>
  createQuestion: (examId: string, payload: ICreateQuestionRequest) => Promise<void>
  updateQuestion: (examId: string, questionId: string, payload: IUpdateQuestionRequest) => Promise<void>
  deleteQuestion: (examId: string, questionId: string) => Promise<void>
}

export const useExamStore = create<ExamState>((set, get) => ({
  exams: [],
  currentExam: null,
  currentQuestions: [],
  loading: false,
  error: null,

  fetchExams: async () => {
    set({ loading: true, error: null })
    try {
      const res = await examApi.getExams()
      set({ exams: res.data ?? [] })
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Không thể tải danh sách bài thi.' })
    } finally {
      set({ loading: false })
    }
  },

  fetchAllExams: async () => {
    set({ loading: true, error: null })
    try {
      const res = await examApi.getAllExams()
      set({ exams: res.data ?? [] })
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Không thể tải danh sách bài thi.' })
    } finally {
      set({ loading: false })
    }
  },

  fetchExam: async (id: string) => {
    set({ error: null })
    try {
      const exam = await examApi.getExamById(id)
      set({ currentExam: exam })
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Không thể tải bài thi.' })
    }
  },

  fetchQuestions: async (examId: string) => {
    set({ error: null })
    try {
      const res = await examApi.getExamQuestions(examId)
      set({ currentQuestions: res.data ?? [] })
    } catch (e: any) {
      set({ error: e?.response?.data?.message ?? 'Không thể tải câu hỏi.' })
    }
  },

  createExam: async (payload: ICreateExamRequest): Promise<IExam> => {
    try {
      return await examApi.createExam(payload)
    } catch (e: any) {
      throw new Error(e?.response?.data?.message ?? 'Tạo bài thi thất bại.')
    }
  },

  updateExam: async (id: string, payload: Omit<IUpdateExamRequest, 'id'>) => {
    try {
      const updated = await examApi.updateExam(id, payload)
      const { currentExam, exams } = get()
      if (currentExam?.id === id) set({ currentExam: updated })
      const idx = exams.findIndex(e => e.id === id)
      if (idx !== -1) {
        const newExams = [...exams]
        newExams[idx] = updated
        set({ exams: newExams })
      }
    } catch (e: any) {
      throw new Error(e?.response?.data?.message ?? 'Cập nhật bài thi thất bại.')
    }
  },

  deleteExam: async (id: string) => {
    try {
      await examApi.deleteExam(id)
      set(state => ({ exams: state.exams.filter(e => e.id !== id) }))
    } catch (e: any) {
      throw new Error(e?.response?.data?.message ?? 'Xóa bài thi thất bại.')
    }
  },

  createQuestion: async (examId: string, payload: ICreateQuestionRequest) => {
    try {
      const question = await examApi.createQuestion(examId, payload)
      set(state => ({ currentQuestions: [...state.currentQuestions, question] }))
    } catch (e: any) {
      throw new Error(e?.response?.data?.message ?? 'Thêm câu hỏi thất bại.')
    }
  },

  updateQuestion: async (examId: string, questionId: string, payload: IUpdateQuestionRequest) => {
    try {
      const updated = await examApi.updateQuestion(examId, questionId, payload)
      set(state => {
        const idx = state.currentQuestions.findIndex(q => q.id === questionId)
        if (idx !== -1) {
          const qs = [...state.currentQuestions]
          qs[idx] = updated
          return { currentQuestions: qs }
        }
        return {}
      })
    } catch (e: any) {
      throw new Error(e?.response?.data?.message ?? 'Cập nhật câu hỏi thất bại.')
    }
  },

  deleteQuestion: async (examId: string, questionId: string) => {
    try {
      await examApi.deleteQuestion(examId, questionId)
      set(state => ({ currentQuestions: state.currentQuestions.filter(q => q.id !== questionId) }))
    } catch (e: any) {
      throw new Error(e?.response?.data?.message ?? 'Xóa câu hỏi thất bại.')
    }
  },
}))

