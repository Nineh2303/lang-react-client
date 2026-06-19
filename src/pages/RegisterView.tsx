import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAppStore } from '@/stores/app'
import type { ISchoolItem } from '@/interface/ISchool'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  userName: z.string().min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  phoneNumber: z.string().min(10, 'Số điện thoại không hợp lệ'),
  schoolName: z.string().min(1, 'Vui lòng chọn trường'),
  schoolGrade: z.string().min(1, 'Vui lòng chọn năm học'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  repeatPassword: z.string(),
}).refine(data => data.password === data.repeatPassword, {
  message: 'Mật khẩu không khớp',
  path: ['repeatPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

const grades = [
  { value: '1', label: 'Năm 1' },
  { value: '2', label: 'Năm 2' },
  { value: '3', label: 'Năm 3' },
  { value: '4', label: 'Năm 4' },
]

export default function RegisterView() {
  const appStore = useAppStore()
  const [schoolFilter, setSchoolFilter] = useState('')
  const schools: ISchoolItem[] = appStore.schools

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  useEffect(() => {
    appStore.getSchools()
  }, [])

  const filteredSchools = useMemo(() =>
    schoolFilter
      ? schools.filter(s => s.schoolName?.toLowerCase().includes(schoolFilter.toLowerCase()))
      : schools,
    [schools, schoolFilter]
  )

  const onSubmit = handleSubmit(async (values) => {
    await appStore.register(values)
  })

  const inputClass = "w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
  const errorClass = "text-xs text-red-500 mt-1"

  return (
    <div className="w-full flex justify-center py-10">
      <div className="w-[80%] bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2">
          {/* Banner */}
          <div className="hidden lg:flex items-center justify-center bg-gray-50 dark:bg-slate-800 p-8">
            <img src="/IMG_0931.png" alt="Register Banner" className="max-h-[700px] w-auto object-contain" />
          </div>

          {/* Form */}
          <div className="p-6 sm:p-8 lg:p-12">
            <div className="w-full flex flex-col items-center mb-8 space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-slate-100">Hành trình chinh phục chứng chỉ</h1>
              <p className="text-2xl sm:text-3xl text-blue-500 font-bold">BẮT ĐẦU!</p>
            </div>

            <form onSubmit={onSubmit} className="w-full flex flex-col gap-4">
              {/* Full Name */}
              <div>
                <label className={labelClass}>Họ và tên</label>
                <input {...register('fullName')} placeholder="Nhập họ và tên" className={inputClass} />
                {errors.fullName && <p className={errorClass}>{errors.fullName.message}</p>}
              </div>

              {/* Username */}
              <div>
                <label className={labelClass}>Tên đăng nhập</label>
                <input {...register('userName')} placeholder="Nhập tên đăng nhập" className={inputClass} />
                {errors.userName && <p className={errorClass}>{errors.userName.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label className={labelClass}>Email</label>
                <input {...register('email')} placeholder="Nhập email" type="email" className={inputClass} />
                {errors.email && <p className={errorClass}>{errors.email.message}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className={labelClass}>Số điện thoại</label>
                <input {...register('phoneNumber')} placeholder="Nhập số điện thoại" className={inputClass} />
                {errors.phoneNumber && <p className={errorClass}>{errors.phoneNumber.message}</p>}
              </div>

              {/* School */}
              <div>
                <label className={labelClass}>Bạn đang là sinh viên trường nào</label>
                <div className="border border-gray-300 dark:border-slate-600 rounded-lg overflow-hidden">
                  <input
                    type="text"
                    placeholder="Tìm trường..."
                    value={schoolFilter}
                    onChange={e => setSchoolFilter(e.target.value)}
                    className="w-full px-4 py-2 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none"
                  />
                  <select
                    onChange={e => setValue('schoolName', e.target.value)}
                    className="w-full h-[48px] px-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none"
                    defaultValue=""
                  >
                    <option value="" disabled>Chọn trường của bạn</option>
                    {filteredSchools.map(s => (
                      <option key={s.schoolCode} value={s.schoolName}>{s.schoolName}</option>
                    ))}
                  </select>
                </div>
                {errors.schoolName && <p className={errorClass}>{errors.schoolName.message}</p>}
              </div>

              {/* Grade */}
              <div>
                <label className={labelClass}>Bạn đang là sinh viên năm mấy</label>
                <select
                  onChange={e => setValue('schoolGrade', e.target.value)}
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>Chọn năm học</option>
                  {grades.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
                </select>
                {errors.schoolGrade && <p className={errorClass}>{errors.schoolGrade.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className={labelClass}>Mật khẩu</label>
                <input {...register('password')} type="password" placeholder="Nhập mật khẩu" className={inputClass} />
                {errors.password && <p className={errorClass}>{errors.password.message}</p>}
              </div>

              {/* Repeat Password */}
              <div>
                <label className={labelClass}>Nhập lại mật khẩu</label>
                <input {...register('repeatPassword')} type="password" placeholder="Nhập lại mật khẩu" className={inputClass} />
                {errors.repeatPassword && <p className={errorClass}>{errors.repeatPassword.message}</p>}
              </div>

              <button type="submit" className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold">Đăng ký</button>
            </form>

            <p className="text-center text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-6">
              Nếu bạn đã có tài khoản{' '}
              <Link to="/login" className="text-blue-500 hover:text-blue-600 font-semibold">Đăng nhập ngay</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
