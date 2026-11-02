# BAND portal web

The web front end of the [BAND](https://github.com/embl-cba/band) portal
(Bioimage ANalysis Desktop): start page, desktop manager, the desktop and SSH
views (Guacamole), and the information pages. Vue 3, Vue Router and
Bootstrap 5, built with Vite into static files. It replaces eosc-js
(AngularJS 1.5).

It is served by nginx on the portal VM and talks only to the portal's own
backends, through the same reverse proxy:

| Path | Backend | Used for |
|---|---|---|
| `/client/api/` | portal client (Tomcat, `client.war`) | login (OIDC, in a popup), session, access token |
| `/kc/api/` | resource server (eosc-rs) | start/stop/list desktops, usage, VNC/SSH connection data |
| `/guacamole/` | Guacamole with the BAND extension | the desktop or terminal, in an iframe |

The connection to a desktop is handed to the Guacamole extension in a
short-lived cookie (`vnc-credentials-strudel-web` / `ssh-credentials-strudel-web`,
path `/`), as eosc-js did. URLs keep eosc-js's hash routes (`#/desktop-manager`,
`#/desktop-viewer/<job>`, ...), so old links work.

## Build

    npm ci
    npm run build      # dist/: copy its contents to the web root
    npm run dev        # development server

The built files use relative paths, so they work at any URL path. Settings
(backend paths, launch-form limits, the banner) are in `src/config.js`; the
applications on the start page in `src/apps.js`; the information pages are
plain HTML in `src/pages/`.

## Deployment

Each release has the built files as `band-portal-web-<version>.tar.gz`; the
BAND Ansible role `eosc_vd_portal` installs a pinned release (with its sha256).

## License

MIT (see LICENSE), as eosc-js.
