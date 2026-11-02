// Login state. Login runs in a popup (the backend's OIDC flow); when the popup
// closes, the session is checked and the user is sent to the desktop manager.
import { reactive } from 'vue'
import { config } from './config.js'
import { client, server, setToken, onForbidden } from './api.js'
import { notify, alertDialog } from './ui.js'

export const session = reactive({
  loggedIn: false,
  username: '',
  checked: false,      // first check done
  loginOpen: false,    // popup open
  terms: false,
  privacy: false
})

let router
export function initSession(r) {
  router = r
  onForbidden(() => router.push('/'))
  setInterval(() => { if (session.loggedIn) checkSession() }, config.sessionRefreshMs)
  return checkSession()
}

// true when the backend has a valid login (and the eosc-rs token is set)
export async function checkSession() {
  try {
    const info = await client('sessionInfo')
    if (info.has_oauth_access_token !== 'true') return setLoggedOut()
    const t = await client('accessToken')
    setToken(t.access_token)
    session.username = t.uname
    session.loggedIn = true
    return true
  } catch (e) {
    if (session.loggedIn) notify('Invalid session: ' + e.message)
    return setLoggedOut()
  } finally {
    session.checked = true
  }
}

function setLoggedOut() {
  session.loggedIn = false
  session.username = ''
  setToken('none')
  return false
}

export async function login() {
  if (session.loginOpen) return
  const w = 800, h = 600
  const left = screen.width / 2 - w / 2, top = screen.height / 2 - h / 2
  const popup = window.open('about:blank', '', `top=${top},left=${left},width=${w},height=${h}`)
  if (!popup) { alertDialog('Please allow pop-up windows for this site to log in.'); return }
  session.loginOpen = true
  // end any existing session before starting a new one
  try { await client('logout') } catch (e) { /* none */ }
  popup.location = `${config.client.base}${config.client.login}?service=${config.client.service}`
  const timer = setInterval(async () => {
    if (!popup.closed) return
    clearInterval(timer)
    session.loginOpen = false
    await afterLogin()
  }, 500)
}

async function afterLogin() {
  if (!(await checkSession())) return
  let exists = false
  try {
    const r = await server('exists')
    exists = r.length > 0 && r[0].output === 'true'
  } catch (e) { /* treated as not yet created */ }
  if (exists) {
    notify('Access granted!')
    router.push('/desktop-manager')
  } else {
    alertDialog('Your account is being created. Please wait for the confirmation email before using the BAND. This can take up to 5 minutes. Thank you for your patience.', 'Attention')
  }
}

export async function logout() {
  try { await client('logout') } catch (e) { /* ignore */ }
  setLoggedOut()
  session.terms = session.privacy = false
  router.push('/')
}
