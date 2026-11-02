// Hash URLs as in eosc-js (#/desktop-manager, #/accesspolicy, ...), so old
// links and bookmarks keep working, and no server-side rewrite is needed.
import { createRouter, createWebHashHistory } from 'vue-router'
import { session, checkSession } from './session.js'
import Landing from './views/Landing.vue'
import DesktopManager from './views/DesktopManager.vue'
import DesktopConnect from './views/DesktopConnect.vue'
import TextPage from './views/TextPage.vue'

const page = (path, name, title) =>
  ({ path, component: TextPage, props: { name, title } })

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Landing },
    { path: '/eosc-landingpage', redirect: '/' },
    { path: '/desktop-manager', component: DesktopManager, meta: { login: true } },
    { path: '/desktop-viewer/:id', component: DesktopConnect, props: r => ({ id: r.params.id, mode: 'vnc' }),
      meta: { login: true, fullscreen: true } },
    { path: '/desktop-ssh/:id', component: DesktopConnect, props: r => ({ id: r.params.id, mode: 'ssh' }),
      meta: { login: true, fullscreen: true } },
    page('/about', 'about', 'Resources'),
    page('/contact', 'contact', 'Contact'),
    page('/support', 'contact', 'Contact'),
    page('/ack', 'ack', 'Acknowledgement'),
    page('/status', 'status', 'Status'),
    page('/courses', 'courses', 'Organise a course'),
    page('/accesspolicy', 'accesspolicy', 'Terms of Use'),
    page('/privacypolicy', 'privacypolicy', 'Privacy Notice'),
    { path: '/:rest(.*)*', redirect: '/' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

// pages that need a login: check the session, else back to the start page
router.beforeEach(async to => {
  if (!to.meta.login) return true
  if (session.loggedIn || await checkSession()) return true
  return '/'
})
