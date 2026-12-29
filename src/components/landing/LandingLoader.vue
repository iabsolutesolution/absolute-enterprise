<script setup>
// 랜딩 로딩바: 앞서 달아나는 쇳조각을 말굽자석이 쫓아간다.
// 3D를 계산하는 동안에도 멈추지 않도록 transform 전환만 쓴다 (계산과 따로 그려짐)
import { useI18n } from 'vue-i18n'

defineProps({
  progress: { type: Number, default: 0 } // 0~1
})

const { t } = useI18n()
</script>

<template>
  <div
    class="loader"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(progress * 100)"
    :aria-label="t('landing.loading')"
    :style="{ '--shift': `${(progress - 1) * 100}%` }"
  >
    <div class="lane">
      <div class="track"><div class="fill" /></div>
      <!-- 폭이 로딩바와 같은 띠를 밀어서 오른쪽 끝에 붙은 조각과 자석을 움직인다 -->
      <div class="runner piece"><i /></div>
      <div class="runner magnet">
        <svg viewBox="0 0 44 44" fill="none" stroke-width="10" aria-hidden="true">
          <path d="M28 10H20a12 12 0 0 0 0 24h8" stroke="#dbe2ee" />
          <path d="M28 10h10" stroke="#ff5a1f" />
          <path d="M28 34h10" stroke="#3b82f6" />
        </svg>
      </div>
    </div>
    <p>{{ t('landing.loading') }}</p>
  </div>
</template>

<style scoped>
.loader {
  position: fixed;
  top: 46%;
  left: 50%;
  z-index: 3;
  width: min(340px, 64vw);
  margin-left: calc(min(340px, 64vw) / -2);
  pointer-events: none;
  transition: opacity 0.5s, visibility 0.5s;
}

.lane {
  position: relative;
  height: 44px;
}

.track {
  position: absolute;
  top: 20px;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.25);
  overflow: hidden;
}

.fill,
.runner {
  transform: translateX(var(--shift));
  transition: transform 1.1s cubic-bezier(0.2, 0.7, 0.3, 1);
}

.fill {
  height: 100%;
  background: var(--color-cta);
}

.runner {
  position: absolute;
  inset: 0;
}

.piece i {
  position: absolute;
  top: 15px;
  right: -14px;
  width: 14px;
  height: 14px;
  background: linear-gradient(135deg, #fff, #94a3b8);
  animation: tumble 0.9s linear infinite;
}

/* 자석은 한 박자 늦게 출발해 뒤쫓는다 */
.magnet {
  transition-duration: 1.5s;
  transition-delay: 0.12s;
}

.magnet svg {
  position: absolute;
  top: 0;
  right: -10px;
  width: 44px;
  height: 44px;
  filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.35));
  animation: chase 0.5s ease-in-out infinite alternate;
}

p {
  margin-top: 10px;
  text-align: center;
  font-size: 14px;
  color: #d3deef;
}

@keyframes tumble {
  to {
    transform: rotate(360deg);
  }
}

@keyframes chase {
  from {
    transform: translateX(-7px) rotate(-5deg);
  }
  to {
    transform: translateX(-1px) rotate(5deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .fill,
  .runner {
    transition: none;
  }

  .piece i,
  .magnet svg {
    animation: none;
  }
}
</style>
