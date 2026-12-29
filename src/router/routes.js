export const routes = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
  { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') },
  { path: '/products', name: 'products', component: () => import('@/views/ProductsView.vue') },
  { path: '/products/:category', name: 'product-category', component: () => import('@/views/ProductCategoryView.vue') },
  { path: '/tech', redirect: '/tech/basics' },
  { path: '/tech/:topic', name: 'tech', component: () => import('@/views/TechView.vue') },
  { path: '/quality', name: 'quality', component: () => import('@/views/QualityView.vue') },
  { path: '/board', name: 'board', component: () => import('@/views/BoardListView.vue') },
  { path: '/board/:no', name: 'board-detail', component: () => import('@/views/BoardDetailView.vue') },
  { path: '/support', name: 'support', component: () => import('@/views/SupportView.vue') },
  { path: '/search', name: 'search', component: () => import('@/views/SearchView.vue') },
  { path: '/terms', name: 'terms', component: () => import('@/views/LegalView.vue'), meta: { doc: 'terms' } },
  { path: '/privacy', name: 'privacy', component: () => import('@/views/LegalView.vue'), meta: { doc: 'privacy' } },
  { path: '/credits', name: 'credits', component: () => import('@/views/CreditsView.vue') },

  // 예전 주소 → 새 주소 (링크가 끊기지 않도록)
  { path: '/products/smco-ferrite', redirect: '/products/ferrite' },
  { path: '/references', redirect: { path: '/about', hash: '#history' } },
  { path: '/quote', redirect: { path: '/support', hash: '#quote' } },

  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') }
]
