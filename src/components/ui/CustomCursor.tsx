import { useEffect, useRef, useState } from 'react'

const INTERACTIVE = 'a, button, [role="button"], .liquid-glass'
// Над полями ввода остаётся системный текстовый курсор — кастомный прячем
const FORM_FIELDS = 'input, textarea, select'

/** Кастомный курсор: золотая точка + пружинящее кольцо с пульсом. */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    setEnabled(
      window.matchMedia('(pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
  }, [])

  useEffect(() => {
    if (!enabled) return
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    document.documentElement.classList.add('custom-cursor')

    let cx = -100
    let cy = -100
    let rx = -100
    let ry = -100
    let visible = false
    let overField = false
    let raf = 0
    let running = false

    const applyVisibility = () => {
      const opacity = visible && !overField ? '1' : '0'
      dot.style.opacity = opacity
      ring.style.opacity = opacity
    }

    // Цикл живёт только пока кольцо догоняет точку — при простое rAF останавливается
    const step = () => {
      rx += (cx - rx) * 0.16
      ry += (cy - ry) * 0.16
      dot.style.transform = `translate(${cx - 4}px, ${cy - 4}px)`
      ring.style.transform = `translate(${rx - 19}px, ${ry - 19}px)`
      if (Math.abs(cx - rx) < 0.1 && Math.abs(cy - ry) < 0.1) {
        rx = cx
        ry = cy
        running = false
        return
      }
      raf = requestAnimationFrame(step)
    }
    const wake = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(step)
    }

    const onMove = (e: MouseEvent) => {
      cx = e.clientX
      cy = e.clientY
      if (!visible) {
        rx = cx
        ry = cy
        visible = true
        applyVisibility()
      }
      wake()
    }
    const onLeave = () => {
      visible = false
      applyVisibility()
    }
    const onOver = (e: MouseEvent) => {
      const t = e.target as Element | null
      overField = !!t?.closest?.(FORM_FIELDS)
      ring.classList.toggle('expanded', !overField && !!t?.closest?.(INTERACTIVE))
      applyVisibility()
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseover', onOver)
    document.documentElement.addEventListener('mouseleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.documentElement.classList.remove('custom-cursor')
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
