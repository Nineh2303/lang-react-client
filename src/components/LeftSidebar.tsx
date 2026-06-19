import { Crown } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { menuGroups } from '@/data/Menu'
import { cn } from '@/lib/utils'

interface LeftSidebarProps {
  isOpen: boolean
}

export default function LeftSidebar({ isOpen }: LeftSidebarProps) {
  const location = useLocation()

  return (
    <aside
      className={cn(
        'bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700/60 flex flex-col overflow-y-auto overflow-x-hidden z-40 transition-all duration-300 shrink-0 group',
        isOpen ? 'w-64' : 'w-0 lg:w-20 hover:lg:w-64 hover:lg:shadow-lg'
      )}
    >
      <div className="w-64 pb-6 mt-4 flex flex-col justify-between flex-1">
        <div>
          {menuGroups.map((group, idx) => (
            <div key={idx} className={idx === 0 ? 'mt-4' : 'mt-6'}>
              <div
                className={cn(
                  'px-7 mb-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase transition-opacity duration-300 whitespace-nowrap',
                  isOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0 group-hover:lg:opacity-100'
                )}
              >
                {group.title}
              </div>
              <nav className={group.items.length === 1 ? '' : 'space-y-1'}>
                {group.items.map((item, itemIdx) => {
                  const isActive = item.route ? location.pathname === item.route : false
                  const Tag = item.route ? Link : 'a'
                  const props = item.route ? { to: item.route } : { href: '#' }

                  return (
                    <Tag
                      key={itemIdx}
                      {...(props as any)}
                      className={cn(
                        'mx-4 px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors',
                        isActive
                          ? 'bg-[#EEF2FF] dark:bg-blue-950 text-[#0033CC] dark:text-blue-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium'
                      )}
                    >
                      <item.icon className="w-5 h-5 shrink-0" />
                      <span
                        className={cn(
                          'pt-0.5 transition-opacity duration-300 whitespace-nowrap',
                          isOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0 group-hover:lg:opacity-100'
                        )}
                      >
                        {item.name}
                      </span>
                      {item.badge && (
                        <span
                          className={cn(
                            'ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded mr-2 transition-opacity duration-300',
                            item.badge.class,
                            isOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0 group-hover:lg:opacity-100'
                          )}
                        >
                          {item.badge.text}
                        </span>
                      )}
                    </Tag>
                  )
                })}
              </nav>
            </div>
          ))}
        </div>

        <div
          className={cn(
            'mx-4 mt-8 bg-[#FFFAD5] dark:bg-yellow-950/60 rounded-2xl p-4 border border-[#FBE68A] dark:border-yellow-700/40 relative overflow-hidden transition-opacity duration-300',
            isOpen ? 'opacity-100' : 'opacity-0 lg:opacity-0 group-hover:lg:opacity-100'
          )}
        >
          <div className="flex items-center gap-2 font-bold text-[#A87B00] dark:text-yellow-400 mb-2 relative z-10 whitespace-nowrap">
            <Crown className="w-5 h-5 shrink-0" /> Nâng cấp Premium
          </div>
          <p className="text-xs text-[#82610A] dark:text-yellow-500/80 mb-4 relative z-10 leading-relaxed font-medium">
            Trải nghiệm đầy đủ tính năng AI và không giới hạn bài tập.
          </p>
          <button className="w-full py-2 bg-gradient-to-br from-[#FFC000] to-[#F5B800] rounded-lg font-bold text-[#7A5B01] text-sm shadow-sm relative z-10 hover:shadow-md transition">
            ✨ Nâng cấp ngay
          </button>
        </div>
      </div>
    </aside>
  )
}
