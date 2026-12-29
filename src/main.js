import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router/routes.js'
import { i18n, initLocale } from './i18n/index.js'
import './styles/variables.css'
import './styles/base.css'

export const createApp = ViteSSG(
  App,
  {
    routes,
    scrollBehavior(to, from, saved) {
      if (saved) return saved
      // sticky 헤더 높이만큼 띄워서 섹션 제목이 가려지지 않게 함 (모바일은 헤더가 낮음)
      if (to.hash) {
        const header = typeof document !== 'undefined' && document.querySelector('.site-header')
        return { el: to.hash, top: (header ? header.offsetHeight : 120) + 12, behavior: 'smooth' }
      }
      return { top: 0 }
    }
  },
  ({ app, isClient }) => {
    app.use(i18n)
    // 화면이 뜨기 전에 언어를 정한다 (미리 만드는 페이지는 한국어)
    if (isClient) initLocale()
  }
)
