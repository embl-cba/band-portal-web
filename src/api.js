// Calls to the portal backend (client.war, session cookie) and to eosc-rs
// (access token as ?access_token=, like the old $resource wrapper).
import { config } from './config.js'
import { notify } from './ui.js'

let token = 'none'
export const setToken = t => { token = t }

let on403 = () => {}
export const onForbidden = fn => { on403 = fn }

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function getJson(url, tries = config.maxRetryOnServerError) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    if (res.status === 403) {
      notify("You've been logged out!")
      on403()
      throw new Error('forbidden')
    }
    if (res.status === 500 && i < tries) {
      console.error(`Retrying failed request (500) for ${url} (${i} failures so far)`)
      await sleep(3000)
      continue
    }
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    const text = await res.text()
    return text ? JSON.parse(text) : {}
  }
}

export const client = name => getJson(config.client.api + config.client[name])

// eosc-rs: returns the commandResult array
export async function server(name, params = {}) {
  const q = new URLSearchParams({ ...params, access_token: token })
  const data = await getJson(`${config.server.api}${config.server[name]}?${q}`)
  return data.commandResult ?? data
}
