<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { session, login, logout } from '../session.js'

const route = useRoute()
const open = ref(false)                       // mobile menu
watch(() => route.fullPath, () => { open.value = false })

const logos = [
  { href: 'https://embl.de', src: 'images/logos/embl_logo.png', alt: 'EMBL' },
  { href: 'https://www.eurobioimaging.eu/', src: 'images/logos/eubi_logo.png', alt: 'Euro-BioImaging' },
  { href: 'https://www.eosc-life.eu/', src: 'images/logos/eosc-life_logo.png', alt: 'EOSC-Life' },
  { href: 'https://www.denbi.de', src: 'images/logos/denbi-logo-white-text.svg', alt: 'de.NBI' },
  { href: 'https://nfdi4bioimage.de', src: 'images/logos/nfdi.png', alt: 'NFDI4BIOIMAGE' }
]
const canLogin = () => session.terms && session.privacy && !session.loginOpen
</script>

<template>
  <header class="site-top">
    <div class="container d-flex flex-wrap align-items-center justify-content-between gap-3 py-2">
      <div class="contact small">
        <div><i class="bi bi-telephone"></i> <b>Phone</b> +49 6221 3878677</div>
        <div><i class="bi bi-envelope"></i> <b>Email</b> <a href="mailto:cbbcssupport@embl.de">cbbcssupport@embl.de</a></div>
      </div>
      <ul class="logos list-unstyled d-flex flex-wrap align-items-center gap-3 m-0">
        <li v-for="l in logos" :key="l.alt"><a :href="l.href" target="_blank" rel="noopener"><img :src="l.src" :alt="l.alt"></a></li>
      </ul>
    </div>
  </header>

  <nav class="navbar navbar-expand-lg site-nav">
    <div class="container">
      <router-link to="/" class="navbar-brand">Bioimage ANalysis Desktop (BAND)</router-link>
      <button class="navbar-toggler" type="button" :aria-expanded="open" aria-label="Menu" @click="open = !open">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" :class="{ show: open }">
        <ul class="navbar-nav ms-auto">
          <li class="nav-item"><router-link class="nav-link" to="/"><i class="bi bi-house"></i> Home</router-link></li>
          <li v-if="!session.loggedIn" class="nav-item">
            <a class="nav-link" href="#" :class="{ disabled: !canLogin() }"
               :title="canLogin() ? '' : 'Please agree to the Terms of Use and the Privacy Notice on the home page'"
               @click.prevent="canLogin() && login()">Login</a>
          </li>
          <li v-if="session.loggedIn" class="nav-item"><router-link class="nav-link" to="/desktop-manager">Desktops</router-link></li>
          <li v-if="session.loggedIn" class="nav-item"><a class="nav-link" href="#" @click.prevent="logout()">Logout</a></li>
          <li class="nav-item"><router-link class="nav-link" to="/contact">Contact</router-link></li>
          <li class="nav-item"><router-link class="nav-link" to="/about">Resources</router-link></li>
          <li class="nav-item"><router-link class="nav-link" to="/ack">Acknowledgement</router-link></li>
          <li class="nav-item"><router-link class="nav-link" to="/status">Status</router-link></li>
          <li class="nav-item"><a class="nav-link" href="https://forum.image.sc" target="_blank" rel="noopener">Community</a></li>
        </ul>
      </div>
    </div>
  </nav>
</template>
