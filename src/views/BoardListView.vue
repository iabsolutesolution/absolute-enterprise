<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import StaffGate from '@/components/StaffGate.vue'
import { CATEGORIES, listPosts, pickLocale } from '@/data/board.js'

const route = useRoute()
const { t, locale } = useI18n()

const category = computed(() => (CATEGORIES.includes(route.query.category) ? route.query.category : ''))
const posts = computed(() => listPosts(category.value || undefined))
const tabs = computed(() => [{ value: '', label: t('board.all') }, ...CATEGORIES.map((c) => ({ value: c, label: t(`board.cat.${c}`) }))])
</script>

<template>
  <SubVisual :title="t('nav.board')" image="/images/hero-warehouse.jpg" />

  <section class="sub-section container">
    <nav class="tabs">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.value"
        :to="tab.value ? { path: '/board', query: { category: tab.value } } : '/board'"
        :class="{ active: category === tab.value }"
      >
        {{ tab.label }}
      </RouterLink>
      <span class="total">{{ t('board.total', { n: posts.length }) }}</span>
    </nav>

    <StaffGate :active="category === 'staff'">
    <div class="list">
      <div class="row head" aria-hidden="true">
        <span class="no">{{ t('board.no') }}</span>
        <span class="cat">{{ t('board.category') }}</span>
        <span class="subject">{{ t('board.subject') }}</span>
        <span class="date">{{ t('board.date') }}</span>
      </div>

      <RouterLink
        v-for="post in posts"
        :key="post.no"
        :to="`/board/${post.no}`"
        class="row"
        :class="{ pinned: post.pinned }"
      >
        <span class="no">
          <em v-if="post.pinned" class="badge">{{ t('board.pinned') }}</em>
          <template v-else>{{ post.no }}</template>
        </span>
        <span class="cat" :class="`c-${post.category}`">{{ t(`board.cat.${post.category}`) }}</span>
        <span class="subject">
          {{ pickLocale(post.title, locale) }}
          <small v-if="post.attachments.length" class="file">FILE</small>
        </span>
        <span class="date">{{ post.date }}</span>
      </RouterLink>

      <p v-if="!posts.length" class="empty">{{ t('board.empty') }}</p>
    </div>
    </StaffGate>
  </section>
</template>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 16px;
}

.tabs a {
  padding: 10px 18px;
  color: var(--color-text-sub);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}

.tabs a.active {
  color: var(--color-primary);
  font-weight: 700;
  border-bottom-color: var(--color-primary);
}

.total {
  margin-left: auto;
  padding: 10px 0;
  font-size: 13px;
  color: #94a3b8;
}

.list {
  border-top: 2px solid var(--color-text);
}

.row {
  display: grid;
  grid-template-columns: 70px 100px 1fr 110px;
  align-items: center;
  border-bottom: 1px solid var(--color-border);
  font-size: 15px;
}

.row > span {
  padding: 14px 8px;
}

.row.head {
  background: var(--color-bg-soft);
  font-size: 14px;
  color: #475569;
}

.row.head > span {
  padding: 10px 8px;
}

a.row:hover .subject {
  color: var(--color-primary);
}

.row.pinned {
  background: #fffaf5;
}

.row.pinned .subject {
  font-weight: 600;
}

.no,
.date {
  text-align: center;
  color: var(--color-text-sub);
  font-size: 14px;
}

.badge {
  font-style: normal;
  background: var(--color-cta);
  color: #fff;
  font-size: 12px;
  padding: 2px 8px;
}

.cat {
  font-size: 14px;
}

.c-notice {
  color: #c2410c;
}

.c-news {
  color: var(--color-primary-dark);
}

.c-docs {
  color: #047857;
}

.c-staff {
  color: #7c3aed;
}

.file {
  font-size: 11px;
  border: 1px solid #cbd5e1;
  color: var(--color-text-sub);
  padding: 0 5px;
  margin-left: 6px;
  vertical-align: 2px;
}

.empty {
  text-align: center;
  padding: 48px 0;
  color: #94a3b8;
}

@media (max-width: 600px) {
  .tabs {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .tabs a {
    padding: 10px 4px;
    text-align: center;
    font-size: 14px;
  }

  .total {
    grid-column: 1 / -1;
    text-align: right;
  }

  .row.head {
    display: none;
  }

  .row {
    grid-template-columns: auto 1fr;
    grid-template-areas:
      'cat date'
      'subject subject';
    padding: 12px 4px;
  }

  .row > span {
    padding: 0;
  }

  .no {
    display: none;
  }

  .cat {
    grid-area: cat;
    font-size: 12px;
  }

  .row.pinned .cat::before {
    content: '●';
    color: var(--color-cta);
    margin-right: 4px;
  }

  .date {
    grid-area: date;
    text-align: right;
    font-size: 12px;
  }

  .subject {
    grid-area: subject;
    margin-top: 4px;
  }
}
</style>
