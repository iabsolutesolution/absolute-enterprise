<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { techTopics } from '@/data/tech.js'

const route = useRoute()
const { t, locale } = useI18n()

const topic = computed(() => techTopics.find((x) => x.slug === route.params.topic))
</script>

<template>
  <template v-if="topic">
    <SubVisual :title="t('nav.tech')" image="/images/product-custom.jpg" />

    <nav class="tabs container">
      <RouterLink v-for="x in techTopics" :key="x.slug" :to="`/tech/${x.slug}`">{{ t(`tech.${x.slug}`) }}</RouterLink>
    </nav>

    <article class="sub-section container tech">
      <p v-if="locale !== 'ko'" class="lang-note">{{ t('tech.koreanOnly') }}</p>
      <header class="title">
        <h2>{{ topic.title }}</h2>
        <p>{{ topic.lead }}</p>
      </header>

      <section v-for="s in topic.sections" :key="s.h" class="block">
        <h3>{{ s.h }}</h3>
        <div v-if="s.table" class="table-wrap">
          <table>
            <thead>
              <tr>
                <th v-for="h in s.table.head" :key="h">{{ h }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in s.table.rows" :key="row[0]">
                <td v-for="(cell, i) in row" :key="i">{{ cell }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-for="(p, i) in s.p" :key="`p${i}`">{{ p }}</p>
        <ul v-if="s.list">
          <li v-for="(item, i) in s.list" :key="`l${i}`">{{ item }}</li>
        </ul>
      </section>

      <div class="cta">
        <p>{{ t('tech.ctaText') }}</p>
        <div class="cta-buttons">
          <RouterLink :to="{ path: '/support', hash: '#quote' }" class="cta-btn primary">{{ t('tech.ctaQuote') }}</RouterLink>
          <RouterLink to="/board?category=docs" class="cta-btn secondary">{{ t('tech.ctaForm') }}</RouterLink>
        </div>
      </div>
    </article>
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

.tech {
  max-width: 1000px;
  color: #334155;
  line-height: 1.85;
}

.lang-note {
  background: #fff7ed;
  color: #9a3412;
  padding: 10px 14px;
  font-size: 14px;
  margin-bottom: 16px;
}

.title {
  border-bottom: 2px solid var(--color-navy-2);
  padding-bottom: 12px;
  margin-bottom: 28px;
}

.tech .title h2 {
  font-size: 26px;
  color: var(--color-navy-2);
  margin: 0 0 4px;
}

.tech .title h2::before {
  display: none;
}

.title p {
  color: var(--color-text-sub);
}

.block {
  margin-bottom: 32px;
}

.block h3 {
  font-size: 18px;
  color: var(--color-text);
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid var(--color-cta);
  line-height: 1.3;
}

.block p + p,
.block .table-wrap + p,
.block p + ul,
.block .table-wrap + ul {
  margin-top: 8px;
}

ul {
  list-style: disc;
  padding-left: 20px;
}

li + li {
  margin-top: 6px;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  min-width: 520px;
}

th {
  background: var(--color-navy-2);
  color: #fff;
  font-weight: 600;
  padding: 9px 8px;
  text-align: left;
}

td {
  padding: 9px 8px;
  border-bottom: 1px solid var(--color-border);
}

tbody tr:nth-child(even) {
  background: var(--color-bg-soft);
}

.cta {
  margin-top: 40px;
  padding: 24px;
  background: var(--color-bg-soft);
  text-align: center;
}

.cta p {
  margin-bottom: 14px;
}

/* 두 버튼을 같은 크기로 */
.cta-buttons {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.cta-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 180px;
  height: 50px;
  padding: 0 24px;
  font-size: 16px;
  font-weight: 600;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}

.cta-btn.primary {
  background: var(--color-cta);
  color: #fff;
  border: 1px solid var(--color-cta);
}

.cta-btn.primary:hover {
  background: var(--color-cta-dark);
}

.cta-btn.secondary {
  background: #fff;
  color: var(--color-text);
  border: 1px solid #cbd5e1;
}

.cta-btn.secondary:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

@media (max-width: 600px) {
  .cta-buttons {
    flex-direction: column;
  }

  .cta-btn {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .tabs a {
    padding: 11px 10px;
    font-size: 14px;
  }

  .tech .title h2 {
    font-size: 21px;
  }

  .tech {
    font-size: 15px;
  }
}
</style>
