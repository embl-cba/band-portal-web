// Backend endpoints and limits, as in eosc-js's app.js settings. All paths are
// site-relative, so the app works under / and under a test path like /new/.
export const config = {
  client: {
    base: '/client/',           // portal backend (client.war)
    api: '/client/api/',
    login: 'login',             // /client/login?service=eosc starts the OIDC login
    service: 'eosc',
    logout: 'end_session',
    sessionInfo: 'session_info',
    accessToken: 'access_token'
  },
  // eosc-rs (resource server), behind the reverse proxy
  server: {
    api: '/kc/api/',
    exists: 'execute/exists',
    usage: 'execute/getusage',
    start: 'execute/startserver',
    stop: 'execute/stop',
    list: 'execute/listall',
    execHost: 'execute/exechost',
    vncDisplay: 'execute/vncdisplay',
    vncTunnel: 'startvnctunnel',
    otp: 'execute/otp',
    running: 'execute/running',
    sshKey: 'execute/sshprivatekey'
  },
  guacamole: '/guacamole/',
  guacConfigName: 'EOSC',

  maxDesktops: 1,
  maxRetryOnServerError: 3,
  sessionRefreshMs: 5 * 60 * 1000,

  // limits of the launch form (the old portal's)
  desktop: {
    defaults: { ppn: 2, mem: 4, gpu: 0, days: 2, resolution: '1900x900' },
    ppn: { min: 1, max: 4 },
    mem: { min: 2, max: 40 },
    gpu: { min: 0, max: 1 },
    days: { min: 1, max: 14 },
    resolutions: ['2560x1440', '1920x1200', '1920x1080', '1900x900', '1280x778', '1024x768']
  },

  // shown on top of every page while set; '' for none (HTML allowed)
  banner: '<strong>Upcoming courses:</strong> BAND will be under maintenance from <strong>October 27, 2026 to November 15, 2026</strong>. During this period, BAND will not be available.'
}
