import { useUI } from '../i18n/locale'
import { useRef, useEffect } from 'react'
import { X } from 'lucide-react'
export function Modal({ onClose, children }) {
  const ui = useUI()

  const ref = useRef()
  useEffect(() => {
    const modal = ref.current
    modal.showModal()
    return () => modal.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="modalContent">
        <button className="icon close" aria-label={ui('Close')} onClick={onClose}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
