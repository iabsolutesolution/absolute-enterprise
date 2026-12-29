<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import RfqForm from '@/components/RfqForm.vue'
import { contact } from '@/data/company.js'

const { t } = useI18n()
const route = useRoute()
const product = computed(() => (typeof route.query.product === 'string' ? route.query.product : ''))
</script>

<template>
  <SubVisual :title="t('nav.support')" image="/images/hero-warehouse.jpg" />

  <section id="quote" class="sub-section container">
    <h2>{{ t('menu.quote') }}</h2>
    <p class="desc">{{ t('support.desc') }}</p>
    <RfqForm :product="product" />
  </section>

  <section id="contact" class="sub-section container">
    <h2>{{ t('menu.contact') }}</h2>
    <dl class="contact">
      <template v-if="contact.phone">
        <dt>{{ t('support.phone') }}</dt>
        <dd>{{ contact.phone }}</dd>
      </template>
      <dt>{{ t('support.email') }}</dt>
      <dd><a :href="`mailto:${contact.email}`">{{ contact.email }}</a></dd>
      <dt>{{ t('support.hours') }}</dt>
      <dd>{{ t('support.hoursValue') }} {{ contact.hours }}</dd>
      <dt>{{ t('menu.location') }}</dt>
      <dd>
        <RouterLink to="/about#location">{{ t('footer.address') }}</RouterLink>
      </dd>
    </dl>
  </section>
</template>

<style scoped>
.desc {
  color: #334155;
  margin-bottom: 20px;
}

.contact {
  display: grid;
  grid-template-columns: 120px 1fr;
  border-top: 2px solid var(--color-text);
}

.contact dt,
.contact dd {
  padding: 14px 8px;
  border-bottom: 1px solid var(--color-border);
}

.contact dt {
  background: var(--color-bg-soft);
  font-weight: 600;
}

.contact a:hover {
  color: var(--color-primary);
}

@media (max-width: 600px) {
  .contact {
    grid-template-columns: 84px 1fr;
    font-size: 14px;
  }

  .contact dd {
    word-break: break-all;
  }
}
</style>
