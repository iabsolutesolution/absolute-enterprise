<script setup>
import { useI18n } from 'vue-i18n'
import { contact } from '@/data/company.js'

const { t } = useI18n()
</script>

<template>
  <section class="location">
    <div class="container grid">
      <ul class="info">
        <li>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
          <div>
            <strong>{{ t('menu.location') }}</strong>
            <p>{{ t('footer.address') }}</p>
          </div>
        </li>
        <li v-if="contact.phone">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
          </svg>
          <div>
            <strong>{{ t('support.phone') }}</strong>
            <p>{{ contact.phone }}</p>
          </div>
        </li>
        <li>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="1" />
            <path d="M3 7l9 6 9-6" />
          </svg>
          <div>
            <strong>{{ t('support.email') }}</strong>
            <p><a :href="`mailto:${contact.email}`">{{ contact.email }}</a></p>
          </div>
        </li>
        <li>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <div>
            <strong>{{ t('support.hours') }}</strong>
            <p>{{ t('support.hoursValue') }} {{ contact.hours }}</p>
          </div>
        </li>
      </ul>
      <div class="map">
        <iframe :src="contact.mapSrc" :title="t('menu.location')" loading="lazy" referrerpolicy="no-referrer-when-downgrade" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.location {
  background: #111827;
  color: #e2e8f0;
  padding: 56px 0;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 40px;
  align-items: center;
}

.info li {
  display: flex;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.info svg {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  color: #93c5fd;
}

.info strong {
  font-size: 15px;
}

.info p {
  font-size: 14px;
  color: #94a3b8;
  word-break: break-all;
}

.info a:hover {
  color: #fff;
}

.map {
  height: 300px;
  background: #1f2937;
}

.map iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .map {
    height: 240px;
  }
}

@media (max-width: 600px) {
  .location {
    padding: 36px 0;
  }
}
</style>
