import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pages } from './src/routes'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'portfolio-pages',
      enforce: 'post',
      apply: 'build',
      // Real directory entries keep direct visits and refreshes working on GitHub Pages.
      generateBundle(_, bundle) {
        const home = bundle['index.html']
        if (home?.type !== 'asset' || typeof home.source !== 'string')
          this.error('Missing homepage template')
        for (const page of pages) {
          if (page.id === 'home') continue
          const title = page.label + ' — Elliot Su'
          const source = home.source
            .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
            .replace(/(property="og:title" content=")[^"]+/, '$1' + title)
            .replace(
              /((?:name="description"|property="og:description") content=")[^"]+/g,
              '$1' + page.description,
            )
            .replace(
              /((?:rel="canonical" href|property="og:url" content)=")https:\/\/elliotsu\.com\/"/g,
              '$1https://elliotsu.com/' + page.path + '"',
            )
          this.emitFile({ type: 'asset', fileName: page.path + 'index.html', source })
        }
      },
    },
  ],
  base: '/',
})
