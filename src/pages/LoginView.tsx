import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/app'

export default function LoginView() {
  const navigate = useNavigate()
  const appStore = useAppStore()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!userName || !password) {
      useAppStore.setState({ modalMessage: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu', isModal: true })
      return
    }
    await appStore.login({ userName, password })
    if (useAppStore.getState().isAuthenticated) {
      navigate('/')
    }
  }

  return (
    <div className="w-full flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8">
      <div className="w-full max-w-7xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Banner */}
          <div className="hidden lg:flex items-center justify-center bg-gray-50 dark:bg-slate-800 p-8">
            <img
              src="/IMG_0931.png"
              alt="Login Banner"
              className="max-h-[700px] w-auto object-contain"
            />
          </div>

          {/* Form */}
          <div className="p-6 sm:p-8 lg:p-12">
            <div className="flex flex-col items-center">
              <div className="w-full flex flex-col items-center mb-8 space-y-2">
                <p className="text-xl sm:text-3xl text-blue-500 font-bold uppercase">Cày thôi. Sắp xong rồi!</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4 w-full">
                <input
                  type="text"
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  placeholder="Tên đăng nhập"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mật khẩu"
                  autoComplete="new-password"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-semibold"
                >
                  Đăng nhập
                </button>
              </form>
              <p className="text-center text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-6">
                Nếu bạn chưa có tài khoản{' '}
                <Link to="/register" className="text-blue-500 hover:text-blue-600 font-semibold">Đăng ký ngay</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
