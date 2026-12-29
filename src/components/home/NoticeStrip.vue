<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { listPosts, pickLocale } from '@/data/board.js'

const { t, locale } = useI18n()

// 공지사항 목록의 첫 글 (고정글 우선, 그다음 최신)
const notice = computed(() => listPosts('notice')[0] ?? null)
</script>

<template>
  <section v-if="notice" class="notice-strip">
    <div class="container row">
      <span class="label">{{ t('popup.label') }}</span>
      <RouterLink :to="`/board/${notice.no}`" class="title">{{ pickLocale(notice.title, locale) }}</RouterLink>
      <span class="date">{{ notice.date }}</span>
      <RouterLink :to="{ path: '/board', query: { category: 'notice' } }" class="more">{{ t('home.more') }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.notice-strip {
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

.row {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 56px;
  font-size: 15px;
}

.label {
  background: var(--color-cta);
  color: #fff;
  font-size: 12px;
  padding: 2px 10px;
  flex-shrink: 0;
}

.title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.title:hover {
  color: var(--color-primary);
}

.date,
.more {
  font-size: 13px;
  color: #94a3b8;
  white-space: nowrap;
}

@media (max-width: 600px) {
  .row {
    font-size: 14px;
    gap: 10px;
  }

  .date {
    display: none;
  }
}
</style>
