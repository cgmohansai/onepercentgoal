import { useEffect } from 'react'

// The mobile shell scrolls an inner element, so Android's WebView edge effect
// does not reach it. Give pulls at either edge a restrained release.
export function useAndroidOverscroll() {
  useEffect(() => {
    if (window.Capacitor?.getPlatform?.() !== 'android') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let gesture = null
    const reset = () => {
      if (!gesture) return
      const { content } = gesture
      gesture = null
      content.style.transition = 'translate 240ms ease-out'
      content.style.translate = '0 0'
    }

    const onStart = event => {
      if (event.touches.length !== 1 || !(event.target instanceof Element)) return
      const content = event.target.closest('.app-shell > .content')
      if (!content || event.target.closest('.modal-backdrop')) return
      const atTop = content.scrollTop <= 0
      const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 1
      if (!atTop && !atBottom) return

      // Let independently scrollable elements handle their own gestures.
      for (let node = event.target; node && node !== content; node = node.parentElement) {
        const overflow = getComputedStyle(node).overflowY
        if (/(auto|scroll)/.test(overflow) && node.scrollHeight > node.clientHeight + 1) return
      }

      content.style.transition = ''
      gesture = { content, atTop, atBottom, startX: event.touches[0].clientX, startY: event.touches[0].clientY }
    }

    const onMove = event => {
      if (!gesture || event.touches.length !== 1) return
      const { content, atTop, atBottom, startX, startY } = gesture
      const dy = event.touches[0].clientY - startY
      const dx = event.touches[0].clientX - startX
      const pullingTop = atTop && dy > 0 && content.scrollTop <= 0
      const pullingBottom = atBottom && dy < 0 && content.scrollTop + content.clientHeight >= content.scrollHeight - 1
      if ((!pullingTop && !pullingBottom) || Math.abs(dx) > Math.abs(dy)) {
        content.style.translate = '0 0'
        return
      }
      const distance = Math.sign(dy) * Math.min(48, Math.abs(dy) * 0.3)
      content.style.translate = `0 ${distance}px`
    }

    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchmove', onMove, { passive: true })
    document.addEventListener('touchend', reset, { passive: true })
    document.addEventListener('touchcancel', reset, { passive: true })
    return () => {
      reset()
      document.removeEventListener('touchstart', onStart)
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', reset)
      document.removeEventListener('touchcancel', reset)
    }
  }, [])
}
