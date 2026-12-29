// 랜딩(첫 방문 3D 영상) 상태. 앱 전체가 같은 값을 함께 쓴다.
import { computed, nextTick, ref } from 'vue'

// 랜딩을 끄려면 false로 바꾼다 → 처음 온 사람도 바로 메인 화면을 본다
const LANDING_ENABLED = true

// 이미 본 사람 기록 (브라우저에만 저장). index.html의 첫 방문 확인과 이름이 같아야 한다
const KEY_SEEN = 'as-landing-seen'

const filmOn = ref(false) // 랜딩이 화면에 있는지
const reachedHome = ref(false) // 랜딩을 지나 메인 화면에 도착했는지
const overSpace = ref(true) // 메뉴 막대 뒤에 랜딩 장면이 비치는 위치인지
const supported = ref(true) // 3D를 쓸 수 없는 기기로 확인되면 false
const replayCount = ref(0)

const atHome = computed(() => !filmOn.value || reachedHome.value)
const headerClear = computed(() => filmOn.value && overSpace.value)
const canReplay = computed(() => LANDING_ENABLED && supported.value)

function hasSeen() {
  try {
    return localStorage.getItem(KEY_SEEN) !== null
  } catch {
    return true // 기록할 수 없는 환경에서는 매번 뜨지 않도록 본 것으로 친다
  }
}

function markSeen() {
  try {
    localStorage.setItem(KEY_SEEN, '1')
  } catch {
    /* 무시 */
  }
}

function startOnFirstVisit(path) {
  filmOn.value = LANDING_ENABLED && path === '/' && !hasSeen()
}

// 랜딩을 접는다. 위쪽 높이가 사라지는 만큼 스크롤을 당겨 보던 자리를 지킨다
async function closeLanding() {
  if (!filmOn.value) return
  const height = document.querySelector('.landing')?.offsetHeight ?? 0
  const top = Math.max(0, window.scrollY - height)
  filmOn.value = false
  await nextTick()
  window.scrollTo(0, top)
}

function markUnsupported() {
  supported.value = false
  return closeLanding()
}

async function replay() {
  reachedHome.value = false
  overSpace.value = true
  filmOn.value = true
  replayCount.value++
  await nextTick()
  window.scrollTo(0, 0)
}

export function useLanding() {
  return {
    filmOn,
    reachedHome,
    overSpace,
    replayCount,
    atHome,
    headerClear,
    canReplay,
    startOnFirstVisit,
    markSeen,
    closeLanding,
    markUnsupported,
    replay
  }
}
