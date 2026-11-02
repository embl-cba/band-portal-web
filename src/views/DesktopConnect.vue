<script setup>
// Opens a desktop (mode 'vnc') or a terminal (mode 'ssh') in Guacamole.
// The connection goes to the BAND Guacamole extension through a short-lived
// cookie (vnc-/ssh-credentials-strudel-web, path /), as in eosc-js.
import { ref, onMounted } from 'vue'
import { config } from '../config.js'
import { server } from '../api.js'
import { session } from '../session.js'

const props = defineProps({ id: String, mode: String })
const frame = ref(null)
const showFrame = ref(false)   // iframe in the page (after the cookie is set)
const ready = ref(false)       // Guacamole shown
const error = ref('')

const sleep = ms => new Promise(r => setTimeout(r, ms))
const COOKIES = { vnc: 'vnc-credentials-strudel-web', ssh: 'ssh-credentials-strudel-web' }

function setCookie(name, value, minutes) {
  const exp = new Date(Date.now() + minutes * 60 * 1000).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; expires=${exp}`
}
const clearCookie = name => { document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT` }

async function step(what, fn, tries = 1) {
  for (let i = 1; ; i++) {
    try { return await fn() } catch (e) {
      if (i >= tries) { error.value = what; throw e }
      await sleep(3000)          // desktop not fully up yet
    }
  }
}

// a previous Guacamole login in this browser would win over the new connection
async function resetGuacamole() {
  const t = localStorage.getItem('GUAC_AUTH_TOKEN')
  if (t) {
    try { await fetch(`${config.guacamole}api/tokens/${t.replace(/"/g, '')}`, { method: 'DELETE' }) } catch (e) { /* gone */ }
  }
  localStorage.removeItem('GUAC_AUTH_TOKEN')
  localStorage.removeItem('GUAC_HISTORY')
}

async function connect() {
  const name = 'desktop' + Date.now()
  const host = await step('Could not get the execution host for this desktop',
    async () => (await server('execHost', { jobidNumber: props.id }))[0].execHost)
  const key = await step('Could not get the private key',
    async () => (await server('sshKey'))[0].privateKey.replace(/:/g, '\n'))

  let creds
  if (props.mode === 'ssh') {
    creds = { name, username: session.username, hostname: host, port: '22', privateKey: key, protocol: 'ssh' }
  } else {
    const display = await step('Could not get the display number for this desktop',
      async () => (await server('vncDisplay', { jobidNumber: props.id, host, execHost: host }))[0].vncDisplay, 5)
    const password = await step('Could not generate a one-time password for this desktop',
      async () => (await server('otp', { vncDisplay: display, host, execHost: host }))[0].vncPasswd)
    const tunnel = await step('Could not start the VNC tunnel!',
      () => server('vncTunnel', { desktopname: name, vncpassword: password, remotehost: host,
                                  display: display.replace(':', ''), configuration: config.guacConfigName }))
    creds = { name, hostname: 'localhost', port: String(tunnel.localPort), password, protocol: 'vnc',
              username: session.username, remotehost: host, privateKey: key }
  }

  await resetGuacamole()
  clearCookie(COOKIES[props.mode === 'ssh' ? 'vnc' : 'ssh'])
  setCookie(COOKIES[props.mode], JSON.stringify(creds), 1)
  showFrame.value = true
}

// the iframe has loaded Guacamole: open the connection by name
function onFrameLoad() {
  const f = frame.value
  if (!f || ready.value) return
  const doc = f.contentDocument || f.contentWindow.document
  const name = JSON.parse(decodeURIComponent((document.cookie.match(new RegExp(COOKIES[props.mode] + '=([^;]*)')) || [])[1] || '%7B%7D')).name
  if (!name) return
  doc.location.hash = '#/' + name
  if (props.mode === 'ssh') {
    window.location.href = doc.location.href      // terminal in the whole window, as before
    return
  }
  ready.value = true
  const refocus = () => {
    const active = f.contentWindow.document.activeElement
    if (!active || active === f.contentWindow.document.body) f.focus()
  }
  f.focus(); f.contentWindow.focus()
  doc.addEventListener('click', refocus)
  doc.addEventListener('keydown', refocus)
}

onMounted(() => { document.title = `BAND ${props.mode === 'ssh' ? 'SSH' : 'desktop'} #${props.id}`; connect().catch(() => {}) })
</script>

<template>
  <div class="connect">
    <iframe v-if="showFrame" ref="frame" :src="config.guacamole" class="guac-frame" :class="{ invisible: !ready }"
            title="Guacamole" @load="onFrameLoad"></iframe>
    <div v-if="!ready && !error" class="connect-msg">
      <div class="spinner-border mb-3" role="status"></div>
      <p>Connecting to {{ mode === 'ssh' ? 'a terminal on' : '' }} desktop #{{ id }} ...</p>
    </div>
    <div v-if="error" class="connect-msg">
      <i class="bi bi-exclamation-triangle fs-1"></i>
      <p>Something went wrong and your desktop cannot be displayed right now. Try refreshing this page, or contact
        <a href="mailto:cbbcssupport@embl.de">cbbcssupport@embl.de</a>.</p>
      <p class="text-secondary">{{ error }}</p>
    </div>
  </div>
</template>
