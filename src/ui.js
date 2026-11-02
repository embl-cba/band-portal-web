// Toasts (bottom right, like the old $mdToast) and one modal dialog at a time.
import { reactive } from 'vue'

export const ui = reactive({ toasts: [], dialog: null })

let nextId = 1
export function notify(message, ms = 10000) {
  const id = nextId++
  ui.toasts.push({ id, message })
  setTimeout(() => { ui.toasts = ui.toasts.filter(t => t.id !== id) }, ms)
}

function open(kind, title, message, ok, cancel) {
  return new Promise(resolve => {
    ui.dialog = { kind, title, message, ok, cancel, resolve: v => { ui.dialog = null; resolve(v) } }
  })
}
export const alertDialog = (message, title = 'Alert') => open('alert', title, message, 'Close')
export const confirmDialog = (message, title = 'Are you sure?') => open('confirm', title, message, 'Yes', 'No')
