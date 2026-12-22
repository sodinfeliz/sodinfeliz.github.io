import { useEffect, useRef, useState, type TouchEvent } from 'react'

// Shared by the project stories: arrow keys anywhere in the dialog, and a swipe on the gallery.
export function useCarousel(length: number) {
  const [index, setIndex] = useState(0)
  const touch = useRef<{ clientX: number; clientY: number } | null>(null)
  const gallery = useRef<HTMLDivElement>(null)

  function step(direction: number) {
    setIndex((i) => (i + direction + length) % length)
  }

  useEffect(() => {
    // The close button receives focus when a project opens.
    const dialog = gallery.current?.closest('dialog')
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1)
    }
    dialog?.addEventListener('keydown', navigate)
    return () => dialog?.removeEventListener('keydown', navigate)
  }, [])

  const bind = {
    ref: gallery,
    onTouchStart: (event: TouchEvent) => {
      touch.current = event.touches.length === 1 ? event.touches[0] : null
    },
    onTouchCancel: () => {
      touch.current = null
    },
    onTouchEnd: (event: TouchEvent) => {
      const start = touch.current
      touch.current = null
      if (!start) return
      const end = event.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY))
        step(dx < 0 ? 1 : -1)
    },
  }
  return { index, step, bind }
}
