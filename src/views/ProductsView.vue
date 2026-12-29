<script setup>
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import { productCategories } from '@/data/products.js'

const { t, locale } = useI18n()
const pick = (c) => c[locale.value] ?? c.ko
</script>

<template>
  <SubVisual :title="t('nav.products')" />

  <section class="sub-section container">
    <ul class="cards">
      <li v-for="c in productCategories" :key="c.slug">
        <RouterLink :to="`/products/${c.slug}`" class="card">
          <div v-if="c.image" class="thumb" :style="{ backgroundImage: `url(${c.image})` }" />
          <div v-else class="thumb no-image">{{ c.code }}</div>
          <div class="body">
            <h3>{{ t(`category.${c.key}`) }}</h3>
            <p>{{ pick(c).summary }}</p>
            <span class="tag">{{ pick(c).tag }}</span>
          </div>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.card {
  display: flex;
  border: 1px solid var(--color-border);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
}

.thumb {
  width: 180px;
  flex-shrink: 0;
  background-size: cover;
  background-position: center;
}

.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-navy-2);
  color: #bfdbfe;
  font-weight: 700;
  font-size: 14px;
  text-align: center;
}

.body {
  padding: 22px;
}

.body h3 {
  font-size: 19px;
}

.body p {
  font-size: 14px;
  color: var(--color-text-sub);
  margin: 6px 0 12px;
}

.tag {
  font-size: 12px;
  background: #eff6ff;
  color: var(--color-primary-dark);
  padding: 2px 8px;
}

@media (max-width: 900px) {
  .cards {
    grid-template-columns: 1fr;
  }

  .thumb {
    width: 120px;
  }
}
</style>
