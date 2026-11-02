<script setup>
import { session, login } from '../session.js'
import { apps } from '../apps.js'
const canLogin = () => session.terms && session.privacy && !session.loginOpen
</script>

<template>
  <section class="hero">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <h1 class="h3 mb-4">Welcome to the EMBL Bioimage ANalysis Desktop (BAND) Platform.</h1>
          <p>This platform offers cloud based desktops accessible with a web browser so that you can work on your data from anywhere with an internet connection.</p>
          <p class="important">
            <mark>IMPORTANT:</mark> Please read the
            <a href="https://docs.google.com/document/d/1TZBUsNIciGMH_g4aFj2Lu_upISxh5TV9FBMrvNDWmc8/edit?usp=sharing" target="_blank" rel="noopener">user guide</a>,
            or watch the
            <a href="https://drive.google.com/file/d/11pbF70auGyWF-1ir2XUGM8fgiY7ETxP8/view?usp=sharing" target="_blank" rel="noopener">video tutorial</a>
            if you are new to the BAND.
          </p>

          <div v-if="!session.loggedIn" class="agree mt-4">
            <div class="form-check">
              <input id="terms" v-model="session.terms" class="form-check-input" type="checkbox">
              <label for="terms" class="form-check-label">I agree to the <router-link to="/accesspolicy">Terms of Use</router-link></label>
            </div>
            <div class="form-check">
              <input id="privacy" v-model="session.privacy" class="form-check-input" type="checkbox">
              <label for="privacy" class="form-check-label">I agree to the <router-link to="/privacypolicy">Privacy Notice</router-link></label>
            </div>
            <p class="mt-2 mb-0"><b>You will need to agree to the terms of use and the privacy notice to use the BAND.</b></p>
          </div>

          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4">
            <button v-if="!session.loggedIn" class="btn btn-hero" :disabled="!canLogin()" @click="login()">
              <span v-if="session.loginOpen" class="spinner-border spinner-border-sm me-2"></span>LOGIN
            </button>
            <router-link v-else to="/desktop-manager" class="btn btn-hero">MY DESKTOPS</router-link>
            <router-link to="/courses" class="btn btn-hero-outline">Organise a course</router-link>
          </div>

          <p class="survey mt-4">
            Please evaluate this
            <a href="https://www.denbi.de" target="_blank" rel="noopener"><img :src="'images/logos/denbi-logo-white-text.svg'" alt="de.NBI" height="40"></a>
            service! Give your feedback
            <a href="https://www.surveymonkey.de/r/denbi-service?sc=hd-hub&tool=band" target="_blank" rel="noopener" class="faces">
              <i class="bi bi-emoji-smile text-success"></i><i class="bi bi-emoji-neutral text-warning"></i><i class="bi bi-emoji-frown text-danger"></i>
            </a>!
          </p>
        </div>
      </div>
    </div>
  </section>

  <section class="apps">
    <div class="container">
      <h2 class="h3 text-center mb-4">Available desktop applications</h2>
      <div class="row g-3">
        <div v-for="a in apps" :key="a.name" class="col-6 col-md-4 col-lg-3">
          <a :href="a.url" target="_blank" rel="noopener" class="app-tile">
            <img :src="'images/software/' + a.img" :alt="a.name" loading="lazy">
            <div class="app-overlay">
              <h3 class="h6">{{ a.name }}</h3>
              <p>{{ a.text }}</p>
              <span class="small">Details <i class="bi bi-box-arrow-up-right"></i></span>
            </div>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
