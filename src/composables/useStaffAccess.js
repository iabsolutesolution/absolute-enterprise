// 사내 공지 잠금 (사번 입력).
// ⚠️ 정적 사이트라 진짜 보안이 아니다: 사내 공지 본문은 JS 파일과 git 저장소에 그대로 있다.
//    "모르는 사람이 메뉴에서 바로 보지 못하게 하는 가림막" 수준으로만 써야 한다.
import { ref } from 'vue'

/* global __STAFF_PASSWORD_HASH__ */
const PASSWORD_HASH = typeof __STAFF_PASSWORD_HASH__ === 'string' ? __STAFF_PASSWORD_HASH__ : ''
const KEY = 'as-staff-unlocked'

// 모든 화면이 같은 잠금 상태를 공유하도록 모듈 단위로 둔다
const unlocked = ref(false)
let restored = false

async function sha256Hex(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function useStaffAccess() {
  // 화면이 브라우저에 뜬 뒤(onMounted)에 호출: 같은 탭에서 이미 풀었으면 유지
  function restore() {
    if (restored) return
    restored = true
    try {
      unlocked.value = Boolean(PASSWORD_HASH) && sessionStorage.getItem(KEY) === PASSWORD_HASH
    } catch {
      unlocked.value = false
    }
  }

  async function unlock(input) {
    if (!PASSWORD_HASH || !input) return false
    const ok = (await sha256Hex(input.trim())) === PASSWORD_HASH
    if (ok) {
      unlocked.value = true
      try {
        sessionStorage.setItem(KEY, PASSWORD_HASH)
      } catch {
        /* 저장 실패 시 이번 화면에서만 열림 */
      }
    }
    return ok
  }

  function lock() {
    unlocked.value = false
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      /* 무시 */
    }
  }

  return { unlocked, configured: Boolean(PASSWORD_HASH), restore, unlock, lock }
}
