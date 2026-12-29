<script setup>
import { useI18n } from 'vue-i18n'
import { productCategories } from '@/data/products.js'

const { t } = useI18n()
</script>

<template>
  <section class="strip">
    <div class="container">
      <div class="head">
        <h2>{{ t('home.lineupTitle') }}</h2>
        <RouterLink to="/products" class="more">{{ t('home.more') }}</RouterLink>
      </div>
      <ul class="list">
        <li v-for="c in productCategories" :key="c.slug">
          <RouterLink :to="`/products/${c.slug}`" class="item">
            <div class="thumb">
              <img v-if="c.image" :src="c.image" :alt="t(`category.${c.key}`)" loading="lazy" width="300" height="200" />
              <span v-else class="placeholder">{{ c.code }}</span>
            </div>
            <span class="code">{{ c.code }}</span>
            <strong>{{ t(`category.${c.key}`) }}</strong>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.strip {
  padding: 56px 0;
}

.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  border-bottom: 2px solid var(--color-navy-2);
  padding-bottom: 10px;
  margin-bottom: 20px;
}

.head h2 {
  font-size: 22px;
}

.more {
  font-size: 13px;
  color: var(--color-text-sub);
}

.list {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
}

.thumb {
  aspect-ratio: 3 / 2;
  overflow: hidden;
  background: #e2e8f0;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}

.item:hover .thumb img {
  transform: scale(1.06);
}

.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: var(--color-navy-2);
  color: #bfdbfe;
  font-weight: 700;
  letter-spacing: 1px;
}

.code {
  display: block;
  margin-top: 10px;
  font-size: 12px;
  color: var(--color-navy-2);
  font-weight: 700;
}

.item strong {
  font-size: 15px;
}

.item:hover strong {
  color: var(--color-primary);
}

@media (max-width: 900px) {
  .list {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 600px) {
  .strip {
    padding: 36px 0;
  }

  .list {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}
</style>
