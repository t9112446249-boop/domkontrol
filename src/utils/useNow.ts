import { useEffect, useState } from 'react'

/** Текущее время, которое обновляется раз в секунду: для подписей «12 с назад». */
export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return now
}
