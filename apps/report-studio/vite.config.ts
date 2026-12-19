import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins:[
    react(),tailwind(),
    {
      name:'allow-vite-refresh-preamble',
      apply:'serve',
      // React Refresh injects an inline module in development. Production keeps the strict policy.
      transformIndexHtml(html){
        return html.replace("default-src 'self';","default-src 'self'; script-src 'self' 'unsafe-inline';")
      }
    }
  ]
})
