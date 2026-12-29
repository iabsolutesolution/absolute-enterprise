// 제품 카테고리 데이터.
// - 사양/특징/용도: 기존 사이트(main.js productData) + 회사 샘플 의뢰서 '사양 작성 가이드' 시트 기준
// - image: 대표 사진(없으면 null → 이름 타일로 표시), gallery: [제품 사진, 적용 예] (출처: web/CREDITS.md)
// - grades.rows: 등급별 자기 특성. ⚠️ 고객사(협력 공장) 성적서 수치만 입력. 비어 있으면 '준비 중' 안내 표시.
//   행 형식: ['N35', '1170~1220', '≥868', '≥955', '263~287', '80']  (columns 순서대로)

const MAGNET_GRADE_COLUMNS = ['Grade', 'Br (mT)', 'Hcb (kA/m)', 'Hcj (kA/m)', '(BH)max (kJ/m³)', 'Max. Temp (℃)']

export const productCategories = [
  {
    slug: 'neodymium',
    key: 'neodymium',
    code: 'Nd-Magnet',
    image: '/images/neodymium-cubes.jpg',
    gallery: [
      {
        src: '/images/neodymium-cubes.jpg',
        caption: { ko: '니켈 도금 네오디뮴 큐브 자석', en: 'Nickel-plated neodymium cube magnets', zh: '镀镍钕铁硼方块磁铁' },
        credit: 'Photo: Unknown author / Wikimedia Commons, CC BY 3.0'
      },
      {
        src: '/images/neodymium-magsafe.jpg',
        caption: { ko: '적용 예: 스마트폰 맥세이프 케이스의 자석 링', en: 'Application: magnet ring in a MagSafe phone case', zh: '应用示例：手机 MagSafe 保护壳中的磁环' },
        credit: 'Photo: Daniel Romero / Unsplash'
      }
    ],
    grades: { columns: MAGNET_GRADE_COLUMNS, rows: [] },
    ko: {
      summary: '고성능 네오디뮴 및 맞춤형 산업 자석',
      tag: 'N35~N52 · 내열 H·SH',
      features: [
        '상용 영구자석 가운데 가장 강한 자력을 가져 같은 힘을 더 작은 크기로 낼 수 있습니다.',
        '철 성분이 많아 산화되기 쉬우므로 니켈(Ni-Cu-Ni)·아연·에폭시 등 표면처리가 필수입니다.',
        '온도가 오르면 자력이 줄어듭니다. 80℃ 이상 환경에는 H(120℃)·SH(150℃) 등 내열 등급을 고릅니다.',
        '원형·사각·링·아크 등 다양한 형상과 도면 기반 맞춤 제작이 가능합니다.'
      ],
      uses: '전기차·가전 모터 · 센서 · 스피커 · 스마트폰 액세서리(맥세이프 등) · 화장품 케이스 · 자력선별기',
      gradeNote: '공급 등급: 표준 N35~N52, 내열 M·H·SH 시리즈',
      specs: [['등급', '표준 N35~N52 / 내열용 M, H, SH 시리즈'], ['코팅', '니켈(Ni-Cu-Ni), 아연, 에폭시, 금'], ['형상', '원형, 사각, 링형, 도면 기반 맞춤 제작'], ['적용', '전기차 모터, 센서, 스피커, 자력선별기']]
    },
    en: {
      summary: 'High-performance Neodymium and custom industrial magnets',
      tag: 'N35~N52 · High temp H·SH',
      features: [
        'The strongest commercial permanent magnet, delivering the same force in a smaller size.',
        'Rich in iron and prone to oxidation, so surface treatment (Ni-Cu-Ni, zinc, epoxy) is essential.',
        'Magnetic force drops as temperature rises. Choose heat-resistant grades such as H (120℃) or SH (150℃) above 80℃.',
        'Available in disc, block, ring, and arc shapes, or custom-made to your drawing.'
      ],
      uses: 'EV and appliance motors · Sensors · Speakers · Phone accessories (MagSafe, etc.) · Cosmetic cases · Magnetic separators',
      gradeNote: 'Grades: standard N35~N52, high-temperature M, H, SH series',
      specs: [['Grade', 'Standard N35~N52 / High temp M, H, SH'], ['Coating', 'Ni-Cu-Ni, Zinc, Epoxy, Gold'], ['Shapes', 'Disc, Block, Ring, Custom per drawing'], ['Apps', 'EV motors, Sensors, Speakers']]
    },
    zh: {
      summary: '高性能钕铁硼及定制工业磁铁',
      tag: 'N35~N52 · 耐高温 H·SH',
      features: [
        '商用永磁体中磁力最强，可用更小的尺寸实现相同的力。',
        '含铁量高、易氧化，必须进行镍铜镍、锌、环氧等表面处理。',
        '温度升高时磁力下降。80℃以上环境请选择 H(120℃)、SH(150℃) 等耐高温牌号。',
        '可提供圆形、方形、环形、瓦形等多种形状，并可按图定制。'
      ],
      uses: '电动汽车及家电电机 · 传感器 · 扬声器 · 手机配件（MagSafe等） · 化妆品盒 · 磁选机',
      gradeNote: '供应牌号：标准 N35~N52，耐高温 M、H、SH 系列',
      specs: [['牌号', '标准 N35~N52 / 耐高温 M, H, SH'], ['镀层', '镍铜镍, 蓝白锌, 环氧树脂, 镀金'], ['形状', '圆形, 方形, 环形, 按图定制'], ['应用', '驱动电机, 传感器, 扬声器']]
    }
  },
  {
    slug: 'ferrite',
    key: 'ferrite',
    code: 'Ferrite Magnet',
    image: '/images/ferrite-rings.jpg',
    gallery: [
      {
        src: '/images/ferrite-rings.jpg',
        caption: { ko: '페라이트 링 자석', en: 'Ferrite ring magnets', zh: '铁氧体环形磁铁' },
        credit: 'Photo: Magnequench / Wikimedia Commons, CC BY-SA 3.0'
      },
      {
        src: '/images/ferrite-dc-motor.jpg',
        caption: { ko: '적용 예: DC 모터 하우징 안의 페라이트 자석 2개 (왼쪽 아래)', en: 'Application: two ferrite magnets inside a DC motor housing (bottom left)', zh: '应用示例：直流电机外壳内的两块铁氧体磁铁（左下）' },
        credit: 'Photo: Jfer91 / Wikimedia Commons, CC BY-SA 3.0'
      }
    ],
    grades: { columns: MAGNET_GRADE_COLUMNS, rows: [] },
    ko: {
      summary: '가격 경쟁력이 높은 경제형 세라믹 자석과 고무 자석 시트',
      tag: 'Y30 · Y30BH · Y35',
      features: [
        '산화철을 주원료로 한 세라믹 자석으로 원료가 저렴해 가격 경쟁력이 높습니다.',
        '녹이 슬지 않아 별도의 도금이 필요 없습니다.',
        '자력은 네오디뮴보다 약하지만 대량 생산 부품에 경제적입니다.',
        '단단하지만 충격에 깨지기 쉬우므로 조립 시 주의가 필요합니다.'
      ],
      uses: '자동차 DC 모터(와이퍼·윈도우·시트 등) · 가전 모터 · 스피커 · 센서 · 고무 자석 시트',
      gradeNote: '공급 등급: Y30, Y30BH, Y35 등 / 고무 자석 시트',
      specs: [['품목', '페라이트 자석(원형·사각·링·아크), 고무 자석 시트'], ['등급', 'Y30, Y30BH, Y35 등'], ['형상', '도면 기반 맞춤 제작']]
    },
    en: {
      summary: 'Economical ceramic magnets and rubber magnet sheets',
      tag: 'Y30 · Y30BH · Y35',
      features: [
        'Ceramic magnets made mainly from iron oxide, with low material cost and strong price competitiveness.',
        'They do not rust, so no plating is needed.',
        'Weaker than neodymium but economical for high-volume parts.',
        'Hard yet brittle, so handle with care during assembly.'
      ],
      uses: 'Automotive DC motors (wiper, window, seat) · Appliance motors · Speakers · Sensors · Rubber magnet sheets',
      gradeNote: 'Grades: Y30, Y30BH, Y35, etc. / Rubber magnet sheets',
      specs: [['Items', 'Ferrite magnets (disc, block, ring, arc), Rubber magnet sheets'], ['Grade', 'Y30, Y30BH, Y35, etc.'], ['Shapes', 'Custom per drawing']]
    },
    zh: {
      summary: '高性价比的经济型铁氧体磁铁及橡胶磁片',
      tag: 'Y30 · Y30BH · Y35',
      features: [
        '以氧化铁为主要原料的陶瓷磁铁，原料成本低，价格竞争力强。',
        '不生锈，无需另外电镀。',
        '磁力弱于钕铁硼，但适合大批量零部件，经济实惠。',
        '质地坚硬但易碎，组装时需注意。'
      ],
      uses: '汽车直流电机（雨刮、车窗、座椅等） · 家电电机 · 扬声器 · 传感器 · 橡胶磁片',
      gradeNote: '供应牌号：Y30、Y30BH、Y35 等 / 橡胶磁片',
      specs: [['品目', '铁氧体磁铁（圆形、方形、环形、瓦形）, 橡胶磁片'], ['牌号', 'Y30, Y30BH, Y35 等'], ['形状', '按图定制']]
    }
  },
  {
    slug: 'smco',
    key: 'smco',
    code: 'Sm-Co Magnet',
    // SmCo 자석 단품의 무료 사진이 없어 '적용 예 + 원료' 사진 사용. 실물 사진 수령 시 교체 권장.
    image: '/images/smco-headphones.jpg',
    gallery: [
      {
        src: '/images/smco-headphones.jpg',
        caption: { ko: '적용 예: 사마륨코발트 자석을 쓴 헤드폰 드라이버 (1980년대 제품)', en: 'Application: headphone driver using samarium-cobalt magnets (1980s model)', zh: '应用示例：采用钐钴磁铁的耳机驱动单元（1980年代产品）' },
        credit: 'Photo: Colin99 / Wikimedia Commons, CC BY-SA 4.0'
      },
      {
        src: '/images/smco-samarium.jpg',
        caption: { ko: '원료: 사마륨(Sm) 금속', en: 'Raw material: samarium (Sm) metal', zh: '原料：钐（Sm）金属' },
        credit: 'Photo: Hi-Res Images of Chemical Elements / Wikimedia Commons, CC BY 3.0'
      }
    ],
    grades: { columns: MAGNET_GRADE_COLUMNS, rows: [] },
    ko: {
      summary: '고온 환경에서도 자력을 유지하는 내열 희토류 자석',
      tag: '고온 · 내식성',
      features: [
        '고온에서도 자력 감소가 적어 네오디뮴을 쓰기 어려운 고온 환경에 적합합니다.',
        '부식에 강해 대부분 별도의 도금 없이 사용할 수 있습니다.',
        '자력은 네오디뮴 다음으로 강하며, 원료 특성상 단가가 높습니다.',
        '단단하지만 깨지기 쉬워 가공과 조립에 주의가 필요합니다.'
      ],
      uses: '고온용 모터 · 항공·방산 부품 · 고온 센서 · 고급 헤드폰·마이크 드라이버 · 계측기 · 의료·산업 장비',
      gradeNote: '공급 등급은 사용 온도와 요구 자력에 맞춰 상담 후 제안합니다.',
      specs: [['특징', '내열·내식성 우수'], ['형상', '원형, 사각, 링형, 도면 기반 맞춤 제작']]
    },
    en: {
      summary: 'Heat-resistant rare-earth magnets that hold their force at high temperatures',
      tag: 'High temp · Corrosion resistant',
      features: [
        'Little loss of magnetic force at high temperatures, ideal where neodymium is hard to use.',
        'Highly corrosion resistant, usually used without plating.',
        'Second only to neodymium in strength, with a higher price due to raw materials.',
        'Hard yet brittle, so machining and assembly need care.'
      ],
      uses: 'High-temperature motors · Aerospace and defense parts · High-temperature sensors · Premium headphone and microphone drivers · Instruments · Medical and industrial equipment',
      gradeNote: 'We propose grades after reviewing your operating temperature and required force.',
      specs: [['Features', 'Excellent heat and corrosion resistance'], ['Shapes', 'Disc, Block, Ring, Custom per drawing']]
    },
    zh: {
      summary: '高温环境下仍能保持磁力的耐热稀土磁铁',
      tag: '耐高温 · 耐腐蚀',
      features: [
        '高温下磁力衰减小，适用于钕铁硼难以使用的高温环境。',
        '耐腐蚀性强，大多无需电镀即可使用。',
        '磁力仅次于钕铁硼，因原料特性价格较高。',
        '质地坚硬但易碎，加工与组装需注意。'
      ],
      uses: '高温电机 · 航空航天及国防零部件 · 高温传感器 · 高端耳机及麦克风驱动单元 · 仪器仪表 · 医疗及工业设备',
      gradeNote: '根据使用温度与所需磁力，咨询后推荐牌号。',
      specs: [['特点', '耐热、耐腐蚀性优异'], ['形状', '圆形, 方形, 环形, 按图定制']]
    }
  },
  {
    slug: 'rubber',
    key: 'rubber',
    code: 'Precision Rubber',
    image: '/images/rubber.png',
    gallery: [],
    grades: null,
    ko: {
      summary: '무전기 및 IT 기기용 초정밀 방수/방진 부품',
      tag: '키패드 · O-링 · 가스켓',
      features: [
        '사용 환경에 맞춰 EPDM(실외·차량), NBR(내유성), 실리콘(식품·의료) 등 재질을 고릅니다.',
        '2D/3D 도면을 바탕으로 정밀 금형을 설계하고 양산합니다.',
        '방수·방진, 절연, 진동 흡수 등 기능에 맞춘 형상을 제작합니다.'
      ],
      uses: '무전기·IT 기기 키패드 · 방수 패킹 · 차량 그로밋·부츠 · 전기 시스템 절연 부품',
      specs: [['재질', 'EPDM(실외/차량), NBR(내유성), 실리콘(식품/의료)'], ['제품', '키패드, O-링, 안테나 캡, 실리콘 패킹·가스켓, 그로밋, 오일씰, 댐퍼, 부츠'], ['역량', '2D/3D 도면 기반 정밀 금형 설계 및 양산']]
    },
    en: {
      summary: 'High-precision waterproof/dustproof parts for radios and IT devices',
      tag: 'Keypad · O-ring · Gasket',
      features: [
        'Materials chosen for the environment: EPDM (outdoor, automotive), NBR (oil resistant), silicone (food, medical).',
        'Precision molds designed and mass-produced from 2D/3D drawings.',
        'Shapes made for sealing, insulation, and vibration damping.'
      ],
      uses: 'Radio and IT keypads · Waterproof packing · Automotive grommets and boots · Electrical insulation parts',
      specs: [['Material', 'EPDM (auto), NBR (oil), Silicone (medical)'], ['Products', 'Keypads, O-rings, Antenna caps, Packing and gaskets, Grommets, Oil seals, Dampers'], ['Capability', 'Custom molding based on 2D/3D drawings']]
    },
    zh: {
      summary: '无线对讲机及IT设备用超精密防水/防尘部件',
      tag: '按键 · O型圈 · 垫片',
      features: [
        '根据使用环境选择 EPDM（户外、汽车）、NBR（耐油）、硅胶（食品、医疗）等材质。',
        '基于2D/3D图纸设计精密模具并量产。',
        '可按防水防尘、绝缘、减震等功能制作形状。'
      ],
      uses: '对讲机及IT设备按键 · 防水密封件 · 汽车护套及防尘罩 · 电气绝缘部件',
      specs: [['材质', 'EPDM(汽车), NBR(耐油), 硅胶(医疗)'], ['产品', '按键, O型圈, 天线帽, 硅胶密封圈及垫片, 护套, 油封, 减震器'], ['能力', '基于2D/3D图纸的定制生产']]
    }
  },
  {
    slug: 'custom',
    key: 'custom',
    code: 'Custom Parts',
    image: '/images/product-custom.jpg',
    gallery: [],
    grades: null,
    ko: {
      summary: '도면 기반 맞춤 가공 및 기타 산업 부품',
      tag: '2D/3D 도면 기반',
      features: [
        '고객 도면을 바탕으로 자석·고무 부품의 형상과 사양을 맞춤 제작합니다.',
        'Shield Magnet, Magnet Application 등 조립형 부품도 상담할 수 있습니다.',
        '받은 도면은 견적·제작 목적에만 사용합니다.'
      ],
      uses: '주차 인식 센서 · 광분배기 · 조립형 자석 부품 · 기타 산업 부품',
      specs: [['범위', '자석·고무 맞춤 형상, Shield Magnet, Magnet Application'], ['기타', '주차 인식 센서, 광분배기 등 산업 부품']]
    },
    en: {
      summary: 'Custom machining per drawing and other industrial parts',
      tag: 'Based on 2D/3D drawings',
      features: [
        'Magnet and rubber parts made to the shape and specs in your drawing.',
        'Assembled parts such as shield magnets and magnet applications are also available.',
        'Drawings you send are used only for quoting and production.'
      ],
      uses: 'Parking sensors · Optical splitters · Magnet assemblies · Other industrial parts',
      specs: [['Scope', 'Custom magnet and rubber shapes, Shield magnets, Magnet applications'], ['Others', 'Parking sensors, Optical splitters, etc.']]
    },
    zh: {
      summary: '按图定制加工及其他工业零部件',
      tag: '基于2D/3D图纸',
      features: [
        '根据客户图纸定制磁铁及橡胶零部件的形状与规格。',
        '也可咨询屏蔽磁铁、磁铁组件等组装型零部件。',
        '收到的图纸仅用于报价与生产。'
      ],
      uses: '停车传感器 · 光分路器 · 磁铁组件 · 其他工业零部件',
      specs: [['范围', '磁铁及橡胶定制形状, 屏蔽磁铁, 磁铁应用'], ['其他', '停车传感器, 光分路器等']]
    }
  }
]
