<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <section class="page-stub container">
    <h1>404</h1>
    <p>{{ t('common.notFound') }}</p>
    <RouterLink to="/">{{ t('common.goHome') }}</RouterLink>
  </section>
</template>
