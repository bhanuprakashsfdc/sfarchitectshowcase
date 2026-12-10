import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const htmlRoutes = [
  'index.html',
  'roadmap.html',
  'reference.html',
  'patterns.html',
  'journey.html',
  'cta-cases.html',
  'interview.html',
  'workbooks.html'
]

function staticHtmlRoutes() {
  const copyRoutes = () => {
    const distDir = path.resolve('dist')
    const indexPath = path.join(distDir, 'index.html')
    if (!fs.existsSync(indexPath)) return

    const routes = [...htmlRoutes]
    const projectsPath = path.resolve('public/projects.json')
    if (fs.existsSync(projectsPath)) {
      const { projects = [] } = JSON.parse(fs.readFileSync(projectsPath, 'utf8'))
      routes.push(...projects.map(project => `workbooks/${project.id}.html`))
    }

    for (const route of routes) {
      const output = path.join(distDir, route)
      fs.mkdirSync(path.dirname(output), { recursive: true })
      fs.copyFileSync(indexPath, output)
    }
  }

  return {
    name: 'static-html-routes',
    closeBundle() {
      copyRoutes()
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const pathname = req.url ? new URL(req.url, 'http://localhost').pathname : '/'
        if (pathname.endsWith('.html')) req.url = '/index.html'
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const pathname = req.url ? new URL(req.url, 'http://localhost').pathname : '/'
        if (pathname.endsWith('.html')) req.url = '/index.html'
        next()
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), staticHtmlRoutes()],
  server: {
    port: 3000
  }
})