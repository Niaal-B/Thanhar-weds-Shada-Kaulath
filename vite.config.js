import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// WhatsApp needs a full https:// address for the preview image. Vercel and Netlify provide
// the site's address during the build; on any other host, set SITE_URL.
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env
const site = (SITE_URL || (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) || NETLIFY_URL || '').replace(/\/+$/, '')

const shareLinks = {
  name: 'share-links',
  transformIndexHtml(html, { server }) {
    if (!site && !server) console.warn('\nSITE_URL is not set: the WhatsApp preview image will not show for this build.\n')
    return html.replaceAll('__SITE__', site)
  },
}

export default defineConfig({ plugins: [react(), shareLinks], base: './' })
