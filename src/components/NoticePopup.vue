<script setup>
// 공지 팝업: posts.json에서 popup 기간이 오늘에 해당하는 글을 띄운다.
// 닫기 = 이번 방문(탭) 동안만 / 오늘만 보지 않기 = 오늘 자정까지 / 앞으로도 보지 않기 = 해당 글은 다시 안 뜸
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { activePopups, pickLocale } from '@/data/board.js'
import { useLanding } from '@/composables/useLanding.js'

const KEY_SESSION = 'as-popup-closed'
const KEY_TODAY = 'as-popup-hide-today'
const KEY_FOREVER = 'as-popup-hide-forever'

const { t, locale } = useI18n()
const { atHome } = useLanding()
const queue = ref([])
const index = ref(0)
// 랜딩 영상이 나오는 동안에는 띄우지 않고, 메인 화면에 도착하면 띄운다
const current = computed(() => (atHome.value ? (queue.value[index.value] ?? null) : null))
const closeBtn = ref(null)

// 팝업이 뜨거나 다음 공지로 넘어가면 '닫기'에 포커스 (Esc·Enter로 바로 닫을 수 있게)
watch(current, async (post) => {
  if (!post) return
  await nextTick()
  closeBtn.value?.focus()
})

function todayString() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// 사생활 보호 모드 등 저장소를 못 쓰는 환경에서도 오류 없이 동작하도록
function read(storage, key, fallback) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function write(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    /* 저장 실패 시 이번 화면에서만 닫힘 */
  }
}

// 기억 기준: 글 번호 + 팝업 시작일. 관리자가 팝업 기간을 새로 잡으면 다시 뜬다.
const popupKey = (p) => `${p.no}:${p.popup.start}`

function resetStored() {
  try {
    sessionStorage.removeItem(KEY_SESSION)
    localStorage.removeItem(KEY_TODAY)
    localStorage.removeItem(KEY_FOREVER)
  } catch {
    /* 무시 */
  }
}

onMounted(() => {
  // 테스트용: 주소 뒤에 ?popup=reset 을 붙이면 '보지 않기' 기록을 지우고 다시 띄운다
  if (new URLSearchParams(window.location.search).get('popup') === 'reset') resetStored()

  const today = todayString()
  const closed = read(sessionStorage, KEY_SESSION, [])
  const hideToday = read(localStorage, KEY_TODAY, {})
  const hideForever = read(localStorage, KEY_FOREVER, [])

  queue.value = activePopups(today).filter((p) => {
    const key = popupKey(p)
    return !closed.includes(key) && hideToday[key] !== today && !hideForever.includes(key)
  })
})

function dismiss(mode) {
  const post = current.value
  if (!post) return
  const key = popupKey(post)

  if (mode === 'close') {
    write(sessionStorage, KEY_SESSION, [...new Set([...read(sessionStorage, KEY_SESSION, []), key])])
  } else if (mode === 'today') {
    write(localStorage, KEY_TODAY, { ...read(localStorage, KEY_TODAY, {}), [key]: todayString() })
  } else if (mode === 'forever') {
    write(localStorage, KEY_FOREVER, [...new Set([...read(localStorage, KEY_FOREVER, []), key])])
  }

  queue.value = queue.value.filter((p) => p.no !== post.no)
  if (index.value >= queue.value.length) index.value = Math.max(0, queue.value.length - 1)
}

function move(step) {
  const n = queue.value.length
  index.value = (index.value + step + n) % n
}

const text = (value) => pickLocale(value, locale.value)
</script>

<template>
  <div v-if="current" class="overlay" @keydown.esc="dismiss('close')">
    <div class="popup" role="dialog" aria-modal="true" :aria-labelledby="`popup-title-${current.no}`">
      <div class="head">
        <span class="label">{{ t('popup.label') }}</span>
        <strong :id="`popup-title-${current.no}`">{{ text(current.title) }}</strong>
        <span v-if="queue.length > 1" class="pager">
          <button type="button" :aria-label="t('common.prev')" @click="move(-1)">‹</button>
          {{ index + 1 }} / {{ queue.length }}
          <button type="button" :aria-label="t('common.next')" @click="move(1)">›</button>
        </span>
      </div>

      <div class="body">
        <p v-for="(p, i) in text(current.body)" :key="i">{{ p }}</p>
        <RouterLink :to="`/board/${current.no}`" class="more" @click="dismiss('close')">
          {{ t('popup.more') }} ›
        </RouterLink>
      </div>

      <div class="buttons">
        <button type="button" @click="dismiss('today')">{{ t('popup.today') }}</button>
        <button type="button" @click="dismiss('forever')">{{ t('popup.forever') }}</button>
        <button ref="closeBtn" type="button" class="close" @click="dismiss('close')">{{ t('popup.close') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.popup {
  background: #fff;
  width: 100%;
  max-width: 420px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.25);
}

.head {
  background: var(--color-cta);
  color: #fff;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.label {
  font-size: 12px;
  border: 1px solid #fff;
  padding: 0 6px;
  flex-shrink: 0;
}

.head strong {
  flex: 1;
  font-size: 16px;
  line-height: 1.4;
}

.pager {
  font-size: 13px;
  white-space: nowrap;
}

.pager button {
  background: none;
  border: none;
  color: #fff;
  font-size: 18px;
  padding: 0 4px;
}

.body {
  padding: 20px 18px;
  overflow-y: auto;
  color: #334155;
  line-height: 1.8;
  font-size: 15px;
}

.body p + p {
  margin-top: 8px;
}

.more {
  display: inline-block;
  margin-top: 12px;
  font-size: 14px;
  color: var(--color-primary);
}

.buttons {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  border-top: 1px solid var(--color-border);
}

.buttons button {
  background: #fff;
  border: none;
  border-right: 1px solid var(--color-border);
  padding: 13px 6px;
  font-size: 13px;
  color: var(--color-text-sub);
}

.buttons button:hover {
  background: var(--color-bg-soft);
}

.buttons .close {
  border-right: none;
  background: var(--color-text);
  color: #fff;
}

.buttons .close:hover {
  background: #000;
}
</style>
