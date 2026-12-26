/** Отложенные шаги сценариев и команд. «Сбросить всё» отменяет их разом. */
const active = new Set<number>()

export function later(ms: number, fn: () => void) {
  const id = window.setTimeout(() => {
    active.delete(id)
    fn()
  }, ms)
  active.add(id)
}

export function clearTimers() {
  active.forEach((id) => window.clearTimeout(id))
  active.clear()
}
