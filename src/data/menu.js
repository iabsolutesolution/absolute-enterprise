import { productCategories } from './products.js'
import { techTopics } from './tech.js'

// 헤더 메가메뉴 구조. label은 i18n 키, rawLabel은 번역 없이 그대로 쓰는 글자.
export const menu = [
  {
    to: '/about',
    label: 'nav.about',
    children: [
      { to: '/about#overview', label: 'menu.overview' },
      { to: '/about#strengths', label: 'menu.strengths' },
      { to: '/about#history', label: 'menu.historyRefs' },
      { to: '/about#location', label: 'menu.location' }
    ]
  },
  {
    to: '/products',
    label: 'nav.products',
    children: productCategories.map((c) => ({ to: `/products/${c.slug}`, label: `category.${c.key}` }))
  },
  {
    to: '/tech/basics',
    label: 'nav.tech',
    children: techTopics.map((topic) => ({ to: `/tech/${topic.slug}`, label: `tech.${topic.slug}` }))
  },
  {
    to: '/quality',
    label: 'nav.quality',
    children: [
      { to: '/quality#qc', label: 'menu.qc' },
      { to: '/quality#process', label: 'menu.process' },
      { to: '/quality#docs', label: 'menu.docs' }
    ]
  },
  {
    to: '/board',
    label: 'nav.board',
    children: ['notice', 'news', 'docs', 'staff'].map((c) => ({
      to: `/board?category=${c}`,
      label: `board.cat.${c}`
    }))
  },
  {
    to: '/support',
    label: 'nav.support',
    children: [
      { to: '/support#quote', label: 'menu.quote' },
      { to: '/support#contact', label: 'menu.contact' }
    ]
  }
]
