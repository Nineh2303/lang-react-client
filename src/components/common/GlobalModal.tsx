import { useAppStore } from '@/stores/app'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'

function getMessageType(msg: string) {
  const m = (msg || '').toLowerCase()
  if (m.includes('thành công') || m.includes('success')) return 'success'
  if (m.includes('lỗi') || m.includes('error') || m.includes('thất bại')
    || m.includes('không chính xác') || m.includes('không có quyền')
    || m.includes('không thể')) return 'error'
  return 'info'
}

export default function GlobalModal() {
  const { isModal, modalMessage, closeModal } = useAppStore()
  const type = getMessageType(modalMessage)

  const iconColor = type === 'success' ? 'text-emerald-500' : type === 'error' ? 'text-red-500' : 'text-blue-500'
  const iconBg = type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950' : type === 'error' ? 'bg-red-50 dark:bg-red-950' : 'bg-blue-50 dark:bg-blue-950'
  const title = type === 'success' ? 'Thành công' : type === 'error' ? 'Có lỗi xảy ra' : 'Thông báo'
  const btnClass = type === 'success' ? 'bg-emerald-500 hover:bg-emerald-600' : type === 'error' ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'

  return (
    <Dialog.Root open={isModal} onOpenChange={(open) => { if (!open) closeModal() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-xl">
          <Dialog.Title asChild>
            <div className="flex items-center gap-3 mb-4">
              <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
                {type === 'success' && <CircleCheck className={`size-5 ${iconColor}`} />}
                {type === 'error' && <CircleAlert className={`size-5 ${iconColor}`} />}
                {type === 'info' && <Info className={`size-5 ${iconColor}`} />}
              </div>
              <span className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</span>
            </div>
          </Dialog.Title>

          <div className="py-2 pl-[52px] text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
            {modalMessage}
          </div>

          <div className="flex justify-end">
            <Dialog.Close asChild>
              <button
                onClick={closeModal}
                className={`inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-white transition-colors ${btnClass}`}
              >
                Đã hiểu
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
