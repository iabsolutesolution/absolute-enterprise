<script setup>
// 이미지 출처: CC 라이선스 사진은 사이트에 출처를 표시해야 하므로 한곳에 모아 보여준다.
// 새 사진을 추가하면 products.js 의 gallery[].credit 또는 아래 others 에 함께 적는다.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import { productCategories } from '@/data/products.js'

const { t } = useI18n()

const others = [
  { file: 'hero-factory.jpg', credit: 'Unsplash (pWUyHVJgLhg)', url: 'https://unsplash.com/photos/pWUyHVJgLhg' },
  { file: 'hero-warehouse.jpg', credit: 'Unsplash (-aCrA9FmT8Y)', url: 'https://unsplash.com/photos/-aCrA9FmT8Y' },
  { file: 'product-custom.jpg', credit: 'Unsplash (sxtClAGwRck)', url: 'https://unsplash.com/photos/sxtClAGwRck' }
]

const productCredits = computed(() =>
  productCategories.flatMap((c) =>
    (c.gallery ?? []).filter((g) => g.credit).map((g) => ({ file: g.src.split('/').pop(), credit: g.credit, category: c.key }))
  )
)
</script>

<template>
  <SubVisual :title="t('credits.title')" />

  <section class="sub-section container credits">
    <p class="desc">{{ t('credits.desc') }}</p>
    <table>
      <thead>
        <tr>
          <th>{{ t('credits.image') }}</th>
          <th>{{ t('credits.source') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in productCredits" :key="c.file">
          <td>{{ t(`category.${c.category}`) }} · {{ c.file }}</td>
          <td>{{ c.credit }}</td>
        </tr>
        <tr v-for="o in others" :key="o.file">
          <td>{{ o.file }}</td>
          <td><a :href="o.url" target="_blank" rel="noopener noreferrer">{{ o.credit }}</a></td>
        </tr>
      </tbody>
    </table>
    <p class="license">
      CC BY 3.0: https://creativecommons.org/licenses/by/3.0/ · CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/ ·
      CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/ ·
      Unsplash License: https://unsplash.com/license
    </p>
  </section>
</template>

<style scoped>
.credits {
  max-width: 900px;
}

.desc {
  color: var(--color-text-sub);
  margin-bottom: 16px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  border-top: 2px solid var(--color-text);
}

th,
td {
  padding: 10px 8px;
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  word-break: break-all;
}

th {
  background: var(--color-bg-soft);
}

td a {
  color: var(--color-primary);
}

.license {
  margin-top: 16px;
  font-size: 12px;
  color: #94a3b8;
  word-break: break-all;
}
</style>
