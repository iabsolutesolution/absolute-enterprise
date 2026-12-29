import { createI18n } from 'vue-i18n'
import ko from './locales/ko.json'
import en from './locales/en.json'
import zh from './locales/zh.json'

export const SUPPORTED_LOCALES = ['ko', 'en', 'zh']

// 방문자가 직접 고른 언어 (브라우저에만 저장)
const KEY_LOCALE = 'as-locale'

export const i18n = createI18n({
  legacy: false,
  locale: 'ko',
  fallbackLocale: 'ko',
  messages: { ko, en, zh }
})

function applyLocale(locale) {
  i18n.global.locale.value = locale
  if (typeof document !== 'undefined') document.documentElement.lang = locale
}

// 방문자가 언어 버튼을 눌렀을 때: 바꾸고 다음 방문에도 쓰도록 기억한다
export function setLocale(locale) {
  if (!SUPPORTED_LOCALES.includes(locale)) return
  applyLocale(locale)
  try {
    localStorage.setItem(KEY_LOCALE, locale)
  } catch {
    /* 저장 실패 시 이번 방문에서만 적용 */
  }
}

function savedLocale() {
  try {
    const saved = localStorage.getItem(KEY_LOCALE)
    return SUPPORTED_LOCALES.includes(saved) ? saved : null
  } catch {
    return null
  }
}

function browserLocale() {
  // 검색 로봇에는 기본 언어(한국어)를 보여줘야 검색 결과가 영어로 바뀌지 않는다 (Yeti = 네이버)
  if (/bot|crawl|spider|slurp|yeti|daum/i.test(navigator.userAgent)) return 'ko'
  const code = (navigator.language || '').toLowerCase().split('-')[0]
  return SUPPORTED_LOCALES.includes(code) ? code : 'en'
}

// 처음 언어: 직접 고른 언어 → 브라우저 언어 → 지원하지 않는 언어면 영어
export function initLocale() {
  applyLocale(savedLocale() ?? browserLocale())
}
