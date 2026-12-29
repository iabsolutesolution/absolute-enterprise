<script setup>
import { reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { contact } from '@/data/company.js'
import { isEmailConfigured, sendQuoteRequest } from '@/services/emailjs.js'

const props = defineProps({ product: { type: String, default: '' } })
const { t } = useI18n()

const emptyForm = () => ({
  name: '',
  company: '',
  email: '',
  phone: '',
  subject: props.product,
  message: '',
  consent: false,
  website: '' // 스팸봇 방지용 숨김 필드 (사람은 비워 둠)
})

const form = reactive(emptyForm())
const status = ref('idle') // idle | sending | success | error
const configured = isEmailConfigured()

watch(() => props.product, (value) => {
  form.subject = value
})

async function submit() {
  if (status.value === 'sending') return
  if (form.website) {
    status.value = 'success'
    return
  }
  status.value = 'sending'
  try {
    await sendQuoteRequest({
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      subject: form.subject.trim() || '-',
      message: form.message.trim()
    })
    status.value = 'success'
  } catch (err) {
    console.error(err)
    status.value = 'error'
  }
}

function reset() {
  Object.assign(form, emptyForm())
  status.value = 'idle'
}
</script>

<template>
  <div class="rfq">
    <div v-if="status === 'success'" class="result">
      <h3>{{ t('form.successTitle') }}</h3>
      <p>{{ t('form.successDesc') }}</p>
      <button type="button" class="btn-line" @click="reset">{{ t('form.again') }}</button>
    </div>

    <form v-else @submit.prevent="submit">
      <p v-if="!configured" class="alert">{{ t('form.notConfigured') }}</p>

      <div class="grid">
        <label>
          <span>{{ t('form.name') }} <em>*</em></span>
          <input v-model="form.name" type="text" required maxlength="50" autocomplete="name" />
        </label>
        <label>
          <span>{{ t('form.company') }} <em>*</em></span>
          <input v-model="form.company" type="text" required maxlength="100" autocomplete="organization" />
        </label>
        <label>
          <span>{{ t('form.email') }} <em>*</em></span>
          <input v-model="form.email" type="email" required maxlength="100" autocomplete="email" />
        </label>
        <label>
          <span>{{ t('form.phone') }} <em>*</em></span>
          <input
            v-model="form.phone"
            type="tel"
            required
            maxlength="20"
            pattern="[0-9+\-() ]{7,20}"
            placeholder="010-1234-5678"
            autocomplete="tel"
          />
        </label>
        <label class="full">
          <span>{{ t('form.product') }}</span>
          <input v-model="form.subject" type="text" maxlength="100" />
        </label>
        <label class="full">
          <span>{{ t('form.message') }} <em>*</em></span>
          <textarea
            v-model="form.message"
            rows="6"
            required
            maxlength="2000"
            :placeholder="t('form.messagePlaceholder')"
          />
        </label>
      </div>

      <label class="hp" aria-hidden="true">
        website
        <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
      </label>

      <div class="consent">
        <p>
          {{ t('form.consentDetail') }}
          <RouterLink to="/privacy" target="_blank" class="policy-link">{{ t('form.viewPolicy') }}</RouterLink>
        </p>
        <label>
          <input v-model="form.consent" type="checkbox" required />
          {{ t('form.consent') }}
        </label>
      </div>

      <p v-if="status === 'error'" class="alert">
        {{ t('form.error') }} {{ contact.email }}
      </p>

      <button type="submit" class="btn-solid submit" :disabled="status === 'sending' || !configured">
        {{ status === 'sending' ? t('form.sending') : t('form.submit') }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.rfq {
  border: 1px solid var(--color-border);
  padding: 32px;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 20px;
}

label > span {
  display: block;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

label em {
  color: var(--color-cta);
  font-style: normal;
}

.full {
  grid-column: 1 / -1;
}

input[type='text'],
input[type='email'],
input[type='tel'],
textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  font: inherit;
  font-size: 14px;
  background: #fff;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.consent {
  margin-top: 20px;
  background: var(--color-bg-soft);
  padding: 14px 16px;
  font-size: 13px;
}

.policy-link {
  color: var(--color-primary);
  text-decoration: underline;
  white-space: nowrap;
}

.consent p {
  color: var(--color-text-sub);
  margin-bottom: 8px;
}

.consent label {
  font-weight: 600;
  display: flex;
  gap: 8px;
  align-items: center;
}

.alert {
  margin: 14px 0;
  color: #b91c1c;
  font-size: 14px;
}

.submit {
  display: block;
  width: 100%;
  margin-top: 20px;
  border: none;
  font-size: 16px;
  padding: 14px;
}

.submit:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.result {
  text-align: center;
  padding: 32px 0;
}

.result h3 {
  font-size: 22px;
  color: var(--color-primary-dark);
  margin-bottom: 8px;
}

.result p {
  color: var(--color-text-sub);
  margin-bottom: 20px;
}

@media (max-width: 700px) {
  .rfq {
    padding: 20px;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  /* iOS Safari는 16px 미만 입력칸에 포커스하면 화면을 확대하므로 16px로 맞춤 */
  input[type='text'],
  input[type='email'],
  input[type='tel'],
  textarea {
    font-size: 16px;
  }
}
</style>
