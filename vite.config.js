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
  'blog.html',
  'integrations.html',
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
    const blogPath = path.resolve('src/blogPosts.js')
    if (fs.existsSync(blogPath)) {
      const source = fs.readFileSync(blogPath, 'utf8')
      const slugs = [...source.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(match => `blog/${match[1]}.html`)
      routes.push(...slugs)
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
        if (pathname.endsWith('.html') && !pathname.startsWith('/integrations/')) req.url = '/index.html'
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const pathname = req.url ? new URL(req.url, 'http://localhost').pathname : '/'
        if (pathname.endsWith('.html') && !pathname.startsWith('/integrations/')) req.url = '/index.html'
        next()
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), staticHtmlRoutes()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'data-interview-core': [
            './src/interviewQuestionsNoob.js',
            './src/interviewQuestionsIntermediate.js',
            './src/interviewQuestionsSenior.js',
            './src/interviewQuestionsAdvanced.js'
          ],
          'data-interview-prep': ['./src/interviewQuestionsPrepPack.js'],
          'data-interview-added': ['./src/interviewQuestionsAdded.js'],
          'ui-mermaid': ['./src/MermaidBlock.jsx'],
          'data-architecture': [
            './src/architectCurriculum.js',
            './src/architectPatterns.js',
            './src/architectReferenceData.js',
            './src/caseStudies.js',
            './src/journeyTemplates.js'
          ]
        }
      }
    }
  },
  server: {
    port: 3000
  }
})