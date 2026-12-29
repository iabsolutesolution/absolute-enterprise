<script setup>
// 사이트 검색: 서버 없이 브라우저 안에서 제품 · 기술정보 · 게시판(사내 공지 제외)을 찾는다.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import { productCategories } from '@/data/products.js'
import { techTopics } from '@/data/tech.js'
import { listPosts, pickLocale } from '@/data/board.js'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()

const query = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const input = ref(query.value)
watch(query, (q) => (input.value = q))

function submit() {
  const q = input.value.trim()
  if (q) router.push({ path: '/search', query: { q } })
}

const flat = (v) => (Array.isArray(v) ? v.flat(Infinity).join(' ') : v ?? '')
const both = (obj, get) => [get(obj[locale.value] ?? obj.ko), get(obj.ko)].join(' ')

// 검색 대상 목록 (현재 언어 + 한국어 원문을 함께 넣어 어느 쪽으로 검색해도 찾게 함)
const index = computed(() => [
  ...productCategories.map((c) => ({
    type: 'product',
    to: `/products/${c.slug}`,
    title: t(`category.${c.key}`),
    snippet: (c[locale.value] ?? c.ko).summary,
    text: [c.code, c.slug, t(`category.${c.key}`), both(c, (x) => flat([x.summary, x.tag, x.features, x.uses, x.specs]))].join(' ')
  })),
  ...techTopics.map((x) => ({
    type: 'tech',
    to: `/tech/${x.slug}`,
    title: x.title,
    snippet: x.lead,
    text: [x.title, x.lead, flat(x.sections.map((s) => [s.h, s.p ?? [], s.list ?? [], s.table ? [s.table.head, s.table.rows] : []]))].join(' ')
  })),
  ...listPosts().map((p) => ({
    type: 'board',
    to: `/board/${p.no}`,
    title: pickLocale(p.title, locale.value),
    snippet: pickLocale(p.body, locale.value)?.[0] ?? '',
    date: p.date,
    text: [flat(Object.values(p.title)), flat(Object.values(p.body))].join(' ')
  }))
])

const results = computed(() => {
  const terms = query.value.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return index.value.filter((item) => {
    const hay = `${item.title} ${item.text}`.toLowerCase()
    return terms.every((term) => hay.includes(term))
  })
})
</script>

<template>
  <SubVisual :title="t('search.title')" />

  <section class="sub-section container search">
    <form class="box" role="search" @submit.prevent="submit">
      <input v-model="input" type="search" :placeholder="t('search.placeholder')" :aria-label="t('search.label')" />
      <button type="submit" class="btn-solid">{{ t('search.label') }}</button>
    </form>

    <template v-if="query">
      <p class="count">{{ t('search.count', { q: query, n: results.length }) }}</p>
      <ul v-if="results.length" class="results">
        <li v-for="r in results" :key="r.to">
          <RouterLink :to="r.to">
            <span class="type" :class="`t-${r.type}`">{{ t(`search.type.${r.type}`) }}</span>
            <strong>{{ r.title }}</strong>
            <span v-if="r.date" class="date">{{ r.date }}</span>
            <p>{{ r.snippet }}</p>
          </RouterLink>
        </li>
      </ul>
      <p v-else class="empty">{{ t('search.empty') }}</p>
    </template>
  </section>
</template>

<style scoped>
.search {
  max-width: 900px;
}

.box {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.box input {
  flex: 1;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  font: inherit;
  font-size: 16px;
}

.box input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.box button {
  border: none;
}

.count {
  color: var(--color-text-sub);
  margin-bottom: 10px;
}

.results {
  border-top: 2px solid var(--color-text);
}

.results li {
  border-bottom: 1px solid var(--color-border);
}

.results a {
  display: block;
  padding: 16px 4px;
}

.results a:hover strong {
  color: var(--color-primary);
}

.type {
  font-size: 12px;
  padding: 1px 8px;
  margin-right: 8px;
  vertical-align: 2px;
}

.t-product {
  background: #dbeafe;
  color: #1e40af;
}

.t-tech {
  background: #dcfce7;
  color: #166534;
}

.t-board {
  background: #ffedd5;
  color: #9a3412;
}

.results strong {
  font-size: 17px;
}

.date {
  font-size: 13px;
  color: #94a3b8;
  margin-left: 8px;
}

.results p {
  margin-top: 4px;
  font-size: 14px;
  color: var(--color-text-sub);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty {
  padding: 40px 0;
  text-align: center;
  color: #94a3b8;
}
</style>
