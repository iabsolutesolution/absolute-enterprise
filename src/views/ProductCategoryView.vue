<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { productCategories } from '@/data/products.js'

const route = useRoute()
const { t, locale } = useI18n()

const category = computed(() => productCategories.find((c) => c.slug === route.params.category))
const content = computed(() => category.value && (category.value[locale.value] ?? category.value.ko))
const gallery = computed(() => {
  const c = category.value
  if (!c) return []
  if (c.gallery?.length) return c.gallery
  return c.image ? [{ src: c.image, caption: null }] : []
})
const caption = (c) => c?.[locale.value] ?? c?.ko
</script>

<template>
  <template v-if="category">
    <SubVisual :title="t('nav.products')" />

    <nav class="tabs container">
      <RouterLink v-for="c in productCategories" :key="c.slug" :to="`/products/${c.slug}`">
        {{ t(`category.${c.key}`) }}
      </RouterLink>
    </nav>

    <section class="sub-section container product">
      <header class="title">
        <h2>{{ category.code }}</h2>
        <span>{{ t(`category.${category.key}`) }}</span>
      </header>
      <p class="summary">{{ content.summary }}</p>

      <div v-if="gallery.length" class="gallery">
        <figure v-for="g in gallery" :key="g.src">
          <img :src="g.src" :alt="caption(g.caption) || t(`category.${category.key}`)" loading="lazy" />
          <figcaption v-if="g.caption">
            {{ caption(g.caption) }}
            <small v-if="g.credit" class="credit">{{ g.credit }}</small>
          </figcaption>
        </figure>
      </div>
      <div v-else class="no-photo">{{ category.code }} · {{ t('product.photoPreparing') }}</div>

      <div class="box features">
        <div class="box-label">{{ t('product.features') }}</div>
        <ul>
          <li v-for="(f, i) in content.features" :key="i">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
              <path d="M5 12l5 5 9-10" />
            </svg>
            {{ f }}
          </li>
        </ul>
      </div>

      <div class="box uses">
        <h3>{{ t('product.uses') }}</h3>
        <p>{{ content.uses }}</p>
      </div>

      <h3 class="block-title">{{ t('product.specsTitle') }}</h3>
      <dl class="specs">
        <template v-for="[label, value] in content.specs" :key="label">
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </template>
      </dl>

      <template v-if="category.grades">
        <h3 class="block-title">{{ t('product.gradeTable') }}</h3>
        <div v-if="category.grades.rows.length" class="table-wrap">
          <table class="grades">
            <thead>
              <tr>
                <th v-for="col in category.grades.columns" :key="col">{{ col }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in category.grades.rows" :key="row[0]">
                <td v-for="(cell, i) in row" :key="i">{{ cell }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="grade-pending">
          <p>{{ content.gradeNote }}</p>
          <p>{{ t('product.gradePending') }}</p>
          <RouterLink to="/tech/grades">{{ t('product.gradeGuide') }} ›</RouterLink>
        </div>
      </template>

      <div class="cta">
        <RouterLink
          :to="{ path: '/support', query: { product: t(`category.${category.key}`) }, hash: '#quote' }"
          class="btn-solid"
        >
          {{ t('product.inquiry') }}
        </RouterLink>
      </div>
    </section>
  </template>
  <NotFoundView v-else />
</template>

<style scoped>
.tabs {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--color-border);
}

.tabs a {
  padding: 14px 22px;
  color: var(--color-text-sub);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}

.tabs a.router-link-active {
  color: var(--color-navy-2);
  font-weight: 700;
  border-bottom-color: var(--color-navy-2);
}

.product {
  max-width: 1000px;
}

.title {
  display: flex;
  align-items: baseline;
  gap: 12px;
  border-bottom: 2px solid var(--color-navy-2);
  padding-bottom: 10px;
}

.product .title h2 {
  font-size: 28px;
  color: var(--color-navy-2);
  margin: 0;
}

.product .title h2::before {
  display: none;
}

.title span {
  font-size: 16px;
  color: var(--color-text-sub);
}

.summary {
  margin: 14px 0 24px;
  color: #334155;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.gallery figure {
  border: 1px solid var(--color-border);
}

.gallery img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.gallery figcaption {
  font-size: 13px;
  color: var(--color-text-sub);
  padding: 8px 12px;
  border-top: 1px solid var(--color-border);
}

.credit {
  display: block;
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

.no-photo {
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-navy-2);
  color: #bfdbfe;
  font-weight: 600;
  margin-bottom: 32px;
}

.box {
  margin-bottom: 20px;
}

.features {
  display: grid;
  grid-template-columns: 140px 1fr;
  background: var(--color-bg-soft);
}

.box-label {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  border-right: 1px solid var(--color-border);
}

.features ul {
  padding: 20px 24px;
}

.features li {
  display: flex;
  gap: 10px;
  padding: 5px 0;
  line-height: 1.7;
}

.features svg {
  width: 18px;
  height: 18px;
  color: var(--color-navy-2);
  flex-shrink: 0;
  margin-top: 4px;
}

.uses {
  border: 1px solid var(--color-border);
  padding: 20px 24px;
  text-align: center;
}

.uses h3 {
  font-size: 17px;
  margin-bottom: 6px;
}

.uses p {
  color: #475569;
  line-height: 1.9;
}

.block-title {
  font-size: 18px;
  margin: 32px 0 10px;
}

.specs {
  display: grid;
  grid-template-columns: 120px 1fr;
  border-top: 2px solid var(--color-text);
}

.specs dt,
.specs dd {
  padding: 11px 10px;
  border-bottom: 1px solid var(--color-border);
  font-size: 15px;
}

.specs dt {
  background: var(--color-bg-soft);
  font-weight: 600;
}

.table-wrap {
  overflow-x: auto;
}

.grades {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
  font-size: 14px;
  min-width: 640px;
}

.grades th {
  background: var(--color-navy-2);
  color: #fff;
  padding: 10px 6px;
  font-weight: 600;
}

.grades td {
  padding: 9px 6px;
  border-bottom: 1px solid var(--color-border);
}

.grades tbody tr:nth-child(even) {
  background: var(--color-bg-soft);
}

.grade-pending {
  border: 1px dashed #cbd5e1;
  padding: 18px 20px;
  font-size: 15px;
}

.grade-pending p + p {
  color: var(--color-text-sub);
  margin-top: 4px;
}

.grade-pending a {
  display: inline-block;
  margin-top: 8px;
  color: var(--color-primary);
}

.cta {
  text-align: center;
  margin-top: 36px;
}

.cta .btn-solid {
  padding: 13px 36px;
}

@media (max-width: 600px) {
  .tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    padding: 0;
  }

  .tabs a {
    padding: 11px 4px;
    text-align: center;
    font-size: 13px;
    border-bottom: 1px solid var(--color-border);
  }

  .product .title h2 {
    font-size: 22px;
  }

  .features {
    grid-template-columns: 1fr;
  }

  .box-label {
    justify-content: flex-start;
    padding: 14px 18px 0;
    border-right: none;
    font-size: 16px;
  }

  .features ul {
    padding: 8px 18px 16px;
  }

  .uses {
    padding: 16px;
    text-align: left;
  }

  .specs {
    grid-template-columns: 84px 1fr;
  }

  .cta .btn-solid {
    display: block;
  }
}
</style>
