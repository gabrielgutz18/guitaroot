import { useEffect, useEffectEvent, useState } from "react"

export function useCountdown(duration: number, onDone: () => void) {
  const [left, setLeft] = useState(duration)
  const [running, setRunning] = useState(false)
  const done = useEffectEvent(onDone)

  useEffect(() => {
    if (!running) return
    // measure against the clock so a background tab doesn't slow the timer
    const end = Date.now() + left * 1000
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining === 0) {
        clearInterval(id)
        setRunning(false)
        done()
      }
    }, 200)
    return () => clearInterval(id)
    // `left` is only read when the timer starts or resumes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  return {
    left,
    running,
    start: () => {
      if (left === 0) setLeft(duration)
      setRunning(true)
    },
    pause: () => setRunning(false),
    reset: () => {
      setRunning(false)
      setLeft(duration)
    },
  }
}
