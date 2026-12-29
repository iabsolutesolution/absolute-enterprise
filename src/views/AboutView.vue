<script setup>
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import StrengthGrid from '@/components/StrengthGrid.vue'
import HistoryTimeline from '@/components/HistoryTimeline.vue'
import { useLocaleData } from '@/composables/useLocaleData.js'
import { overview, contact } from '@/data/company.js'

const { t } = useI18n()
const paragraphs = useLocaleData(overview)
</script>

<template>
  <SubVisual :title="t('nav.about')" />

  <section id="overview" class="sub-section container">
    <h2>{{ t('about.overviewTitle') }}</h2>
    <div class="overview">
      <p v-for="(p, i) in paragraphs" :key="i" :class="{ lead: i === 0 }">{{ p }}</p>
    </div>
  </section>

  <section id="strengths" class="sub-section container">
    <h2>{{ t('about.strengthsTitle') }}</h2>
    <StrengthGrid />
  </section>

  <section id="history" class="sub-section container">
    <h2>{{ t('menu.historyRefs') }}</h2>
    <HistoryTimeline />
  </section>

  <section id="location" class="sub-section container">
    <h2>{{ t('about.locationTitle') }}</h2>
    <div class="map">
      <iframe
        :src="contact.mapSrc"
        :title="t('about.locationTitle')"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
      />
    </div>
    <p class="address">{{ t('footer.address') }}</p>
  </section>
</template>

<style scoped>
.overview p {
  margin-bottom: 12px;
  line-height: 1.9;
  color: #334155;
}

.overview .lead {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-primary-dark);
  margin-bottom: 20px;
}

.map {
  height: 400px;
  border: 1px solid var(--color-border);
}

.map iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.address {
  margin-top: 14px;
  color: var(--color-text-sub);
}

@media (max-width: 600px) {
  .overview .lead {
    font-size: 17px;
  }

  .map {
    height: 280px;
  }

  .address {
    font-size: 14px;
  }
}
</style>
