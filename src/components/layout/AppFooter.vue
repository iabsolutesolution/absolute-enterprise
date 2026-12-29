<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// .version 파일의 값 (vite.config.js에서 넣어 줌)
const version = __SITE_VERSION__
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <p>{{ t('footer.company') }} · {{ t('footer.ceo') }} · {{ t('footer.bizNo') }}</p>
      <p>{{ t('footer.address') }}</p>
      <p class="links">
        <RouterLink to="/terms">{{ t('footer.terms') }}</RouterLink> ·
        <RouterLink to="/privacy" class="privacy">{{ t('footer.privacy') }}</RouterLink> ·
        <RouterLink to="/credits">{{ t('footer.credits') }}</RouterLink>
      </p>
      <p>ⓒ {{ year }}. Absolute Solution Co., Ltd. {{ version ? `${version}. ` : '' }}All rights reserved.</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--color-footer);
  color: #cbd5e1;
  font-size: 13px;
  padding: 28px 0;
  line-height: 1.9;
}

.links a:hover {
  color: #fff;
}

/* 개인정보처리방침은 굵게만 구분 (개인정보 보호법 권고). 색은 다른 링크와 같게 */
.links .privacy {
  font-weight: 700;
}
</style>
