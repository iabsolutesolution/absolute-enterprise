// EmailJS REST API로 견적 요청 메일 전송 (별도 SDK 의존성 없이 fetch 사용).
// 템플릿 변수는 기존 사이트와 동일: name, company, email, phone, subject, message, reply_to

const ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send'

const config = {
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  replyTo: import.meta.env.VITE_EMAILJS_REPLY_TO
}

export function isEmailConfigured() {
  return Boolean(config.publicKey && config.serviceId && config.templateId)
}

export async function sendQuoteRequest(params) {
  if (!isEmailConfigured()) throw new Error('EmailJS is not configured')

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: config.serviceId,
      template_id: config.templateId,
      user_id: config.publicKey,
      template_params: { ...params, reply_to: config.replyTo }
    })
  })

  if (!res.ok) throw new Error(`EmailJS ${res.status}: ${await res.text()}`)
}
