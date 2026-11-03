<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { config } from './config.js'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import UiHost from './components/UiHost.vue'
const route = useRoute()

// a closed banner stays closed in this browser until its text changes
const BANNER_KEY = 'band-banner-closed'
const bannerClosed = ref(false)
try { bannerClosed.value = localStorage.getItem(BANNER_KEY) === config.banner } catch (e) { /* no storage */ }
function closeBanner() {
  bannerClosed.value = true
  try { localStorage.setItem(BANNER_KEY, config.banner) } catch (e) { /* no storage */ }
}
</script>

<template>
  <div v-if="config.banner && !bannerClosed && !route.meta.fullscreen" class="site-banner">
    <span v-html="config.banner"></span>
    <button type="button" class="btn-close btn-close-white" aria-label="Close" @click="closeBanner"></button>
  </div>
  <SiteHeader v-if="!route.meta.fullscreen" />
  <main :class="{ fullscreen: route.meta.fullscreen }">
    <router-view />
  </main>
  <SiteFooter v-if="!route.meta.fullscreen" />
  <UiHost />
</template>
