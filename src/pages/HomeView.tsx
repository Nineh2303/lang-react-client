import { useAppStore } from '@/stores/app'

export default function HomeView() {
  const isAuthenticated = useAppStore(s => s.isAuthenticated)

  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 w-full">
      <div className="flex flex-col flex-1">
        <div className="flex-1 md:p-8">
          <div className="w-[80%] max-w-full px-2 md:px-4 mx-auto relative z-10">
            {!isAuthenticated && (
              <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm flex flex-col items-center justify-center p-12 text-center mt-8">
                <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2">Đăng nhập để xem Video</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm font-medium">Bạn cần đăng nhập để mở khóa hàng ngàn video bài giảng chất lượng cao từ các chuyên gia.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
