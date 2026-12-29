<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { history } from '@/data/company.js'

const { locale } = useI18n()

const byYear = computed(() => {
  const groups = []
  for (const h of history) {
    let g = groups.find((x) => x.year === h.year)
    if (!g) groups.push((g = { year: h.year, items: [] }))
    g.items.push({ month: h.month, text: h[locale.value] ?? h.ko })
  }
  return groups
})
</script>

<template>
  <ol class="timeline">
    <li v-for="g in byYear" :key="g.year" class="row">
      <span class="year">{{ g.year }}</span>
      <ul class="items">
        <li v-for="item in g.items" :key="item.month + item.text">
          <span class="month">{{ item.month }}</span>
          <span>{{ item.text }}</span>
        </li>
      </ul>
    </li>
  </ol>
</template>

<style scoped>
.timeline {
  list-style: none;
  position: relative;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 100px;
  top: 6px;
  bottom: 0;
  width: 2px;
  background: var(--color-border);
}

.row {
  display: flex;
  gap: 40px;
  margin-bottom: 28px;
  position: relative;
}

.row::after {
  content: '';
  position: absolute;
  left: 95px;
  top: 6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  border: 3px solid var(--color-primary);
}

.year {
  width: 80px;
  flex-shrink: 0;
  text-align: right;
  font-size: 22px;
  font-weight: 700;
  color: var(--color-primary-dark);
  line-height: 1.2;
}

.items {
  padding-left: 20px;
}

.items li {
  display: flex;
  gap: 12px;
  padding: 2px 0 6px;
}

.month {
  width: 36px;
  flex-shrink: 0;
  color: var(--color-cta);
  font-weight: 600;
}

@media (max-width: 600px) {
  .timeline::before,
  .row::after {
    display: none;
  }

  .row {
    flex-direction: column;
    gap: 6px;
  }

  .year {
    text-align: left;
  }

  .items {
    padding-left: 0;
  }
}
</style>
