<template>
  <footer class="site-footer">
    <div class="container d-flex flex-wrap justify-content-center gap-3 py-3 small">
      <span>Copyright &copy; {{ new Date().getFullYear() }} EMBL</span>
      <router-link to="/privacypolicy">Privacy Notice</router-link>
      <router-link to="/accesspolicy">Terms of Use</router-link>
    </div>
  </footer>
</template>
