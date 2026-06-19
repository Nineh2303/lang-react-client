import { useEffect, useState } from 'react'
import TopHeader from '@/components/TopHeader'
import LeftSidebar from '@/components/LeftSidebar'
import GlobalLoading from '@/components/common/GlobalLoading'
import GlobalModal from '@/components/common/GlobalModal'
import { useAppStore } from '@/stores/app'
import { Outlet } from 'react-router-dom'

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const isAuthenticated = useAppStore(s => s.isAuthenticated)
  const getCurrentUser = useAppStore(s => s.getCurrentUser)

  // Restore session on every mount (page refresh / deep link)
  useEffect(() => {
    const token = localStorage.getItem('langspace_token')
    if (token) {
      getCurrentUser()
    }
  }, [])

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#F8FAFC] dark:bg-slate-950">
      <TopHeader onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} />
      <div className="flex flex-1 overflow-hidden relative">
        {isAuthenticated && <LeftSidebar isOpen={isSidebarOpen} />}
        <main className="flex-1 overflow-y-auto bg-[#F8FAFC] dark:bg-slate-950 [&::-webkit-scrollbar]:w-[5px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full">
          <Outlet />
        </main>
      </div>
      <GlobalLoading />
      <GlobalModal />
    </div>
  )
}
