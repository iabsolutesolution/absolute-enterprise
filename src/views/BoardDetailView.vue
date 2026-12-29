<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import StaffGate from '@/components/StaffGate.vue'
import { getPost, adjacentPosts, pickLocale } from '@/data/board.js'

const route = useRoute()
const { t, locale } = useI18n()

const post = computed(() => getPost(route.params.no))
const nav = computed(() => (post.value ? adjacentPosts(post.value) : { newer: null, older: null }))
const text = (value) => pickLocale(value, locale.value)
</script>

<template>
  <template v-if="post">
    <SubVisual :title="t('nav.board')" image="/images/hero-warehouse.jpg" />

    <div class="sub-section container">
    <StaffGate :active="post.category === 'staff'">
    <article>
      <header class="head">
        <RouterLink :to="{ path: '/board', query: { category: post.category } }" class="cat" :class="`c-${post.category}`">
          {{ t(`board.cat.${post.category}`) }}
        </RouterLink>
        <h1>{{ text(post.title) }}</h1>
        <time :datetime="post.date">{{ post.date }}</time>
      </header>

      <div class="body">
        <p v-for="(p, i) in text(post.body)" :key="i">{{ p }}</p>
      </div>

      <ul v-if="post.attachments.length" class="files" :aria-label="t('board.attachments')">
        <li v-for="a in post.attachments" :key="a.file">
          <span class="clip" aria-hidden="true">📎</span>
          <span class="name">{{ text(a.label) }} <small>({{ a.file }})</small></span>
          <a v-if="a.url" :href="a.url" :download="a.file" class="btn-line">{{ t('board.download') }}</a>
          <span v-else class="missing">{{ t('board.fileMissing') }}</span>
        </li>
      </ul>

      <ul v-if="post.links.length" class="links" :aria-label="t('board.links')">
        <li v-for="l in post.links" :key="l.url">
          <a :href="l.url" target="_blank" rel="noopener noreferrer">{{ text(l.label) }} ↗</a>
        </li>
      </ul>

      <nav class="adjacent">
        <div>
          <span class="dir">{{ t('board.newer') }} ▲</span>
          <RouterLink v-if="nav.newer" :to="`/board/${nav.newer.no}`">{{ text(nav.newer.title) }}</RouterLink>
          <span v-else class="none">{{ t('board.none') }}</span>
        </div>
        <div>
          <span class="dir">{{ t('board.older') }} ▼</span>
          <RouterLink v-if="nav.older" :to="`/board/${nav.older.no}`">{{ text(nav.older.title) }}</RouterLink>
          <span v-else class="none">{{ t('board.none') }}</span>
        </div>
      </nav>

      <div class="actions">
        <RouterLink :to="{ path: '/board', query: { category: post.category } }" class="btn-line">
          {{ t('board.list') }}
        </RouterLink>
      </div>
    </article>
    </StaffGate>
    </div>
  </template>
  <NotFoundView v-else />
</template>

<style scoped>
.head {
  border-top: 2px solid var(--color-text);
  border-bottom: 1px solid var(--color-border);
  padding: 18px 4px;
}

.cat {
  font-size: 13px;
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

h1 {
  font-size: 24px;
  margin: 4px 0 6px;
  line-height: 1.4;
}

time {
  font-size: 13px;
  color: #94a3b8;
}

.body {
  padding: 28px 4px;
  min-height: 160px;
  color: #334155;
  line-height: 1.9;
}

.body p + p {
  margin-top: 12px;
}

.files,
.links {
  background: var(--color-bg-soft);
  padding: 6px 16px;
  margin-bottom: 12px;
}

.files li,
.links li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  font-size: 14px;
}

.files li + li,
.links li + li {
  border-top: 1px solid var(--color-border);
}

.name {
  flex: 1;
  word-break: break-all;
}

.name small {
  color: #94a3b8;
}

.missing {
  font-size: 13px;
  color: #94a3b8;
}

.links a {
  color: var(--color-primary);
}

.adjacent {
  border-top: 1px solid var(--color-border);
  margin-top: 20px;
  font-size: 14px;
}

.adjacent div {
  display: flex;
  gap: 16px;
  padding: 12px 4px;
  border-bottom: 1px solid var(--color-border);
}

.dir {
  width: 80px;
  flex-shrink: 0;
  color: #94a3b8;
}

.adjacent a:hover {
  color: var(--color-primary);
}

.none {
  color: #94a3b8;
}

.actions {
  text-align: center;
  margin-top: 24px;
}

@media (max-width: 600px) {
  h1 {
    font-size: 19px;
  }

  .body {
    padding: 20px 4px;
    font-size: 15px;
  }

  .files li {
    flex-wrap: wrap;
  }

  .dir {
    width: 64px;
    font-size: 13px;
  }
}
</style>
