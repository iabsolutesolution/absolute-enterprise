<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LandingFilm from '@/components/landing/LandingFilm.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import NoticePopup from '@/components/NoticePopup.vue'
import { useLanding } from '@/composables/useLanding.js'

const { filmOn, startOnFirstVisit, closeLanding } = useLanding()

// 랜딩은 메인 주소로 처음 들어왔을 때만 튼다 (다른 페이지로 바로 들어오면 틀지 않음)
if (!import.meta.env.SSR) startOnFirstVisit(useRoute().path)

// 다른 페이지로 이동하기 직전에 랜딩을 접는다. 뒤로 왔을 때 스크롤 위치가 맞도록 이동 전에 처리
useRouter().beforeResolve(async (to) => {
  if (to.path !== '/') await closeLanding()
})

// index.html에서 걸어 둔 첫 방문 가림막을 걷는다
onMounted(() => document.documentElement.classList.remove('landing-pending'))
</script>

<template>
  <LandingFilm v-if="filmOn" />
  <AppHeader />
  <main>
    <RouterView />
  </main>
  <AppFooter />
  <NoticePopup />
</template>
