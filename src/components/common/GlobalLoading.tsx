import { useAppStore } from '@/stores/app'

export default function GlobalLoading() {
  const isLoading = useAppStore(s => s.isLoading)

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 z-[100] bg-white/30 dark:bg-slate-950/50 backdrop-blur-sm flex items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="relative w-16 h-16 mb-4 animate-bounce">
          <svg viewBox="0 0 100 100" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <path d="M 20 80 A 40 40 0 1 1 80 80" fill="none" stroke="#0033CC" strokeWidth="8" strokeLinecap="round" />
            <circle cx="35" cy="40" r="7" fill="#0033CC" />
            <path d="M 20 80 C 20 60 40 55 50 65 L 50 80 Z" fill="#0033CC" />
            <circle cx="65" cy="40" r="7" fill="#0033CC" />
            <path d="M 80 80 C 80 60 60 55 50 65 L 50 80 Z" fill="#0033CC" />
            <circle cx="50" cy="45" r="8" fill="#0033CC" />
            <path d="M 35 80 C 35 60 65 60 65 80 Z" fill="#FFC000" />
          </svg>
        </div>
        <div className="font-black text-2xl tracking-widest flex items-center uppercase animate-pulse">
          <span className="text-[#FFC000]">LANG</span>
          <span className="text-[#0033CC]">SPACE</span>
        </div>
      </div>
    </div>
  )
}
