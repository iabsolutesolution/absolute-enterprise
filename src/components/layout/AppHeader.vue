<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale } from '@/i18n/index.js'
import { menu } from '@/data/menu.js'
import { useLanding } from '@/composables/useLanding.js'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const { headerClear } = useLanding()

const megaOpen = ref(false)
const mobileOpen = ref(false)
const keyword = ref('')

// 랜딩의 우주 장면 위에서는 투명하게. 메뉴를 펼치면 읽기 쉽도록 흰색으로 돌아온다
const clear = computed(() => headerClear.value && !megaOpen.value && !mobileOpen.value)

watch(
  () => route.fullPath,
  () => {
    megaOpen.value = false
    mobileOpen.value = false
  }
)

function search() {
  const q = keyword.value.trim()
  if (!q) return
  router.push({ path: '/search', query: { q } })
  keyword.value = ''
}
</script>

<template>
  <header class="site-header" :class="{ clear }" @mouseleave="megaOpen = false">
    <div class="bar container">
      <RouterLink to="/" class="logo">Absolute<span>Solution</span></RouterLink>

      <nav class="gnb" @mouseenter="megaOpen = true" @focusin="megaOpen = true">
        <RouterLink v-for="item in menu" :key="item.to" :to="item.to" class="gnb-link">
          {{ t(item.label) }}
        </RouterLink>
      </nav>

      <div class="actions">
        <form class="search" role="search" @submit.prevent="search">
          <input v-model="keyword" type="search" :placeholder="t('search.placeholder')" :aria-label="t('search.label')" />
          <button type="submit" :aria-label="t('search.label')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </button>
        </form>
        <div class="lang">
          <button
            v-for="code in SUPPORTED_LOCALES"
            :key="code"
            :class="{ active: locale === code }"
            @click="setLocale(code)"
          >
            {{ code.toUpperCase() }}
          </button>
        </div>
        <RouterLink to="/support#quote" class="btn-cta">{{ t('nav.quoteRequest') }}</RouterLink>
        <button class="btn-mobile" :aria-expanded="mobileOpen" :aria-label="t('nav.menu')" @click="mobileOpen = !mobileOpen">
          <span /><span /><span />
        </button>
      </div>
    </div>

    <!-- 데스크톱: 본문 위에 겹쳐 뜨는 어두운 메가메뉴 (열 위치는 위 메뉴와 같은 격자) -->
    <div class="mega-panel" :class="{ open: megaOpen }">
      <div class="mega-inner">
        <div class="bar container">
          <span />
          <div class="mega-grid">
            <ul v-for="item in menu" :key="item.to" class="mega-col">
              <li v-for="sub in item.children" :key="sub.to + sub.label">
                <RouterLink :to="sub.to">{{ t(sub.label) }}</RouterLink>
              </li>
            </ul>
          </div>
          <span />
        </div>
      </div>
    </div>

    <!-- 모바일 메뉴 -->
    <div v-if="mobileOpen" class="mobile-menu">
      <form class="search mobile-search" role="search" @submit.prevent="search">
        <input v-model="keyword" type="search" :placeholder="t('search.placeholder')" :aria-label="t('search.label')" />
        <button type="submit">{{ t('search.label') }}</button>
      </form>
      <div v-for="item in menu" :key="item.to" class="m-group">
        <RouterLink :to="item.to" class="m-title">{{ t(item.label) }}</RouterLink>
        <ul>
          <li v-for="sub in item.children" :key="sub.to + sub.label">
            <RouterLink :to="sub.to">{{ t(sub.label) }}</RouterLink>
          </li>
        </ul>
      </div>
      <div class="m-extra">
        <div class="lang">
          <button
            v-for="code in SUPPORTED_LOCALES"
            :key="code"
            :class="{ active: locale === code }"
            @click="setLocale(code)"
          >
            {{ code.toUpperCase() }}
          </button>
        </div>
        <RouterLink to="/support#quote" class="btn-cta">{{ t('nav.quoteRequest') }}</RouterLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  border-bottom: 1px solid var(--color-border);
  transition: background 0.35s, border-color 0.35s;
}

/* 로고 | 메뉴 | 오른쪽 기능 — 메가메뉴도 같은 격자를 써서 열 위치를 맞춘다 */
.bar {
  display: grid;
  grid-template-columns: 220px 1fr 320px;
  align-items: center;
}

.site-header > .bar {
  height: 72px;
}

.logo {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-primary-dark);
  white-space: nowrap;
}

.logo span {
  color: var(--color-cta);
}

.gnb,
.mega-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  height: 100%;
}

.gnb-link {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 15px;
  white-space: nowrap;
  transition: color 0.2s;
}

.gnb-link:hover,
.gnb-link.router-link-active {
  color: var(--color-primary);
}

.gnb-link.router-link-active {
  box-shadow: inset 0 -3px 0 var(--color-primary);
}

.actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.search {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #cbd5e1;
}

.search input {
  width: 110px;
  border: none;
  outline: none;
  font: inherit;
  font-size: 13px;
  padding: 4px 2px;
  background: transparent;
}

.search button {
  background: none;
  border: none;
  color: var(--color-text-sub);
  width: 22px;
  height: 22px;
  padding: 2px;
}

.search button svg {
  width: 18px;
  height: 18px;
}

.lang {
  display: flex;
  gap: 6px;
}

.lang button {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 12px;
  padding: 0;
}

.lang button.active {
  color: var(--color-primary);
  font-weight: 700;
}

.btn-cta {
  background: var(--color-cta);
  color: #fff;
  padding: 7px 12px;
  font-size: 13px;
  white-space: nowrap;
  transition: background 0.2s;
}

.btn-cta:hover {
  background: var(--color-cta-dark);
}

.btn-mobile {
  display: none;
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  padding: 6px;
}

.btn-mobile span {
  display: block;
  height: 2px;
  background: var(--color-text);
  margin: 4px 0;
}

/* 랜딩의 우주 장면 위: 배경을 비우고 글자를 밝게 */
.site-header.clear {
  background: transparent;
  border-bottom-color: transparent;
}

.clear .logo,
.clear .gnb-link,
.clear .search input,
.clear .search button,
.clear .lang button.active {
  color: #fff;
}

.clear .logo span {
  color: var(--color-cta);
}

.clear .gnb-link.router-link-active {
  box-shadow: inset 0 -3px 0 #fff;
}

.clear .search {
  border-bottom-color: rgba(255, 255, 255, 0.55);
}

.clear .search input::placeholder,
.clear .lang button:not(.active) {
  color: #cbd5e1;
}

.clear .btn-mobile span {
  background: #fff;
}

/* 어두운 메가메뉴 */
.mega-panel {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  display: grid;
  grid-template-rows: 0fr;
  background: var(--color-navy);
  visibility: hidden;
  transition: grid-template-rows 0.25s ease, visibility 0.25s;
}

.mega-panel.open {
  grid-template-rows: 1fr;
  visibility: visible;
}

.mega-inner {
  min-height: 0;
  overflow: hidden;
}

.mega-col {
  text-align: center;
  padding: 18px 0 24px;
}

.mega-col + .mega-col {
  border-left: 1px solid rgba(255, 255, 255, 0.08);
}

.mega-col a {
  display: block;
  padding: 6px 0;
  font-size: 14px;
  color: #cbd5e1;
  transition: color 0.2s;
}

.mega-col a:hover {
  color: #fff;
}

.mobile-menu {
  display: none;
}

@media (max-width: 1100px) {
  .bar {
    grid-template-columns: 190px 1fr 210px;
  }

  .search,
  .lang {
    display: none;
  }
}

@media (max-width: 900px) {
  .site-header > .bar {
    height: 60px;
    grid-template-columns: 1fr auto;
  }

  .gnb,
  .mega-panel,
  .actions .btn-cta {
    display: none;
  }

  .btn-mobile {
    display: block;
  }

  .logo {
    font-size: 20px;
  }

  .mobile-menu {
    display: block;
    border-top: 1px solid var(--color-border);
    max-height: calc(100vh - 60px);
    overflow-y: auto;
    padding: 12px 18px 18px;
  }

  .mobile-search {
    display: flex;
    margin-bottom: 10px;
    border: 1px solid #cbd5e1;
  }

  .mobile-search input {
    flex: 1;
    width: auto;
    padding: 8px 10px;
    font-size: 16px;
  }

  .mobile-search button {
    width: auto;
    height: auto;
    padding: 0 14px;
    font-size: 14px;
    color: var(--color-text);
  }

  .m-group {
    border-bottom: 1px solid var(--color-border);
    padding: 10px 0;
  }

  .m-title {
    font-weight: 700;
  }

  .m-group ul {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin-top: 6px;
  }

  .m-group li a {
    font-size: 14px;
    color: #475569;
  }

  .m-extra {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 14px;
  }

  .m-extra .lang {
    display: flex;
    gap: 12px;
  }

  .m-extra .lang button {
    font-size: 14px;
  }
}
</style>
