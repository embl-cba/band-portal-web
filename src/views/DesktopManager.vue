<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { config } from '../config.js'
import { server } from '../api.js'
import { notify, alertDialog, confirmDialog } from '../ui.js'

const lim = config.desktop
const form = reactive({ ...lim.defaults })
const launching = ref(false)
const refreshing = ref(false)
const desktops = ref([])
const usage = ref([])
const open = reactive({ form: true, list: true, usage: true })
let timer

async function refreshList() {
  refreshing.value = true
  try {
    const jobs = await server('list')
    const rows = await Promise.all(jobs.map(async j => {
      let running = false
      try { running = (await server('running', { jobidNumber: j.jobid })).length === 1 } catch (e) { /* not running */ }
      return { jobid: j.jobid, remaining: String(j.remainingWalltime ?? '').replace('desktop_test', ''), running }
    }))
    desktops.value = rows
  } catch (e) {
    if (e.message !== 'forbidden') notify('Could not refresh desktop list!')
  } finally {
    refreshing.value = false
  }
}

// sacct output has the columns shifted when allocCPUs isn't a number (the old portal's fix-up)
function fixUsage(rows) {
  return rows.map(d => {
    const r = { ...d }
    if (isNaN(r.alloccpus)) {
      const [cpus, cputime] = String(r.alloccpus).split(' ')
      Object.assign(r, { end: d.start, start: d.reqmem, reqmem: String(d.cputime).slice(0, -1),
                         alloccpus: cpus, cputime, elapsed: d.end })
    } else {
      r.reqmem = String(r.reqmem ?? '').slice(0, -1)
    }
    return r
  })
}
async function loadUsage() {
  try { usage.value = fixUsage(await server('usage')) } catch (e) { /* shown empty */ }
}

const clamp = (v, l) => Math.min(l.max, Math.max(l.min, Number(v) || l.min))

async function launch() {
  const p = { ppn: clamp(form.ppn, lim.ppn), mem: clamp(form.mem, lim.mem), gpu: clamp(form.gpu, lim.gpu),
              days: clamp(form.days, lim.days), resolution: form.resolution }
  Object.assign(form, p)
  p.hours = p.days * 24
  const until = new Date(Date.now() + p.hours * 3600 * 1000)
  if (!(await confirmDialog(`Due to limited resources, please terminate your desktop as soon as you finish using it. Otherwise, your desktop session will expire at ${until.toLocaleString()}.`, 'Info'))) return
  launching.value = true
  notify('Starting desktop...')
  try {
    const existing = await server('list')
    if (config.maxDesktops > 0 && existing.length >= config.maxDesktops) {
      notify(`Could not start desktop because it would exceed the limit of ${config.maxDesktops} running desktops.`)
      return
    }
    const r = await server('start', p)
    notify(`Desktop #${r[0].jobid} launched successfully!`)
    refreshList()
  } catch (e) {
    alertDialog('Desktop failed to launch! Error: ' + e.message)
  } finally {
    launching.value = false
  }
}

async function stop(id) {
  if (!(await confirmDialog(`Are you sure you would like to delete desktop #${id}?`))) return
  try {
    await server('stop', { jobidNumber: id })
    notify('Desktop deleted!')
    refreshList()
  } catch (e) {
    notify('Could not delete desktop!')
  }
}

onMounted(() => { refreshList(); loadUsage(); timer = setInterval(refreshList, 5000) })
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="container page">
    <h1 class="page-title">Launch Desktops</h1>
    <nav aria-label="breadcrumb"><ol class="breadcrumb">
      <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
      <li class="breadcrumb-item active">Launch Desktops</li>
    </ol></nav>

    <div class="card panel mb-4">
      <div class="card-header" role="button" @click="open.form = !open.form">
        <i class="bi" :class="open.form ? 'bi-chevron-up' : 'bi-chevron-down'"></i> Desktop configurations
      </div>
      <div v-show="open.form" class="card-body">
        <form class="row g-3 justify-content-center" @submit.prevent="launch">
          <div class="col-6 col-md-2">
            <label class="form-label" for="ppn">No. of CPUs</label>
            <input id="ppn" v-model.number="form.ppn" type="number" class="form-control" :min="lim.ppn.min" :max="lim.ppn.max" required :disabled="launching">
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label" for="mem">Memory (GB)</label>
            <input id="mem" v-model.number="form.mem" type="number" class="form-control" :min="lim.mem.min" :max="lim.mem.max" required :disabled="launching">
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label" for="gpu">No. of GPUs</label>
            <input id="gpu" v-model.number="form.gpu" type="number" class="form-control" :min="lim.gpu.min" :max="lim.gpu.max" required :disabled="launching">
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label" for="res">Resolution</label>
            <select id="res" v-model="form.resolution" class="form-select" :disabled="launching">
              <option v-for="r in lim.resolutions" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label" for="days">Time (days)</label>
            <input id="days" v-model.number="form.days" type="number" class="form-control" :min="lim.days.min" :max="lim.days.max" required :disabled="launching">
          </div>
          <div class="col-12 text-center">
            <button class="btn btn-primary px-5" type="submit" :disabled="launching">
              <span v-if="launching" class="spinner-border spinner-border-sm me-2"></span>Launch
            </button>
          </div>
          <p class="col-12 text-center text-danger mb-0">Please back up contents in your home directory regularly. Files older than 3 months will be removed.</p>
        </form>
      </div>
    </div>

    <div class="card panel mb-4">
      <div class="card-header d-flex align-items-center">
        <span role="button" class="flex-grow-1" @click="open.list = !open.list">
          <i class="bi" :class="open.list ? 'bi-chevron-up' : 'bi-chevron-down'"></i> Running desktops
        </span>
        <span v-if="refreshing" class="spinner-border spinner-border-sm" title="Refreshing..."></span>
        <button v-else class="btn btn-sm btn-link text-white p-0" title="Refresh list" @click="refreshList"><i class="bi bi-arrow-clockwise"></i></button>
      </div>
      <div v-show="open.list" class="card-body">
        <p v-if="!desktops.length" class="mb-0">You currently have no running desktops.</p>
        <div v-else class="table-responsive">
          <table class="table align-middle mb-0">
            <thead><tr><th class="text-center">#</th><th>Time remaining</th><th class="text-center">State</th><th></th></tr></thead>
            <tbody>
              <tr v-for="d in desktops" :key="d.jobid">
                <td class="text-center">{{ d.jobid }}</td>
                <td>{{ d.remaining }}</td>
                <td class="text-center">
                  <i v-if="d.running" class="bi bi-check-circle-fill text-success" title="running"></i>
                  <i v-else class="bi bi-hourglass-split text-warning" title="starting"></i>
                </td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-primary btn-sm me-1" :class="{ disabled: !d.running }" :href="'#/desktop-viewer/' + d.jobid" target="_blank">Go to desktop</a>
                  <a class="btn btn-outline-primary btn-sm me-1" :class="{ disabled: !d.running }" :href="'#/desktop-ssh/' + d.jobid" target="_blank">SSH to desktop</a>
                  <button class="btn btn-outline-danger btn-sm" @click="stop(d.jobid)">Stop desktop</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="card panel mb-4">
      <div class="card-header" role="button" @click="open.usage = !open.usage">
        <i class="bi" :class="open.usage ? 'bi-chevron-up' : 'bi-chevron-down'"></i> Usage History
      </div>
      <div v-show="open.usage" class="card-body table-responsive">
        <table class="table table-sm table-striped mb-0">
          <thead><tr><th>Job ID</th><th>Allocated CPUs</th><th>CPU Time</th><th>Allocated Memory</th><th>Start Date</th><th>End Date</th><th>Elapsed</th><th>GPU</th></tr></thead>
          <tbody>
            <tr v-for="(u, i) in usage" :key="i">
              <td>{{ u.jobid }}</td><td>{{ u.alloccpus }}</td><td>{{ u.cputime }}</td><td>{{ u.reqmem }}</td>
              <td>{{ u.start }}</td><td>{{ u.end }}</td><td>{{ u.elapsed }}</td><td>{{ u.allocgres }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
