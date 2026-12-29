// 게시판 데이터: content/board/posts.json 하나에서 읽고 검사한다.
// 작성 규칙은 content/README.md 참고.
import rawPosts from '/content/board/posts.json?raw'

export const CATEGORIES = ['notice', 'news', 'docs', 'staff']
// '전체' 탭에 보이는 분류 (사내 공지는 자기 탭에서만)
export const PUBLIC_CATEGORIES = ['notice', 'news', 'docs']

const LOCALES = ['ko', 'en', 'zh']
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const FILE_PATH = '/content/files/'

// content/files/ 의 실제 파일 → 빌드 후 URL
const fileUrls = Object.fromEntries(
  Object.entries(
    import.meta.glob('/content/files/*', { query: '?url', import: 'default', eager: true })
  ).map(([path, url]) => [path.slice(FILE_PATH.length), url])
)

// 시간대(KST 등)와 무관하게 연·월·일 숫자만으로 실제 존재하는 날짜인지 확인 (예: 2026-02-30 거부)
function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

function lineOf(text, position) {
  return text.slice(0, position).split('\n').length
}

function parseJson(text) {
  try {
    return { data: JSON.parse(text) }
  } catch (err) {
    const pos = Number(/position (\d+)/.exec(err.message)?.[1])
    const where = Number.isFinite(pos) ? ` (${lineOf(text, pos)}번째 줄 근처)` : ''
    return { error: `posts.json 문법 오류${where}: 쉼표·따옴표·괄호를 확인하세요. [${err.message}]` }
  }
}

// "문자열" 또는 { ko, en, zh } → { ko, en, zh } (ko 필수)
function toLocalized(value, isValidItem) {
  if (isValidItem(value)) return { ko: value }
  if (value && typeof value === 'object' && !Array.isArray(value) && isValidItem(value.ko)) {
    const out = {}
    for (const lang of LOCALES) if (isValidItem(value[lang])) out[lang] = value[lang]
    return out
  }
  return null
}

const isText = (v) => typeof v === 'string' && v.trim() !== ''
const isParagraphs = (v) => Array.isArray(v) && v.length > 0 && v.every(isText)
const isSafeUrl = (v) => typeof v === 'string' && /^(https?:\/\/|\/)/.test(v)

function validate(item, index, seen) {
  const label = `게시글 ${Number.isInteger(item?.no) ? `no=${item.no}` : `${index + 1}번째`}`
  const errors = []
  const err = (msg) => errors.push(`${label}: ${msg}`)

  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    err('{ } 로 감싼 글 형식이 아닙니다')
    return { errors }
  }
  if (!Number.isInteger(item.no) || item.no < 1) err('"no"는 1 이상의 숫자여야 합니다')
  else if (seen.has(item.no)) err(`"no" ${item.no}번이 다른 글과 겹칩니다`)
  else seen.add(item.no)

  if (!CATEGORIES.includes(item.category)) err(`"category"는 ${CATEGORIES.join(', ')} 중 하나여야 합니다`)
  if (!isValidDate(item.date)) err('"date"는 2026-12-01 형식의 올바른 날짜여야 합니다')

  const title = toLocalized(item.title, isText)
  if (!title) err('"title"이 비어 있습니다 (한국어 제목 필수)')
  const body = toLocalized(item.body, isParagraphs)
  if (!body) err('"body"는 ["문단", ...] 형식이어야 합니다 (한국어 본문 필수)')

  let popup = null
  if (item.popup !== undefined) {
    const { start, end } = item.popup || {}
    if (!isValidDate(start) || !isValidDate(end)) err('"popup"의 start, end는 날짜 형식이어야 합니다')
    else if (start > end) err('"popup"의 start가 end보다 늦습니다')
    else popup = { start, end }
  }

  const attachments = []
  if (item.attachments !== undefined) {
    if (!Array.isArray(item.attachments)) err('"attachments"는 [ ] 목록이어야 합니다')
    else
      for (const a of item.attachments) {
        if (!isText(a?.file)) {
          err('첨부의 "file"이 비어 있습니다')
          continue
        }
        const url = fileUrls[a.file] ?? null
        if (!url) {
          const msg = `${label}: 첨부 파일 "${a.file}"이 content/files/ 에 없습니다`
          // 개발 중에는 '파일 준비 중'으로 표시하고 넘어가고, 빌드에서는 오류
          if (import.meta.env.DEV) console.warn(`[게시판] ${msg}`)
          else errors.push(msg)
        }
        attachments.push({ file: a.file, label: toLocalized(a.label, isText) ?? { ko: a.file }, url })
      }
  }

  const links = []
  if (item.links !== undefined) {
    if (!Array.isArray(item.links)) err('"links"는 [ ] 목록이어야 합니다')
    else
      for (const l of item.links) {
        if (!isSafeUrl(l?.url)) err('링크 "url"은 https:// 로 시작해야 합니다')
        else links.push({ url: l.url, label: toLocalized(l.label, isText) ?? { ko: l.url } })
      }
  }

  return {
    errors,
    post: {
      no: item.no,
      category: item.category,
      date: item.date,
      title,
      body,
      pinned: item.pinned === true,
      draft: item.draft === true,
      popup,
      attachments,
      links
    }
  }
}

function load() {
  const { data, error } = parseJson(rawPosts)
  if (error) return { posts: [], errors: [error] }
  if (!Array.isArray(data)) return { posts: [], errors: ['posts.json은 [ ] 로 시작하고 끝나야 합니다'] }

  const seen = new Set()
  const posts = []
  const errors = []
  data.forEach((item, i) => {
    // 임시 저장 글은 검사하지 않고 제외
    if (item?.draft === true) return
    const result = validate(item, i, seen)
    if (result.errors.length) errors.push(...result.errors)
    else posts.push(result.post)
  })
  return { posts, errors }
}

const loaded = load()

if (loaded.errors.length) {
  const message = `[게시판] content/board/posts.json 확인 필요\n- ${loaded.errors.join('\n- ')}`
  // 개발 중에는 문제 글만 빼고 보여주고, 빌드(배포)는 멈춘다
  if (import.meta.env.DEV) console.error(message)
  else throw new Error(message)
}

const byNewest = (a, b) => (a.date === b.date ? b.no - a.no : a.date < b.date ? 1 : -1)
const allPosts = [...loaded.posts].sort(byNewest)

export function pickLocale(value, locale) {
  return value?.[locale] ?? value?.ko
}

// 목록: 고정글 먼저, 그다음 최신순. category 없으면 '전체'(사내 공지 제외)
export function listPosts(category) {
  const list = category
    ? allPosts.filter((p) => p.category === category)
    : allPosts.filter((p) => PUBLIC_CATEGORIES.includes(p.category))
  return [...list.filter((p) => p.pinned), ...list.filter((p) => !p.pinned)]
}

export function latestPosts(category, count = 4) {
  return allPosts.filter((p) => p.category === category).slice(0, count)
}

export function getPost(no) {
  return allPosts.find((p) => p.no === Number(no)) ?? null
}

// 같은 분류 안에서 최신순 기준 이전/다음 글
export function adjacentPosts(post) {
  const list = allPosts.filter((p) => p.category === post.category)
  const i = list.findIndex((p) => p.no === post.no)
  return { newer: list[i - 1] ?? null, older: list[i + 1] ?? null }
}

// today: 'YYYY-MM-DD' (방문자 기기 날짜)
// 사내 공지는 잠금 대상이라 팝업으로 띄우지 않는다
export function activePopups(today) {
  return allPosts.filter(
    (p) => p.category !== 'staff' && p.popup && p.popup.start <= today && today <= p.popup.end
  )
}

export function postNumbers() {
  return allPosts.map((p) => p.no)
}
