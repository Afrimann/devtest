/**
 * Tracks portaled Select open state so Dialog can ignore the same
 * outside-click that dismisses the Select (Select portals outside DialogContent).
 */
let openSelectCount = 0

export function markSelectOpen() {
  openSelectCount += 1
}

export function markSelectClosed() {
  // Defer so Dialog's outside handlers in this same event still see an open select.
  window.setTimeout(() => {
    openSelectCount = Math.max(0, openSelectCount - 1)
  }, 0)
}

export function isSelectOpen() {
  return openSelectCount > 0
}
