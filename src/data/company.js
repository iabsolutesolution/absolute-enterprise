// 기존 사이트(index.html, main.js)의 회사 콘텐츠를 옮긴 데이터.

export const contact = {
  phone: '', // TODO: 대표번호 수령 후 입력. 비어 있으면 화면에 표시하지 않음.
  email: 'iabsolutesolution@gmail.com',
  hours: '09:00–18:00',
  mapSrc:
    'https://maps.google.com/maps?q=120%2C+Heungdeokjungang-ro%2C+Giheung-gu%2C+Yongin-si%2C+Gyeonggi-do&t=&z=16&ie=UTF8&iwloc=&output=embed'
}

export const overview = {
  ko: [
    '앱솔루트솔루션은 단순 유통을 넘어, 제조사의 파트너로서 최적의 부품 솔루션을 제안합니다.',
    '2015년 9월 설립된 앱솔루트 솔루션은 인적자원관리 사업을 시작으로 다양한 분야에서 납품 및 개발을 진행해 온 기업입니다.',
    '당사의 주요 제품으로는 네오디뮴(NdFeB, SmCo, Ferrite 등), Shield Magnet, Magnet Application을 비롯한 다양한 자석 제품을 제작 및 공급합니다.',
    '또한, 차량 및 외장재 부품용으로 다양한 라바(합성고무) 제품을 제공합니다. 자동차 전기 시스템의 절연 보호를 위한 라바 제품을 공급하여 시스템의 안전성과 안정적인 작동을 보장합니다.',
    '이 외에도 주차 인식 센서, 광분배기 등 다양한 산업 분야의 제품을 개발 및 공급하고 있습니다.'
  ],
  en: [
    'Absolute Solution proposes optimal component solutions as a manufacturing partner, going beyond simple distribution.',
    'Founded in Sep 2015, Absolute Solution has expanded from HR management to component supply and development.',
    'Our main products include Neodymium (NdFeB, SmCo, Ferrite), Shield Magnets, and various magnet applications.',
    'We also provide precision rubber components for automotive and exterior parts, ensuring system safety and stability.',
    'Additionally, we develop and supply products for various industries such as parking sensors and optical splitters.'
  ],
  zh: [
    'Absolute Solution 超越单纯的分销，作为制造商的合作伙伴提出最佳的零部件解决方案。',
    'Absolute Solution 成立于 2015 年 9 月，从人力资源管理业务起步，现已扩展至零部件供应和开发领域。',
    '我们的主要产品包括钕铁硼（NdFeB、SmCo、Ferrite）、屏蔽磁铁、磁铁应用以及各种磁铁产品的制造和供应。',
    '此外，我们还提供用于汽车和外部部件的精密橡胶组件，确保系统的安全性和稳定性。',
    '另外，我们还开发并供应停车传感器、光分路器等各行业的产品。'
  ]
}

// 연혁 (최신순)
export const history = [
  { year: 2023, month: 'Feb', ko: '애경화장품 화장품 CASE용 네오디늄자석 공급', en: 'Supplied Neodymium magnets for Aekyung Cosmetics cases', zh: '向爱敬化妆品供应钕磁铁（化妆品外壳用）' },
  { year: 2022, month: 'Oct', ko: '인프라일렉 완구 조립용 네오디늄 자석 공급', en: 'Supplied Neodymium magnets for InfraElec toy assembly', zh: '向 InfraElec 供应钕磁铁（玩具组装用）' },
  { year: 2022, month: 'Jun', ko: '㈜효성전기, 케이엠티, 일오삼코리아 Motor용 자석공급', en: 'Supplied motor magnets to Hyoseong Electric, KMT, 153 Korea', zh: '向晓星电机、KMT、153 Korea 供应电机用磁铁' },
  { year: 2022, month: 'Feb', ko: 'NINGBO SUNNY WEALTH 과 한국영업소 업무 협약', en: 'Business agreement with NINGBO SUNNY WEALTH Korea office', zh: '与 NINGBO SUNNY WEALTH 韩国办事处签订业务协议' },
  { year: 2020, month: 'Oct', ko: '백금티엔에이 차량용 브라켓용 자석공급 개시', en: 'Started supplying magnets for Platinum T&A vehicle brackets', zh: '开始向 Platinum T&A 供应车辆支架用磁铁' },
  { year: 2020, month: 'Mar', ko: '153코리아(모토 종합 회사) 모터용 자석 공급개시', en: 'Started supplying motor magnets to 153 Korea', zh: '开始向 153 Korea 供应电机用磁铁' },
  { year: 2018, month: 'Dec', ko: 'ANSON Magnet(중국)의 한국지사 업무 협약 / 삼성 Folder Phone용(B4, B5~) 자석 공급, 애플 Book cover용 자석 공급', en: 'Business agreement with ANSON Magnet (China) Korea branch / Samsung folder phone and Apple book cover magnet supply', zh: '与 ANSON Magnet (中国) 签订韩国分公司业务协议 / 供应三星折叠手机及苹果书套用磁铁' },
  { year: 2017, month: 'Mar', ko: '자석전문화사 ㈜노바텍 경영컨설팅 체결 (~2018.9)', en: 'Consulting agreement with Novatech (~2018.9)', zh: '与磁铁专业公司 Novatech 签订经营咨询协议 (~2018.9)' },
  { year: 2015, month: 'Sep', ko: '㈜앱솔루트솔루션 설립', en: 'Established Absolute Solution Co., Ltd.', zh: '成立 Absolute Solution Co., Ltd.' }
]

// 핵심 경쟁력 (기존 Why Us / Trust 섹션)
export const strengths = [
  { icon: 'qc', ko: ['현지 품질 관리', '출고 전 Gauss 및 치수 전수 검사를 통해 불량률 0%에 도전합니다.'], en: ['Local QC', 'We challenge 0% defect rates through full Gauss and dimension inspections before shipment.'], zh: ['当地质量管理', '通过出厂前的全数 Gauss 及尺寸检查，挑战 0% 不良率。'] },
  { icon: 'custom', ko: ['맞춤 설계', '고객 니즈에 맞춘 세밀한 커스텀 설계를 지원합니다.'], en: ['Custom design', 'Detailed custom design support tailored to your needs.'], zh: ['定制设计', '根据客户需求提供细致的定制设计支持。'] },
  { icon: 'price', ko: ['가격 경쟁력', '현지 공장 직거래를 통해 최적의 단가를 제공합니다.'], en: ['Competitive price', 'Optimal pricing through direct dealings with local factories.'], zh: ['价格竞争力', '通过与当地工厂直接交易提供最优价格。'] },
  { icon: 'delivery', ko: ['빠른 납기', '체계적인 물류 시스템으로 안전하고 신속하게 납품합니다.'], en: ['Fast delivery', 'Safe and fast delivery through a systematic logistics system.'], zh: ['快速交货', '通过系统化物流体系，安全快速交货。'] }
]

// 업무 프로세스
export const workProcess = {
  ko: [['문의', '제품 및 사양 문의 접수'], ['견적', '사양 검토 및 상세 견적'], ['검사·QC', '사양 확인 및 출고 전 품질 검사'], ['납품', '안전하고 빠른 납품']],
  en: [['Inquiry', 'Product and spec inquiry'], ['Quotation', 'Spec review and quote'], ['Inspection · QC', 'Spec check and pre-shipment QC'], ['Delivery', 'Safe and fast delivery']],
  zh: [['咨询', '产品及规格咨询'], ['报价', '规格审查及报价'], ['检验 · QC', '规格确认及出厂前质量检查'], ['交货', '安全快速交货']]
}
