import { computed, unref } from 'vue'
import { useI18n } from 'vue-i18n'

// { ko, en, zh } 형태의 콘텐츠에서 현재 언어 값을 꺼낸다. 없으면 ko로 대체.
export function useLocaleData(source) {
  const { locale } = useI18n()
  return computed(() => {
    const data = unref(source)
    return data?.[locale.value] ?? data?.ko
  })
}
