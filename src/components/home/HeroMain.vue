<script setup>
// 메인 히어로: 코드로 그리는 우주 공간 모션 (별 3겹 + 유성 + 떠오르는 행성 + 궤도 입자)
// - 동영상 대신 canvas: 용량 몇 KB, 저작권 문제 없음, 어느 해상도에서도 선명
// - 랜딩에서 이어질 때는 이 캔버스 대신 뒤에 깔린 랜딩의 우주 장면이 비친다
// - 화면 밖이거나 탭이 숨겨지면 멈춤, '동작 줄이기' 설정 사용자는 정지 화면
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLanding } from '@/composables/useLanding.js'

const { t } = useI18n()
const { filmOn, canReplay, replay } = useLanding()
const canvas = ref(null)
const hero = ref(null)

let ctx, w, h, dpr
let stars = []
let orbits = []
let meteor = null
let nextMeteorAt = 0
let raf = 0
let running = false
let visible = true
let reduceMotion = false
let resizeObs, viewObs

const rand = (a, b) => a + Math.random() * (b - a)

function setup() {
  const rect = hero.value.getBoundingClientRect()
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = rect.width
  h = rect.height
  canvas.value.width = Math.round(w * dpr)
  canvas.value.height = Math.round(h * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  // 별: 깊이(z)가 클수록 밝고 빠르게 → 3겹 시차 효과
  const count = Math.min(420, Math.round((w * h) / 2600))
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    z: [0.25, 0.55, 1][Math.floor(Math.random() * 3)],
    r: rand(0.3, 1.3),
    phase: Math.random() * Math.PI * 2,
    tw: rand(0.6, 2)
  }))

  // 행성 궤도와 그 위를 도는 빛 입자
  orbits = [1.22, 1.45, 1.75].map((k, i) => ({
    k,
    particles: Array.from({ length: 3 + i }, () => ({ a: Math.random() * Math.PI * 2, s: rand(0.0008, 0.0016) * (i % 2 ? -1 : 1) }))
  }))
}

function planetGeometry() {
  const R = Math.max(h * 0.95, Math.min(w, 900) * 0.55)
  const narrow = w < 900
  return { R, cx: narrow ? w * 0.5 : w * 0.74, cy: h + R * (narrow ? 0.72 : 0.58), tilt: -0.18 }
}

function drawStars(time) {
  for (const s of stars) {
    if (!reduceMotion) {
      s.x -= 0.05 * s.z
      if (s.x < -2) s.x = w + 2
    }
    const alpha = (0.35 + 0.65 * s.z) * (0.6 + 0.4 * Math.sin(time * 0.001 * s.tw + s.phase))
    ctx.fillStyle = `rgba(226, 236, 255, ${alpha})`
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.r * (0.6 + s.z * 0.6), 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawMeteor(time) {
  if (reduceMotion) return
  if (!meteor && time > nextMeteorAt) {
    meteor = { x: rand(w * 0.35, w * 1.05), y: rand(-20, h * 0.25), vx: -rand(7, 10), vy: rand(2.5, 4), life: 0 }
  }
  if (!meteor) return
  meteor.x += meteor.vx
  meteor.y += meteor.vy
  meteor.life += 1
  const tail = 14
  const grad = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * tail, meteor.y - meteor.vy * tail)
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
  grad.addColorStop(1, 'rgba(147, 197, 253, 0)')
  ctx.strokeStyle = grad
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(meteor.x, meteor.y)
  ctx.lineTo(meteor.x - meteor.vx * tail, meteor.y - meteor.vy * tail)
  ctx.stroke()
  if (meteor.life > 70 || meteor.x < -200 || meteor.y > h + 100) {
    meteor = null
    nextMeteorAt = time + rand(4000, 9000)
  }
}

function orbitPoint(g, rx, ry, a) {
  const x = rx * Math.cos(a)
  const y = ry * Math.sin(a)
  return {
    x: g.cx + x * Math.cos(g.tilt) - y * Math.sin(g.tilt),
    y: g.cy + x * Math.sin(g.tilt) + y * Math.cos(g.tilt),
    front: Math.sin(a) > 0
  }
}

function drawOrbits(g, front) {
  for (const o of orbits) {
    const rx = g.R * o.k
    const ry = rx * 0.2
    ctx.strokeStyle = front ? 'rgba(147, 197, 253, 0.22)' : 'rgba(147, 197, 253, 0.1)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.ellipse(g.cx, g.cy, rx, ry, g.tilt, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2)
    ctx.stroke()

    for (const p of o.particles) {
      const pt = orbitPoint(g, rx, ry, p.a)
      if (pt.front !== front) continue
      const glow = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 10)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      glow.addColorStop(0.3, 'rgba(147, 197, 253, 0.6)')
      glow.addColorStop(1, 'rgba(59, 130, 246, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function drawPlanet(g) {
  // 대기 빛번짐
  const halo = ctx.createRadialGradient(g.cx, g.cy, g.R * 0.92, g.cx, g.cy, g.R * 1.18)
  halo.addColorStop(0, 'rgba(96, 165, 250, 0.35)')
  halo.addColorStop(1, 'rgba(96, 165, 250, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(g.cx, g.cy, g.R * 1.18, 0, Math.PI * 2)
  ctx.fill()

  // 행성 몸체: 왼쪽 위에서 빛을 받는 구
  const body = ctx.createRadialGradient(g.cx - g.R * 0.35, g.cy - g.R * 0.75, g.R * 0.05, g.cx, g.cy, g.R)
  body.addColorStop(0, '#2b5fd9')
  body.addColorStop(0.45, '#102a6b')
  body.addColorStop(1, '#050a1c')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(g.cx, g.cy, g.R, 0, Math.PI * 2)
  ctx.fill()

  // 빛을 받는 테두리
  ctx.save()
  ctx.shadowColor = '#60a5fa'
  ctx.shadowBlur = 30
  ctx.strokeStyle = 'rgba(191, 219, 254, 0.75)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(g.cx, g.cy, g.R, Math.PI * 1.05, Math.PI * 1.75)
  ctx.stroke()
  ctx.restore()
}

function frame(time) {
  ctx.clearRect(0, 0, w, h)
  const g = planetGeometry()
  drawStars(time)
  drawMeteor(time)
  if (!reduceMotion) for (const o of orbits) for (const p of o.particles) p.a += p.s * 16
  drawOrbits(g, false)
  drawPlanet(g)
  drawOrbits(g, true)
}

function loop(time) {
  frame(time)
  raf = running ? requestAnimationFrame(loop) : 0
}

function updateRunning() {
  const shouldRun = visible && !document.hidden && !reduceMotion
  if (shouldRun && !running) {
    running = true
    raf = requestAnimationFrame(loop)
  } else if (!shouldRun && running) {
    running = false
    cancelAnimationFrame(raf)
  }
}

function start() {
  visible = true
  ctx = canvas.value.getContext('2d')
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  setup()
  frame(0)

  resizeObs = new ResizeObserver(() => {
    setup()
    frame(performance.now())
  })
  resizeObs.observe(hero.value)

  viewObs = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updateRunning()
  })
  viewObs.observe(hero.value)

  document.addEventListener('visibilitychange', updateRunning)
  updateRunning()
}

function stop() {
  running = false
  cancelAnimationFrame(raf)
  resizeObs?.disconnect()
  viewObs?.disconnect()
  document.removeEventListener('visibilitychange', updateRunning)
}

onMounted(() => {
  if (!filmOn.value) start()
})
watch(filmOn, (on) => (on ? stop() : start()), { flush: 'post' })
onBeforeUnmount(stop)
</script>

<template>
  <section ref="hero" class="hero" :class="{ film: filmOn }">
    <canvas v-if="!filmOn" ref="canvas" class="space" aria-hidden="true" />

    <div class="container content">
      <p class="eyebrow">{{ t('home.heroEyebrow') }}</p>
      <h1>ABSOLUTE<br />SOLUTION</h1>
      <p class="desc">{{ t('home.heroDesc') }}</p>
      <div class="buttons">
        <RouterLink to="/products" class="btn primary">{{ t('home.heroProducts') }}</RouterLink>
        <RouterLink to="/support#quote" class="btn ghost">{{ t('home.heroQuote') }}</RouterLink>
      </div>
      <button v-if="canReplay" type="button" class="replay" @click="replay">{{ t('landing.replay') }}</button>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  height: 620px;
  color: #fff;
  overflow: hidden;
  display: flex;
  align-items: center;
  /* 깊은 우주 배경 + 은은한 성운 */
  background:
    radial-gradient(ellipse 55% 45% at 18% 20%, rgba(124, 58, 237, 0.16), transparent 70%),
    radial-gradient(ellipse 60% 50% at 80% 90%, rgba(37, 99, 235, 0.22), transparent 70%),
    linear-gradient(180deg, #02040d 0%, #050b1f 55%, #081430 100%);
}

/* 랜딩에서 이어질 때: 배경을 비워 우주 장면이 보이게 하고 한 화면을 채운다 */
.hero.film {
  height: auto;
  min-height: calc(100vh - 72px);
  background: none;
}

.space {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.content {
  position: relative;
  width: 100%;
}

.eyebrow {
  font-size: 15px;
  letter-spacing: 6px;
  text-transform: uppercase;
  color: #93c5fd;
  animation: rise 1s ease-out both;
}

h1 {
  font-size: 84px;
  font-weight: 800;
  letter-spacing: 4px;
  line-height: 1.02;
  margin: 14px 0 18px;
  background: linear-gradient(180deg, #ffffff 30%, #a5c4ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: rise 1s 0.15s ease-out both;
}

.desc {
  font-size: 17px;
  color: #cbd5e1;
  max-width: 520px;
  animation: rise 1s 0.3s ease-out both;
}

.buttons {
  display: flex;
  gap: 10px;
  margin-top: 32px;
  animation: rise 1s 0.45s ease-out both;
}

.btn {
  padding: 12px 26px;
  font-weight: 600;
  font-size: 15px;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}

.primary {
  background: var(--color-cta);
  color: #fff;
}

.primary:hover {
  background: var(--color-cta-dark);
}

.ghost {
  border: 1px solid rgba(255, 255, 255, 0.45);
  color: #fff;
  backdrop-filter: blur(4px);
}

.ghost:hover {
  border-color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.replay {
  margin-top: 22px;
  padding: 6px 0;
  background: none;
  border: none;
  color: #cbd5e1;
  font-size: 14px;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.replay:hover {
  color: #fff;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .eyebrow,
  h1,
  .desc,
  .buttons {
    animation: none;
  }
}

@media (max-width: 900px) {
  .hero {
    height: 520px;
    align-items: flex-start;
    padding-top: 70px;
  }

  h1 {
    font-size: 56px;
  }
}

@media (max-width: 600px) {
  .hero {
    height: 460px;
    padding-top: 56px;
  }

  .eyebrow {
    font-size: 12px;
    letter-spacing: 3px;
  }

  h1 {
    font-size: 40px;
    letter-spacing: 2px;
  }

  .desc {
    font-size: 14px;
  }

  .btn {
    padding: 10px 18px;
    font-size: 14px;
  }
}
</style>
