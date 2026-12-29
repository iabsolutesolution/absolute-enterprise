<script setup>
// 랜딩: 스크롤에 맞춰 자석 → 로봇 → 로켓 → 우주로 이어지는 3D 영상. 끝나면 아래 메인 화면으로 이어진다.
// - 3D 코드(film/)와 three.js는 랜딩이 뜰 때만 내려받는다
// - 3D를 쓸 수 없는 기기면 랜딩을 접고 바로 메인을 보여준다
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale } from '@/i18n/index.js'
import { useLanding } from '@/composables/useLanding.js'
import LandingLoader from './LandingLoader.vue'

const { t, locale } = useI18n()
const { reachedHome, overSpace, replayCount, markSeen, markUnsupported } = useLanding()

// 고도별 이름 (모든 언어에서 영어로 표시)
const PLACES = [
  [8850, 'Mount Everest'],
  [12500, 'Jet Cruising Altitude'],
  [50000, 'Stratosphere'],
  [100000, 'Mesosphere'],
  [130000, 'Edge of Space'],
  [395000, 'Thermosphere'],
  [Infinity, 'Space Station Orbit']
]
const HOME = 5 // 장면 0~4 다음이 메인 화면

const root = ref(null)
const canvas = ref(null)
const white = ref(null)
const scene = ref(-1)
const ready = ref(false)
const progress = ref(0)
const nearHome = ref(false) // 메인 화면이 보이기 시작함
const past = ref(false) // 메인 화면이 배경까지 다 덮음
const altitude = ref('8,849 m')
const place = ref(PLACES[0][1])
const langBox = ref(null)
const langOpen = ref(false)

let film = null
let unmounted = false

function canUse3D() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

// 지금 스크롤 위치의 장면 번호와, 배경을 그려야 하는지
function sceneAt() {
  const line = window.innerHeight * 0.55
  const homeTop = root.value.getBoundingClientRect().bottom
  let index = 0
  if (homeTop < line) {
    index = HOME
  } else {
    root.value.querySelectorAll('.scene').forEach((el, i) => {
      if (el.getBoundingClientRect().top < line) index = i
    })
  }
  scene.value = index
  nearHome.value = homeTop < window.innerHeight
  overSpace.value = homeTop > -40 // 메인에서 조금만 내려도 메뉴 막대가 흰색으로 돌아온다
  past.value = homeTop < -window.innerHeight * 1.05
  if (homeTop < window.innerHeight * 0.1) reachedHome.value = true
  return { index, visible: !past.value }
}

function onTick(meters) {
  altitude.value = meters < 1e5 ? `${Math.round(meters).toLocaleString('en-US')} m` : `${Math.round(meters / 1000)} km`
  place.value = PLACES.find(([limit]) => meters < limit)[1]
}

// 계산이 시작되면 화면이 잠깐 멈추므로, 로딩바가 움직이기 시작한 뒤에 다음 단계로 넘어간다
function onProgress(value) {
  progress.value = value
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)))
  })
}

function skip() {
  film?.finish()
  window.scrollTo(0, root.value.offsetHeight)
}

function chooseLang(code) {
  setLocale(code)
  langOpen.value = false
}

function closeLangOutside(event) {
  if (!langBox.value?.contains(event.target)) langOpen.value = false
}

// 새로고침하면 랜딩 없이 메인이 뜨므로, 라우터가 저장한 스크롤 위치에서 랜딩 높이를 뺀다
function fixSavedScroll() {
  if (!root.value) return
  const top = Math.max(0, window.scrollY - root.value.offsetHeight)
  window.history.replaceState({ ...window.history.state, scroll: { left: 0, top } }, '')
}

onMounted(async () => {
  window.addEventListener('pagehide', fixSavedScroll)
  document.addEventListener('visibilitychange', fixSavedScroll)
  document.addEventListener('pointerdown', closeLangOutside)
  // 3D가 준비되기 전에도 건너뛰기와 스크롤이 통하도록 위치를 따로 살핀다
  window.addEventListener('scroll', sceneAt, { passive: true })

  if (!canUse3D()) {
    markSeen() // 다음 방문부터는 확인 없이 바로 메인
    markUnsupported()
    return
  }
  try {
    await onProgress(0) // 빈 로딩바가 한 번 그려져야 0에서부터 움직인다
    await onProgress(0.35)
    const { createFilm } = await import('./film/film.js')
    if (unmounted) return
    film = await createFilm({
      canvas: canvas.value,
      white: white.value,
      reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      sceneAt,
      onTick,
      onLost: markUnsupported,
      onProgress,
      isClosed: () => unmounted
    })
    window.removeEventListener('scroll', sceneAt)
    ready.value = true
    markSeen()
  } catch (error) {
    if (unmounted) return
    console.warn('[landing] 3D를 시작할 수 없어 메인 화면으로 넘어갑니다.', error)
    markUnsupported()
  }
})

watch(replayCount, () => film?.restart())
watch(nearHome, () => (langOpen.value = false))

onBeforeUnmount(() => {
  unmounted = true
  window.removeEventListener('scroll', sceneAt)
  window.removeEventListener('pagehide', fixSavedScroll)
  document.removeEventListener('visibilitychange', fixSavedScroll)
  document.removeEventListener('pointerdown', closeLangOutside)
  film?.dispose()
  film = null
})
</script>

<template>
  <section ref="root" class="landing">
    <div class="stage" :class="{ hidden: past }" aria-hidden="true">
      <canvas ref="canvas" :class="{ ready }" />
      <div class="shade" />
      <div ref="white" class="white" />
    </div>

    <div class="top" :class="{ hidden: nearHome }">
      <b>Absolute Solution</b>
      <div class="tools">
        <button type="button" @click="skip">{{ t('landing.skip') }}</button>
        <div ref="langBox" class="lang" @keydown.esc="langOpen = false">
          <button
            type="button"
            class="lang-toggle"
            :aria-expanded="langOpen"
            :aria-label="`${t('landing.language')}: ${locale.toUpperCase()}`"
            @click="langOpen = !langOpen"
          >
            {{ locale.toUpperCase() }}
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M2 4l4 4 4-4" />
            </svg>
          </button>
          <div v-if="langOpen" class="lang-list">
            <button
              v-for="code in SUPPORTED_LOCALES"
              :key="code"
              type="button"
              :class="{ active: locale === code }"
              :aria-pressed="locale === code"
              @click="chooseLang(code)"
            >
              {{ code.toUpperCase() }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <LandingLoader :progress="progress" :class="{ hidden: ready || nearHome }" />

    <div class="altitude" :class="{ hidden: nearHome || !ready }" lang="en" aria-hidden="true">
      <b>{{ altitude }}</b>
      <span>{{ place }}</span>
    </div>

    <div class="scene">
      <div class="view intro" lang="en">
        <p>We go together.<br />From darkness, into the light.</p>
        <span :class="{ hidden: !ready }">Scroll down</span>
      </div>
    </div>
    <div v-for="i in 4" :key="i" class="scene" :class="{ on: scene === i, right: i % 2 === 0 }">
      <div class="view">
        <h2>{{ t(`landing.scene${i + 1}`) }}</h2>
      </div>
    </div>
  </section>
</template>

<style>
@font-face {
  font-family: 'Archivo';
  font-style: normal;
  font-weight: 800;
  font-stretch: 112%;
  font-display: swap;
  src: url('/fonts/archivo-latin-800.woff2') format('woff2');
}
</style>

<style scoped>
.landing {
  --gutter: clamp(18px, 5vw, 72px);
  color: #fff;
}

/* 화면에 고정된 배경. 메인 히어로 뒤까지 비치도록 모든 내용보다 아래에 둔다 */
.stage {
  position: fixed;
  inset: 0;
  z-index: -1;
  background: linear-gradient(#22315c, #8c6f7d 46%, #2a3050);
  pointer-events: none;
}

.stage canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  height: 100lvh;
  opacity: 0;
  transition: opacity 1.2s;
}

.stage canvas.ready {
  opacity: 1;
}

.shade {
  position: absolute;
  inset: auto 0 0;
  height: 46vh;
  background: linear-gradient(transparent, rgba(5, 9, 22, 0.42));
}

.white {
  position: absolute;
  inset: 0;
  background: linear-gradient(#cfd8ec, #f1e6e4);
  opacity: 0;
}

.top {
  position: fixed;
  inset: 0 0 auto;
  z-index: 4;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px var(--gutter);
  transition: opacity 0.4s, visibility 0.4s;
}

.top b {
  font-size: 20px;
  line-height: 1.2;
  text-shadow: 0 1px 14px rgba(0, 0, 0, 0.4);
}

.tools {
  flex: none;
  display: flex;
  gap: 8px;
}

.top button {
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  background: rgba(8, 14, 32, 0.32);
  color: #fff;
  font-weight: 500;
  white-space: nowrap;
}

.top button:hover {
  background: #fff;
  color: #0a1226;
}

.lang {
  position: relative;
}

.top .lang-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
}

.lang-toggle svg {
  width: 12px;
  height: 12px;
  transition: transform 0.2s;
}

.lang-toggle[aria-expanded='true'] svg {
  transform: rotate(180deg);
}

.lang-list {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 100%;
  background: rgba(8, 14, 32, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.65);
}

.top .lang-list button {
  display: block;
  width: 100%;
  padding: 0;
  background: none;
  border: none;
}

.top .lang-list button.active {
  color: #fdba74;
  font-weight: 700;
}

.top .lang-list button:hover {
  background: #fff;
  color: #0a1226;
}

.altitude {
  position: fixed;
  left: var(--gutter);
  bottom: 26px;
  z-index: 3;
  padding-left: 14px;
  border-left: 3px solid var(--color-cta);
  font-size: 17px;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.5);
  transition: opacity 0.4s, visibility 0.4s;
}

.altitude b {
  display: block;
}

.altitude span {
  color: #d3deef;
  font-size: 15px;
}

.hidden {
  opacity: 0;
  visibility: hidden;
}

.scene {
  height: 150vh;
}

.view {
  position: sticky;
  top: 0;
  height: 100vh;
  padding: 0 var(--gutter) 116px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.scene h2 {
  font-size: clamp(34px, 6vw, 78px);
  line-height: 1.12;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-shadow: 0 3px 34px rgba(0, 0, 0, 0.5);
  opacity: 0;
  transform: translateY(26px);
  transition: opacity 0.7s, transform 0.7s;
}

.scene.on h2 {
  opacity: 1;
  transform: none;
}

.scene.right h2 {
  text-align: right;
}

.view.intro {
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px 32px;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.55);
}

.intro p {
  font: 800 clamp(22px, 3vw, 38px) / 1.18 Archivo, sans-serif;
  font-stretch: 112%;
}

.intro span {
  flex: none;
  font-weight: 600;
  font-size: 17px;
  padding-bottom: 3px;
  border-bottom: 2px solid var(--color-cta);
}

@media (max-width: 600px) {
  .top b {
    font-size: 17px;
  }

  .top button {
    padding: 0 12px;
    font-size: 14px;
  }
}

@media (max-width: 820px) {
  .view.intro {
    flex-direction: column;
    justify-content: flex-end;
    align-items: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stage canvas,
  .scene h2 {
    transition: none;
  }
}
</style>
