<script setup>
import { ui } from '../ui.js'
</script>

<template>
  <div class="toast-stack">
    <div v-for="t in ui.toasts" :key="t.id" class="toast show" role="status">
      <div class="toast-body">{{ t.message }}</div>
    </div>
  </div>

  <template v-if="ui.dialog">
    <div class="modal d-block" tabindex="-1" role="dialog" @keydown.esc="ui.dialog.resolve(false)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">{{ ui.dialog.title }}</h5></div>
          <div class="modal-body"><p class="mb-0">{{ ui.dialog.message }}</p></div>
          <div class="modal-footer">
            <button v-if="ui.dialog.cancel" class="btn btn-outline-secondary" @click="ui.dialog.resolve(false)">{{ ui.dialog.cancel }}</button>
            <button class="btn btn-primary" autofocus @click="ui.dialog.resolve(true)">{{ ui.dialog.ok }}</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop show"></div>
  </template>
</template>
