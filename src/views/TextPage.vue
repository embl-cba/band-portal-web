<script setup>
// The static pages of eosc-js (eosc-partials/*.html), shown as they were.
import { computed, watchEffect } from 'vue'

const props = defineProps({ name: String, title: String })
const pages = import.meta.glob('../pages/*.html', { query: '?raw', import: 'default', eager: true })
const html = computed(() => pages[`../pages/${props.name}.html`] ?? '<div class="container"><p>Page not found.</p></div>')
watchEffect(() => { document.title = `${props.title} | BAND` })

// "Organise a course": the Procedures / Past Courses tabs
function onClick(e) {
  const a = e.target.closest('[data-tab]')
  if (!a) return
  e.preventDefault()
  const root = e.currentTarget
  root.querySelectorAll('.tabcontent').forEach(el => { el.style.display = 'none' })
  root.querySelectorAll('.tablinks').forEach(li => {
    li.classList.remove('active')
    li.firstElementChild?.classList.remove('active')
  })
  root.querySelector('#' + a.dataset.tab).style.display = 'block'
  a.classList.add('active')
  a.closest('.tablinks')?.classList.add('active')
}
</script>

<template>
  <div class="text-page page" @click="onClick" v-html="html"></div>
</template>
