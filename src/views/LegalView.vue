<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import { terms, privacy } from '@/data/legal.js'

const route = useRoute()
const { t, locale } = useI18n()

const doc = computed(() => (route.meta.doc === 'privacy' ? privacy : terms))
</script>

<template>
  <SubVisual :title="doc.title" />

  <article class="sub-section container legal">
    <nav class="switch">
      <RouterLink to="/terms">{{ terms.title }}</RouterLink>
      <RouterLink to="/privacy">{{ privacy.title }}</RouterLink>
    </nav>

    <p v-if="locale !== 'ko'" class="lang-note">{{ t('legal.koreanOnly') }}</p>
    <p class="effective">{{ t('legal.effective') }}: {{ doc.effective }}</p>
    <p class="intro">{{ doc.intro }}</p>

    <section v-for="s in doc.sections" :key="s.h">
      <h2>{{ s.h }}</h2>
      <p v-for="(p, i) in s.p" :key="`p${i}`">{{ p }}</p>
      <ul v-if="s.list">
        <li v-for="(item, i) in s.list" :key="`l${i}`">{{ item }}</li>
      </ul>
    </section>

    <p v-if="doc.outro" class="outro">{{ doc.outro }}</p>
  </article>
</template>

<style scoped>
.legal {
  max-width: 900px;
  color: #334155;
  line-height: 1.85;
}

.switch {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
}

.switch a {
  padding: 8px 18px;
  border: 1px solid var(--color-border);
  font-size: 14px;
  color: var(--color-text-sub);
}

.switch a.router-link-exact-active {
  background: var(--color-text);
  border-color: var(--color-text);
  color: #fff;
}

.lang-note {
  background: #fff7ed;
  color: #9a3412;
  padding: 10px 14px;
  font-size: 14px;
  margin-bottom: 16px;
}

.effective {
  font-size: 13px;
  color: #94a3b8;
}

.intro {
  margin: 8px 0 28px;
  padding: 16px 18px;
  background: var(--color-bg-soft);
}

section {
  margin-bottom: 26px;
}

.legal h2 {
  font-size: 17px;
  margin-bottom: 8px;
  color: var(--color-text);
}

.legal h2::before {
  display: none;
}

section p + p,
section p + ul,
section ul + p {
  margin-top: 6px;
}

ul {
  list-style: disc;
  padding-left: 20px;
}

li + li {
  margin-top: 4px;
}

.outro {
  border-top: 1px solid var(--color-border);
  padding-top: 16px;
  font-size: 14px;
}

@media (max-width: 600px) {
  .legal {
    font-size: 15px;
  }
}
</style>
