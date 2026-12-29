<script setup>
import HeroMain from '@/components/home/HeroMain.vue'
import QuickTiles from '@/components/home/QuickTiles.vue'
import ProductStrip from '@/components/home/ProductStrip.vue'
import NoticeStrip from '@/components/home/NoticeStrip.vue'
import LocationBand from '@/components/home/LocationBand.vue'
</script>

<template>
  <HeroMain />
  <!-- 랜딩의 우주 배경이 히어로 아래 섹션에는 비치지 않도록 배경색을 깐다 -->
  <div class="sections">
    <QuickTiles />
    <ProductStrip />
    <NoticeStrip />
    <LocationBand />
  </div>
</template>

<style scoped>
.sections {
  background: var(--color-bg);
}
</style>
