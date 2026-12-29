import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { productCategories } from './src/data/products.js'
import { techTopics } from './src/data/tech.js'

// 게시글 상세 페이지를 미리 만들 번호 목록. 형식 오류는 src/data/board.js 검사에서 자세히 알려준다.
function boardPostNumbers() {
  try {
    const posts = JSON.parse(readFileSync(new URL('./content/board/posts.json', import.meta.url), 'utf8'))
    return posts.filter((p) => p && p.draft !== true && Number.isInteger(p.no)).map((p) => p.no)
  } catch {
    return []
  }
}

// 푸터에 표시할 버전. .version 파일이 없으면 빈 값 → 푸터에 표시하지 않음
function siteVersion() {
  try {
    return readFileSync(new URL('./.version', import.meta.url), 'utf8').trim()
  } catch {
    return ''
  }
}

export default defineConfig(({ mode }) => {
  // .env 의 STAFF_PASSWORD(VITE_ 접두사 없음 → 번들에 평문으로 들어가지 않음)를
  // SHA-256 해시로만 바꿔서 사이트에 넣는다. 비어 있으면 사내 공지는 항상 잠김.
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), '')
  const staffPassword = (env.STAFF_PASSWORD || '').trim()
  const staffHash = staffPassword ? createHash('sha256').update(staffPassword, 'utf8').digest('hex') : ''

  return {
    plugins: [vue()],
    define: {
      __STAFF_PASSWORD_HASH__: JSON.stringify(staffHash),
      __SITE_VERSION__: JSON.stringify(siteVersion())
    },
    server: { port: 7222, strictPort: true },
    preview: { port: 7222, strictPort: true, allowedHosts: ['magnet.ochi.trade'] },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
    },
    ssgOptions: {
      dirStyle: 'nested',
      includedRoutes(paths) {
        // 다른 주소로 넘겨주기만 하는 예전 주소는 미리 만들지 않는다
        const redirectOnly = ['/tech', '/products/smco-ferrite', '/references', '/quote']
        return paths.flatMap((path) => {
          if (redirectOnly.includes(path)) return []
          if (path === '/products/:category') return productCategories.map((c) => `/products/${c.slug}`)
          if (path === '/board/:no') return boardPostNumbers().map((no) => `/board/${no}`)
          if (path === '/tech/:topic') return techTopics.map((x) => `/tech/${x.slug}`)
          return path.includes(':') ? [] : [path]
        })
      }
    }
  }
})
