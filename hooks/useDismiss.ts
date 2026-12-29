import { RefObject, useEffect } from 'react'

/** Calls `onDismiss` on a press outside `ref` or on Escape, while `isOpen` */
const useDismiss = (ref: RefObject<HTMLElement | null>, isOpen: boolean, onDismiss: () => void) => {
  useEffect(() => {
    if (!isOpen) return

    const handlePointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onDismiss()
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss()
    }

    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)

    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [ref, isOpen, onDismiss])
}

export default useDismiss
