<script setup>
import { useRoute } from 'vue-router'
import { config } from './config.js'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import UiHost from './components/UiHost.vue'
const route = useRoute()
</script>

<template>
  <div v-if="config.banner && !route.meta.fullscreen" class="site-banner" v-html="config.banner"></div>
  <SiteHeader v-if="!route.meta.fullscreen" />
  <main :class="{ fullscreen: route.meta.fullscreen }">
    <router-view />
  </main>
  <SiteFooter v-if="!route.meta.fullscreen" />
  <UiHost />
</template>
