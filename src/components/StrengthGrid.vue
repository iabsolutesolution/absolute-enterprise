<script setup>
import { useI18n } from 'vue-i18n'
import { strengths } from '@/data/company.js'

const { locale } = useI18n()
const pick = (s) => s[locale.value] ?? s.ko
</script>

<template>
  <ul class="strengths">
    <li v-for="s in strengths" :key="s.icon">
      <span class="num">{{ String(strengths.indexOf(s) + 1).padStart(2, '0') }}</span>
      <h3>{{ pick(s)[0] }}</h3>
      <p>{{ pick(s)[1] }}</p>
    </li>
  </ul>
</template>

<style scoped>
.strengths {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

li {
  border: 1px solid var(--color-border);
  padding: 24px 20px;
  transition: border-color 0.2s;
}

li:hover {
  border-color: var(--color-primary);
}

.num {
  color: var(--color-cta);
  font-weight: 700;
  font-size: 14px;
}

h3 {
  font-size: 18px;
  margin: 6px 0 8px;
}

p {
  font-size: 14px;
  color: var(--color-text-sub);
}

@media (max-width: 900px) {
  .strengths {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .strengths {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  li {
    padding: 18px;
  }
}
</style>
