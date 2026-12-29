<script setup>
// 사내 공지 잠금: 잠겨 있으면 안내 + 사번 입력 팝업, 풀리면 slot 내용을 보여준다.
// 서버 렌더링(미리 만든 HTML)에는 항상 잠긴 상태로 나가므로 HTML에는 사내 공지 본문이 들어가지 않는다.
import { nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStaffAccess } from '@/composables/useStaffAccess.js'

// active=false 면 잠금 없이 slot을 그대로 보여준다 (목록의 다른 탭용)
const props = defineProps({ active: { type: Boolean, default: true } })
const { t } = useI18n()
const { unlocked, configured, restore, unlock } = useStaffAccess()

const mounted = ref(false)
const open = ref(false)
const input = ref('')
const error = ref('')
const checking = ref(false)
const inputEl = ref(null)

async function openDialog() {
  error.value = ''
  input.value = ''
  open.value = true
  await nextTick()
  inputEl.value?.focus()
}

onMounted(() => {
  restore()
  mounted.value = true
  if (props.active && !unlocked.value && configured) openDialog()
})

// 같은 화면에서 사내 공지 탭으로 옮겨 온 경우
watch(
  () => props.active,
  (active) => {
    if (active && mounted.value && !unlocked.value && configured) openDialog()
    if (!active) open.value = false
  }
)

async function submit() {
  if (checking.value) return
  if (!input.value.trim()) {
    error.value = t('staff.required')
    return
  }
  checking.value = true
  const ok = await unlock(input.value)
  checking.value = false
  if (ok) open.value = false
  else {
    error.value = t('staff.wrong')
    input.value = ''
    inputEl.value?.focus()
  }
}
</script>

<template>
  <slot v-if="!active || (mounted && unlocked)" />

  <div v-else class="locked">
    <div class="lock-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    </div>
    <h2>{{ t('staff.lockedTitle') }}</h2>
    <p>{{ configured ? t('staff.lockedDesc') : t('staff.notConfigured') }}</p>
    <button v-if="configured" type="button" class="btn-solid" @click="openDialog">{{ t('staff.enter') }}</button>
  </div>

  <div v-if="open && active" class="overlay" @keydown.esc="open = false">
    <form class="dialog" role="dialog" aria-modal="true" aria-labelledby="staff-gate-title" @submit.prevent="submit">
      <h3 id="staff-gate-title">{{ t('staff.dialogTitle') }}</h3>
      <p class="desc">{{ t('staff.dialogDesc') }}</p>
      <label>
        <span>{{ t('staff.label') }}</span>
        <input
          ref="inputEl"
          v-model="input"
          type="password"
          autocomplete="off"
          maxlength="50"
          @input="error = ''"
        />
      </label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="buttons">
        <button type="button" @click="open = false">{{ t('staff.cancel') }}</button>
        <button type="submit" class="ok" :disabled="checking">{{ t('staff.submit') }}</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.locked {
  text-align: center;
  padding: 56px 20px;
  border: 1px solid var(--color-border);
  background: var(--color-bg-soft);
}

.lock-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: #ede9fe;
  color: #7c3aed;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lock-icon svg {
  width: 28px;
  height: 28px;
}

.locked h2 {
  font-size: 19px;
  margin-bottom: 6px;
}

.locked p {
  color: var(--color-text-sub);
  margin-bottom: 18px;
  font-size: 14px;
}

.locked .btn-solid {
  border: none;
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.dialog {
  background: #fff;
  width: 100%;
  max-width: 360px;
  padding: 26px 24px 20px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.25);
}

.dialog h3 {
  font-size: 18px;
}

.desc {
  font-size: 13px;
  color: var(--color-text-sub);
  margin: 4px 0 16px;
}

label span {
  display: block;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
}

input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  font: inherit;
  font-size: 16px;
}

input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.error {
  color: #b91c1c;
  font-size: 13px;
  margin-top: 8px;
}

.buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 18px;
}

.buttons button {
  padding: 11px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-size: 14px;
}

.buttons .ok {
  background: var(--color-text);
  border-color: var(--color-text);
  color: #fff;
}

.buttons .ok:disabled {
  opacity: 0.6;
}
</style>
