<script setup>
import { useI18n } from 'vue-i18n'
import SubVisual from '@/components/SubVisual.vue'
import { useLocaleData } from '@/composables/useLocaleData.js'
import { workProcess, strengths } from '@/data/company.js'
import { listPosts, pickLocale } from '@/data/board.js'

const { t, locale } = useI18n()
const steps = useLocaleData(workProcess)
const qc = strengths.find((s) => s.icon === 'qc')
const pick = (item) => item[locale.value] ?? item.ko
// 게시판 '자료실'(docs) 글의 첨부 파일을 그대로 보여준다
const docs = listPosts('docs')
</script>

<template>
  <SubVisual :title="t('nav.quality')" image="/images/product-custom.jpg" />

  <section id="qc" class="sub-section container">
    <h2>{{ t('quality.qcTitle') }}</h2>
    <div class="qc">
      <h3>{{ pick(qc)[0] }}</h3>
      <p>{{ pick(qc)[1] }}</p>
    </div>
  </section>

  <section id="process" class="sub-section container">
    <h2>{{ t('quality.processTitle') }}</h2>
    <ol class="steps">
      <li v-for="(s, i) in steps" :key="s[0]">
        <span class="no">STEP {{ i + 1 }}</span>
        <h3>{{ s[0] }}</h3>
        <p>{{ s[1] }}</p>
      </li>
    </ol>
  </section>

  <section id="docs" class="sub-section container">
    <h2>{{ t('quality.docsTitle') }}</h2>
    <ul v-if="docs.length" class="docs">
      <li v-for="d in docs" :key="d.no">
        <RouterLink :to="`/board/${d.no}`" class="doc-title">{{ pickLocale(d.title, locale) }}</RouterLink>
        <span class="date">{{ d.date }}</span>
        <span class="files">
          <template v-for="a in d.attachments" :key="a.file">
            <a v-if="a.url" :href="a.url" :download="a.file" class="btn-line">{{ t('board.download') }}</a>
            <span v-else class="soon">{{ t('board.fileMissing') }}</span>
          </template>
        </span>
      </li>
    </ul>
    <p v-else class="soon">{{ t('board.empty') }}</p>
  </section>
</template>

<style scoped>
.qc {
  background: var(--color-bg-soft);
  padding: 28px;
  border-left: 4px solid var(--color-primary);
}

.qc h3 {
  font-size: 18px;
  margin-bottom: 6px;
}

.steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.steps li {
  border: 1px solid var(--color-border);
  padding: 24px 20px;
  text-align: center;
  position: relative;
}

.steps li:not(:last-child)::after {
  content: '›';
  position: absolute;
  right: -13px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 24px;
  color: var(--color-cta);
}

.no {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-cta);
}

.steps h3 {
  font-size: 18px;
  margin: 6px 0;
}

.steps p {
  font-size: 14px;
  color: var(--color-text-sub);
}

.docs {
  border-top: 2px solid var(--color-text);
}

.docs li {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 4px;
  border-bottom: 1px solid var(--color-border);
}

.doc-title {
  flex: 1;
}

.doc-title:hover {
  color: var(--color-primary);
}

.docs .date {
  font-size: 13px;
  color: #94a3b8;
}

.docs .files {
  display: flex;
  gap: 6px;
}

.soon {
  font-size: 13px;
  color: #94a3b8;
}

@media (max-width: 900px) {
  .steps {
    grid-template-columns: 1fr 1fr;
  }

  .steps li::after {
    display: none;
  }
}

@media (max-width: 600px) {
  .qc {
    padding: 20px;
  }

  .steps {
    gap: 10px;
  }

  .steps li {
    padding: 18px 12px;
  }

  .steps h3 {
    font-size: 16px;
  }
}
</style>
