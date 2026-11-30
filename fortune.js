/* =========================================================
   2027 정미년 신년운세 – fortune.js
   생년월일 → (음양력 변환) → 년주·일주·월지·시지 → 2027 정미와의
   십성·지지 관계 → 영역별 점수·문장 생성. 외부 의존: kor-lunar(KASI)
   ========================================================= */
(function () {
  'use strict';

  var K = window.korLunar || null;

  /* ---------- 기본 표 ---------- */
  var GAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var GAN_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var GAN_E = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var JI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var JI_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var JI_E = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  var ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var ANIMAL_H = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '犬', '猪'];

  var ELEM_H = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var GEN = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };
  var CTRL = { '목': '토', '토': '수', '수': '화', '화': '금', '금': '목' };

  var YEARGAN_2027 = 3;  // 정(丁)
  var YEARJI_2027 = 7;   // 미(未)

  /* ---------- 지지 관계 ---------- */
  var HAP6 = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  var CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
  var HYUNG = [[2, 5, 8], [1, 10, 7], [0, 3]];
  var WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];

  function pairIn(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)) return true;
    }
    return false;
  }
  function tripleIn(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.indexOf(a) >= 0 && t.indexOf(b) >= 0 && a !== b) return true;
    }
    return false;
  }
  function relBetween(a, b) {
    if (a === b) return 'same';
    if (pairIn(HAP6, a, b)) return 'hap';
    if (tripleIn(SAMHAP, a, b)) return 'sam';
    if (pairIn(CHUNG, a, b)) return 'chung';
    if (tripleIn(HYUNG, a, b)) return 'hyung';
    if (pairIn(WONJIN, a, b)) return 'wonjin';
    return 'none';
  }

  /* ---------- 절기 기준 월지 ---------- */
  var MONTH_START = [
    {m: 1, d: 6, j: 1}, {m: 2, d: 4, j: 2}, {m: 3, d: 6, j: 3},
    {m: 4, d: 5, j: 4}, {m: 5, d: 6, j: 5}, {m: 6, d: 6, j: 6},
    {m: 7, d: 7, j: 7}, {m: 8, d: 8, j: 8}, {m: 9, d: 8, j: 9},
    {m: 10, d: 8, j: 10}, {m: 11, d: 7, j: 11}, {m: 12, d: 7, j: 0}
  ];
  function birthMonthJi(sm, sd) {
    var cur = 0; // 1월 1~5일은 자월(子月)
    for (var i = 0; i < MONTH_START.length; i++) {
      var b = MONTH_START[i];
      if (sm > b.m || (sm === b.m && sd >= b.d)) cur = b.j;
    }
    return cur;
  }

  /* ---------- 해시 (같은 입력 → 같은 결과) ---------- */
  function hash(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  /* ---------- 십성 ---------- */
  function tenGod(selfGan, otherGan) {
    var se = GAN_E[selfGan], oe = GAN_E[otherGan];
    var key, label, same = (selfGan % 2) === (otherGan % 2);
    if (se === oe) { key = '비겁'; label = same ? '비견' : '겁재'; }
    else if (GEN[se] === oe) { key = '식상'; label = same ? '식신' : '상관'; }
    else if (GEN[oe] === se) { key = '인성'; label = same ? '편인' : '정인'; }
    else if (CTRL[se] === oe) { key = '재성'; label = same ? '편재' : '정재'; }
    else { key = '관성'; label = same ? '편관' : '정관'; }
    return { key: key, label: label };
  }

  var GOD_SHORT = {
    비겁: '나와 같은 기운이 겹치는 자리라 경쟁과 자립이 함께 옵니다.',
    식상: '내 기운이 밖으로 나가는 자리라 표현하고 움직이는 만큼 성과가 됩니다.',
    재성: '내가 다스리는 기운이 들어오는 자리라 돈과 현실 감각이 살아납니다.',
    관성: '나를 누르며 세우는 기운이 들어오는 자리라 책임과 성장이 함께 옵니다.',
    인성: '나를 채워 주는 기운이 들어오는 자리라 배움과 도움이 따라옵니다.'
  };

  /* ---------- 문장 자원 ---------- */
  var KEYWORDS = {
    재성: ['거두는 해', '값을 매기는 해'],
    관성: ['세워지는 해', '이름이 붙는 해'],
    인성: ['채우는 해', '숨 고르는 해'],
    식상: ['펼치는 해', '말이 통해지는 해'],
    비겁: ['가다듬는 해', '나를 세우는 해']
  };

  var ONELINE = {
    재성: [
      '노력이 숫자로 바뀝니다. 벌고 쓰는 감각이 또렷해지는 한 해예요.',
      '현실 감각이 살아납니다. 확인하고 옮기는 일이 곧 성과가 되는 해예요.'
    ],
    관성: [
      '기준이 생기고 맡은 일이 자리를 잡습니다. 책임이 곧 실력이 되는 해예요.',
      '규율이 나를 지켜 줍니다. 해야 할 일을 순서대로 하면 결과가 따라와요.'
    ],
    인성: [
      '배우고 쉬는 사이에 다음이 준비됩니다. 서두르지 않아도 늦지 않은 해예요.',
      '도움과 정보가 들어옵니다. 받은 만큼 정리해 두면 내 것이 돼요.'
    ],
    식상: [
      '가만히 있으면 아까운 해예요. 말하고 만들고 움직일수록 커집니다.',
      '표현이 무기가 됩니다. 밖으로 내놓은 것이 기회를 데려와요.'
    ],
    비겁: [
      '동료와 경쟁 사이에서 내 몫을 확인하는 해예요. 비교보다 정리가 필요합니다.',
      '기운이 넘치는 만큼 부딪히기 쉬워요. 페이스를 나누면 오래 갑니다.'
    ]
  };

  var LUCK_TEXT = {
    재물: {
      재성: [
        '돈이 도는 길이 짧아지는 해예요. 들어온 돈을 쓸 곳에 바로 붙이면 남는 게 눈에 보입니다.',
        '버는 힘보다 모으는 힘이 붙는 해예요. 저축 통장을 하나 더 만들면 체감이 큽니다.'
      ],
      관성: [
        '벌이가 안정되는 쪽으로 움직여요. 급한 투자보다 자리 잡은 수입을 키우는 편이 맞습니다.',
        '성과가 평가로 이어져 수입이 따라옵니다. 한 일을 기록으로 남겨 두세요.'
      ],
      인성: [
        '큰돈보다 새는 돈을 막는 해예요. 고정지출을 한 번 정리하면 남는 금액이 달라집니다.',
        '배움에 쓴 돈이 나중에 값이 됩니다. 지금은 아끼는 쪽이 이기는 해예요.'
      ],
      식상: [
        '아이디어가 돈이 되는 해예요. 부업·제안·콘텐츠처럼 손을 움직이는 일에 기회가 있습니다.',
        '만들어서 내놓는 쪽이 잘 풀립니다. 작게라도 결과물을 밖에 꺼내 보세요.'
      ],
      비겁: [
        '지출이 앞서기 쉬운 해예요. 함께하는 자리에서 쓰는 돈에 한도를 정해 두면 좋습니다.',
        '벌기보다 지키는 해로 잡으세요. 큰 베팅은 다음으로 미루는 편이 낫습니다.'
      ]
    },
    직장: {
      재성: [
        '성과가 숫자로 인정받는 해예요. 목표를 금액과 기한으로 세워 보세요.',
        '일의 우선순위가 분명해집니다. 돈이 되는 일부터 정리하면 흐름이 트여요.'
      ],
      관성: [
        '맡은 일이 커지고 이름이 붙는 해예요. 책임을 피하지 않으면 다음 자리가 보입니다.',
        '규칙을 지키는 사람이 인정받습니다. 문서와 보고를 꼼꼼히 챙기세요.'
      ],
      인성: [
        '자격·교육·이직 준비에 힘이 실리는 해예요. 공부한 만큼 바로 써먹습니다.',
        '윗사람의 지원이 따라오는 해예요. 도움을 청하는 쪽이 더 빨리 갑니다.'
      ],
      식상: [
        '내 방식이 통하는 해예요. 새 업무나 새 프로젝트를 직접 제안해 보세요.',
        '말과 글에서 성과가 나옵니다. 발표와 기획을 맡으면 좋은 해예요.'
      ],
      비겁: [
        '팀 안에서 경쟁이 붙는 해예요. 비교보다 내 강점 하나를 숫자로 만들면 이깁니다.',
        '혼자보다 같이 할 때 커집니다. 다만 역할과 몫은 처음에 분명히 하세요.'
      ]
    },
    애정: {
      재성: [
        '마음이 현실로 옮겨가는 해예요. 어렴풋하던 사이가 만남과 약속으로 이어집니다.',
        '현실적인 조건을 함께 보게 됩니다. 돈 이야기를 꺼내도 관계가 상하지 않아요.'
      ],
      관성: [
        '책임 있는 관계로 넘어가기 좋은 해예요. 다만 상대의 기준을 먼저 물어보세요.',
        '한 사람에게 마음을 정리하는 해예요. 약속을 미루면 흐름이 흐려집니다.'
      ],
      인성: [
        '가족과 오랜 인연이 편안해지는 해예요. 새 인연보다 깊어지는 쪽이 좋습니다.',
        '돌봄이 관계를 살립니다. 먼저 챙기는 사람이 끝까지 남습니다.'
      ],
      식상: [
        '표현이 관계를 살리는 해예요. 먼저 말을 걸고 먼저 고마움을 전해 보세요.',
        '함께 웃을 일을 만드는 해예요. 재미가 곧 인연이 됩니다.'
      ],
      비겁: [
        '친구와 동료 사이가 활발한 해예요. 다만 감정 경쟁은 피하는 게 좋습니다.',
        '사람이 모이는 해예요. 다만 마음이 앞설 때 한 번만 더 확인하세요.'
      ]
    },
    건강: {
      재성: [
        '많이 움직이는 해예요. 과식과 야식만 줄여도 컨디션이 달라집니다.',
        '일이 늘어 몸을 챙기기 어려운 해예요. 식사 시간만 지켜도 버팁니다.'
      ],
      관성: [
        '긴장이 몸에 남기 쉬운 해예요. 어깨와 목을 자주 풀어 주세요.',
        '자세가 컨디션을 좌우해요. 앉아 있는 시간을 줄이고 중간에 일어나세요.'
      ],
      인성: [
        '쉬는 시간이 약이 되는 해예요. 잠을 줄이면 그만큼 흐려집니다.',
        '몸을 돌보는 데 쓴 돈이 아깝지 않은 해예요. 검진 한 번이 마음을 놓게 합니다.'
      ],
      식상: [
        '활동량이 늘어나는 해예요. 다칠 수 있는 자리에서는 준비를 갖추세요.',
        '말하고 다니는 일이 많아 기운이 소모돼요. 물을 자주 드세요.'
      ],
      비겁: [
        '체력이 버텨 주지만 무리하면 한 번에 옵니다. 페이스를 나눠 쓰세요.',
        '함께하는 운동이 잘 맞는 해예요. 혼자보다 같이 하면 오래 갑니다.'
      ]
    }
  };

  var REL_NOTE = {
    hap: '2027년의 미(未)가 당신의 지지와 육합(六合)을 이뤄요. 사람과 인연이 자연스럽게 붙는 한 해입니다.',
    sam: '미(未)가 당신의 지지와 삼합(三合)을 이뤄요. 함께하는 일에서 힘이 곱해집니다.',
    same: '2027년과 같은 지지(未)를 가진 해예요. 흐름이 두 배로 오니 페이스 조절이 중요합니다.',
    chung: '미(未)가 당신의 지지와 충(沖)해요. 판이 흔들리는 해라 옮기고 바꾸는 일은 서두르지 마세요.',
    hyung: '미(未)가 당신의 지지와 형(刑)해요. 말과 서류에서 오해가 생기기 쉬우니 확인을 한 번 더 하세요.',
    wonjin: '미(未)가 당신의 지지와 원진(怨嗔)이에요. 가까운 사이일수록 말이 날카로워질 수 있어요.',
    none: '미(未)와 특별한 합도 충도 없는 담백한 조합이에요. 내 페이스대로 가면 되는 해입니다.'
  };

  var REL_LABEL = { hap: '육합', sam: '삼합', same: '같은 지지', chung: '충', hyung: '형', wonjin: '원진', none: '무난' };

  var MONTH_BASE = { hap: 90, sam: 86, same: 76, none: 72, hyung: 63, chung: 58, wonjin: 56 };

  var MONTH_GOOD_NOTE = {
    hap: '사람이 붙는 달이라 만남·제안·면접에 좋습니다.',
    sam: '힘이 보태지는 달이라 함께하는 일이 잘 풀립니다.',
    same: '흐름이 겹치는 달이라 밀기보다 정리하며 가면 좋습니다.',
    none: '무난하게 흐르는 달이라 미뤄 둔 일을 붙이기 좋습니다.',
    hyung: '말이 꼬이기 쉬운 달이라 확인을 한 번 더 하세요.',
    chung: '판이 흔들리는 달이라 큰 결정은 다음으로 미루세요.',
    wonjin: '감정이 흔들리기 쉬워 말을 아끼는 편이 좋습니다.'
  };

  var MONTH_BAD_NOTE = {
    hap: '합이 들어도 일이 몰릴 수 있으니 한 번에 다 하려 하지 마세요.',
    sam: '도움은 있지만 기대가 커지기 쉬운 달이에요. 선을 지키세요.',
    same: '흐름이 겹치는 달이라 같은 일이 반복될 수 있어요.',
    none: '특별한 기운은 없지만 서두르면 흐트러지기 쉬운 달이에요.',
    hyung: '말과 서류에서 오해가 생기기 쉬운 달이에요.',
    chung: '판이 흔들리는 달이라 큰 결정은 다음으로 미루세요.',
    wonjin: '감정이 흔들리기 쉬운 달이라 말을 아끼세요.'
  };

  var MONTH_REL_PREFIX = {
    hap: '육합이 들어와 ', sam: '삼합이 들어와 ', same: '같은 지지가 겹쳐 ',
    none: '', hyung: '형(刑)이 걸려 ', chung: '충(沖)이 들어 ', wonjin: '원진이 걸려 '
  };

  var ELEM_LUCK = {
    목: { color: '청록·연두', hex: '#3f7d4e', nums: '3 · 8', dir: '동쪽' },
    화: { color: '주홍·자주', hex: '#c0392b', nums: '2 · 7', dir: '남쪽' },
    토: { color: '한지 노랑·베이지', hex: '#c9a227', nums: '5 · 10', dir: '가운데(남서쪽)' },
    금: { color: '아이보리·은회색', hex: '#b9b2a1', nums: '4 · 9', dir: '서쪽' },
    수: { color: '먹빛·감청', hex: '#2b3a55', nums: '1 · 6', dir: '북쪽' }
  };

  var ELEM_TIP = {
    목: '나무의 기운은 시작과 성장입니다. 아침 산책이나 초록 식물이 도움이 됩니다.',
    화: '불의 기운은 열정과 표현입니다. 볕을 쬐고 밝은 색을 가까이 두세요.',
    토: '흙의 기운은 중심과 안정입니다. 규칙적인 식사와 정리가 마음을 잡아 줍니다.',
    금: '쇠의 기운은 결단과 정리입니다. 미룬 결정을 하나 처리하면 흐름이 트입니다.',
    수: '물의 기운은 지혜와 유연함입니다. 물을 자주 마시고 잠을 충분히 자세요.'
  };

  var LUCK_META = [
    { key: '재물', name: '재물운', glyph: '財' },
    { key: '직장', name: '직장·사업운', glyph: '官' },
    { key: '애정', name: '애정·대인운', glyph: '緣' },
    { key: '건강', name: '건강운', glyph: '身' }
  ];

  var ADJ = {
    재물: { 재성: 14, 식상: 10, 관성: 3, 인성: -4, 비겁: -9 },
    직장: { 관성: 14, 인성: 9, 재성: 4, 식상: 2, 비겁: -7 },
    애정: { 식상: 8, 재성: 4, 관성: 3, 인성: 2, 비겁: -6 },
    건강: { 인성: 10, 비겁: 7, 식상: 2, 재성: -5, 관성: -8 }
  };

  var REL_ADJ = {
    hap: { 애정: 15, 재물: 4, 직장: 5, 건강: 2 },
    sam: { 애정: 10, 재물: 4, 직장: 5, 건강: 2 },
    same: { 애정: 3, 재물: 1, 직장: 1, 건강: -1 },
    none: { 애정: 0, 재물: 0, 직장: 0, 건강: 0 },
    hyung: { 애정: -6, 재물: -3, 직장: -3, 건강: -2 },
    chung: { 애정: -11, 재물: -4, 직장: -4, 건강: -3 },
    wonjin: { 애정: -12, 재물: -3, 직장: -2, 건강: -2 }
  };

  var MONTH_JI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]; // 1월~12월

  /* =========================================================
     심화 풀이 자료 – 사주 원국·일간·분야별·분기·개운
     ========================================================= */
  var ELEM_ORDER = ['목', '화', '토', '금', '수'];
  var ELEM_CLS = { 목: 'mok', 화: 'hwa', 토: 'to', 금: 'geum', 수: 'su' };
  var ELEM_SOFT = {
    목: '시작하고 뻗어 나가는 기운', 화: '열정과 표현의 기운',
    토: '중심을 잡고 버티는 기운', 금: '마무리하고 끊어 내는 기운', 수: '쉬고 생각하는 기운'
  };

  /* 일간(나)의 기질 – 갑을병정무기경신임계 */
  var DAY_MASTER = [
    { nick: '큰 나무',
      text: '곧게 자라는 큰 나무의 기운입니다. 방향을 한 번 정하면 옆을 보지 않고 밀어붙이는 힘이 있어서, 남들이 망설이는 자리에서도 먼저 시작합니다. 다만 줄기가 곧은 만큼 휘어지는 법을 모르니, 사람을 설득할 때는 결론보다 과정을 먼저 꺼내는 편이 좋습니다.' },
    { nick: '덩굴과 풀',
      text: '바위를 감아 올라가는 덩굴의 기운입니다. 정면으로 부딪히지 않고 길을 찾아내는 재주가 있어 어디에 두어도 굴러떨어지지 않습니다. 눈치가 빠른 대신 남의 눈을 너무 의식하면 내 몫을 놓치니, 한 번은 내가 원하는 것을 말해 두는 연습이 필요합니다.' },
    { nick: '태양',
      text: '가리지 않고 비추는 태양의 기운입니다. 좋다 싶으면 끝까지 밀어 주는 사람이라 주변에 사람이 끊이지 않고, 무리에 나서는 자리가 잘 어울립니다. 화끈한 만큼 식는 것도 빠르니, 시작한 일을 마무리하는 시간을 따로 떼어 두면 신뢰가 쌓입니다.' },
    { nick: '촛불',
      text: '어둠 속에서 한 자리를 밝히는 촛불의 기운입니다. 크게 벌이기보다 곁에 있는 사람을 따뜻하게 하는 쪽에 강하고, 섬세해서 남이 놓치는 부분을 먼저 봅니다. 2027년이 나와 같은 불의 해라 불이 겹치면 타오르기보다 속이 상하기 쉬우니, 감정의 온도를 조절하는 것이 올해의 관건입니다.' },
    { nick: '큰 산',
      text: '움직이지 않고 자리를 지키는 산의 기운입니다. 쉽게 흔들리지 않고 한번 맡으면 끝까지 가는 사람이라, 짧고 급한 일보다 오래 걸리는 일에서 값이 나옵니다. 반대로 고집이 세어 바꿀 때를 놓치기 쉬우니, 바꿀 것과 지킬 것을 미리 정해 두세요.' },
    { nick: '밭',
      text: '무언가를 키워 내는 밭의 기운입니다. 사람을 먹이고 돌보는 데 익숙하고, 실무에서 빈틈이 적습니다. 다만 남의 일까지 다 떠안으면 정작 내 밭이 마르니, 올해는 내 몫을 정해 두는 것이 가장 큰 숙제입니다.' },
    { nick: '도끼',
      text: '베어 내고 다듬는 쇠의 기운입니다. 결론이 빠르고 옳고 그름이 분명해서, 조직에서 결정을 내리는 자리에 잘 어울립니다. 말이 곧게 나가 상처를 남기기 쉬우니, 같은 말이라도 이유를 한 줄 붙여서 하면 사람이 남습니다.' },
    { nick: '보석',
      text: '다듬을수록 빛이 나는 보석의 기운입니다. 감각이 예민하고 완성도를 따지는 편이라 대충 넘어가는 것을 못 견뎌 합니다. 그 예민함이 무기가 되지만 몸과 마음이 먼저 지치기 쉬우니, 잠과 식사만은 규칙으로 잡아 두세요.' },
    { nick: '큰물',
      text: '막힌 곳을 돌아 흐르는 큰물의 기운입니다. 생각이 넓고 사람을 담는 그릇이 커서 판을 키우는 일에 재주가 있습니다. 다만 흐르는 대로 두다 보면 시작만 많아지니, 올해는 하나를 골라 끝을 보는 편이 남습니다.' },
    { nick: '이슬비',
      text: '스며들어 적시는 이슬비의 기운입니다. 겉으로 드러내지 않고도 조용히 일을 만들어 내고, 남의 마음을 읽는 힘이 좋습니다. 속으로 삭이는 일이 많으니, 말로 꺼내는 연습이 올해 컨디션을 좌우합니다.' }
  ];

  /* 2027 정(丁)이 내 일간에 들어오는 십성별 세운 해설 */
  var GOD_DEEP = {
    비겁: '같은 편이 늘어나는 자리라 사람이 모이고 힘이 세지지만, 그만큼 내 자리를 나눠야 하는 일도 생깁니다. 경쟁이 붙는 자리에서 이기려 들기보다 내 몫이 무엇인지 먼저 정해 두면 시비에 휘말리지 않고 실속을 챙깁니다. 동료나 친구와 돈이 오가는 일은 처음에 금액과 기한을 적어 두세요.',
    식상: '내가 밖으로 내보내는 자리라 말과 글, 손으로 만드는 일이 곧 성과가 됩니다. 가만히 있으면 오히려 손해인 해예요. 다만 표현이 앞서면 말이 많아지고 윗사람과 부딪히는 자리가 생기니, 내가 만든 것을 하나씩 세어 두고 결과로 보여 주는 쪽이 안전합니다.',
    재성: '내가 다스리는 재물의 자리로 들어옵니다. 벌어들이는 힘이 살아나고, 쓸 곳과 모을 곳을 가르는 감각이 또렷해집니다. 미(未)의 흙까지 받쳐 주니 들어오는 만큼 나가는 길도 함께 열리는 게 함정이에요. 들어온 돈의 일부를 손대지 않는 통장으로 먼저 옮기고 나서 쓰는 순서를 지키세요.',
    관성: '나를 세우고 눌러 주는 자리로 들어옵니다. 맡은 일이 무거워지고 이름이 붙는 대신 책임과 규칙이 따라붙습니다. 버겁게 느껴지는 순간이 오히려 실력이 붙는 지점이니 도망가지 말고 순서대로 처리하면 다음 자리가 보입니다. 다만 몸이 먼저 지치지 않도록 잠을 줄이는 일만은 피하세요.',
    인성: '나를 채워 주는 자리로 들어옵니다. 배움과 자격, 문서와 도움처럼 나를 받쳐 주는 기운이 붙어서 지금 공부하는 것이 내년의 밑천이 됩니다. 대신 편안함에 기대면 흐름이 느려지니, 배운 것을 한 번은 밖에 꺼내 써 봐야 값이 남습니다. 윗사람이나 가족의 도움은 부담이 아니라 빚 갚을 기회로 여기세요.'
  };

  /* 내 일간의 오행이 정(丁)·미(未)를 만날 때 */
  var ELEM_MEET = {
    목: '나무인 내 사주에 정(丁)의 불이 오면 타서 빛을 내는 자리입니다. 재능을 밖으로 드러내야 값이 나오고, 미(未)의 흙은 내가 다스릴 밭이 되어 노력한 만큼 거두게 합니다. 올해는 조용히 쌓기보다 보이는 곳에 하나씩 올리는 편이 남습니다.',
    화: '불인 내 사주에 불이 또 오면 밝아지지만 속이 타기 쉬운 해입니다. 정(丁)은 작은 불이라 크게 태우기보다 한자리를 오래 밝히는 쪽이 맞고, 미(未)의 흙은 불이 기댈 자리를 만들어 줍니다. 기세를 올리기보다 꾸준함으로 이기는 해로 잡으세요.',
    토: '흙인 내 사주에 불이 와서 흙을 데우고, 미(未)의 흙이 다시 나를 받쳐 줍니다. 기반이 두터워지는 대신 답답하게 느껴질 수 있으니 몸을 움직이고 밖으로 나가는 일이 필요합니다. 마음속에 쌓아 둔 것을 말로 꺼내면 흙이 비옥해집니다.',
    금: '쇠인 내 사주에 불이 오면 불에 달궈 다듬는 자리입니다. 미(未)의 흙은 쇠를 낳아 주는 어머니 기운이라 힘들어도 끝에 값이 남습니다. 단단하게 버티기보다 유연하게 모양을 바꾸는 쪽이 2027년에 유리합니다.',
    수: '물인 내 사주에 미(未)의 흙이 오면 물이 흙에 스며들어 자리를 잡습니다. 정(丁)의 불은 물과 부딪히기보다 수증기처럼 나를 밖으로 퍼뜨리는 역할을 합니다. 흐르던 계획을 하나 골라 땅에 붙이는 해로 쓰세요.'
  };

  /* 2027 미(未)와 내 지지의 관계 – 조금 더 구체적으로 */
  var REL_DEEP = {
    hap: '내 지지와 미(未)가 육합(六合)을 이뤄 사람과 일이 자연스럽게 붙습니다. 누가 시켜서가 아니라 인연이 데려오는 자리라, 새로 만난 사람의 소개를 흘려보내지 마세요.',
    sam: '삼합(三合)으로 힘이 보태져 혼자 할 때보다 같이 할 때 두 배가 됩니다. 다만 여럿이 모이면 몫이 흐려지니 시작할 때 역할을 적어 두세요.',
    same: '내 지지가 미(未)와 같아 흐름이 두 겹으로 옵니다. 좋은 일도 두 번, 번거로운 일도 두 번 오니 한 번에 다 처리하려 하지 마세요.',
    chung: '내 지지가 미(未)와 부딪혀 판이 흔들립니다. 이사나 이직, 계약처럼 자리를 옮기는 일은 서두르지 말고 결정 전에 하루를 두고 다시 보세요.',
    hyung: '미(未)가 형(刑)을 걸어 말과 서류에서 오해가 생기기 쉽습니다. 구두로 한 약속은 문자로 남기고, 계약서는 조항 하나까지 읽어 보세요.',
    wonjin: '미(未)가 원진(怨嗔)을 이뤄 가까운 사이일수록 말이 날카로워집니다. 화가 나면 바로 답하지 말고 하루 뒤에 보내는 습관이 관계를 지킵니다.',
    none: '미(未)와 특별히 얽히지 않는 담백한 조합입니다. 누가 밀어 주지도 막지도 않으니, 내가 정한 페이스가 그대로 결과가 됩니다.'
  };

  /* 오행이 모자랄 때 / 넘칠 때 */
  var NEED_DEEP = {
    목: '목이 적다는 건 시작하고 뻗어 나가는 힘이 모자라다는 뜻입니다. 계획만 세우고 첫걸음을 미루는 버릇이 있다면, 그 자리를 채우는 일이 올해의 숙제입니다.',
    화: '화가 적다는 건 열정과 표현이 쉽게 식는다는 뜻입니다. 마음은 있는데 말이나 행동으로 옮기지 못해 손해 본 일이 있었다면, 그 자리를 채우는 게 올해의 열쇠입니다.',
    토: '토가 적다는 건 중심을 잡고 버티는 힘이 약하다는 뜻입니다. 일이 흔들릴 때 자리를 잡아 주는 규칙 하나가 필요합니다.',
    금: '금이 적다는 건 마무리하고 끊어 내는 힘이 약하다는 뜻입니다. 시작은 잘하는데 끝을 맺지 못한 일이 있었다면, 그 자리를 채우세요.',
    수: '수가 적다는 건 쉬고 생각하는 여유가 부족하다는 뜻입니다. 계획은 많은데 정리가 되지 않는다면, 멈추고 흐름을 보는 시간이 필요합니다.'
  };
  var STRONG_DEEP = {
    목: '목이 강한 편이라 밀고 나가는 힘은 좋지만 휘어지지 못할 수 있습니다.',
    화: '화가 강한 편이라 열정이 앞서 몸이 먼저 지칠 수 있습니다.',
    토: '토가 강한 편이라 안정적이지만 변화에 둔해지기 쉽습니다.',
    금: '금이 강한 편이라 판단이 빠르지만 사람을 베기 쉽습니다.',
    수: '수가 강한 편이라 생각이 깊지만 결정이 늦습니다.'
  };

  /* 분야별 심층 풀이 – 5영역 × 5십성 */
  var AREA_DEEP = {
    총운: {
      비겁: '2027년은 내 이름으로 서는 해입니다. 사람이 모이고 기회도 사람을 통해 오지만, 그 자리마다 내 몫을 확인해야 합니다. 상반기에 맺은 인연이 하반기에 일로 돌아오는 흐름이라 3월까지 만난 사람은 연락처라도 남겨 두세요. 비교하며 조급해지는 순간이 올해 가장 큰 함정입니다.',
      식상: '올해는 말하고 만들고 움직이는 만큼 커지는 해입니다. 머릿속에만 있던 것을 하나 꺼내 밖에 내놓으면 그것이 다음 일의 씨앗이 됩니다. 다만 벌인 일이 여러 개가 되면 어느 것도 끝나지 않으니 6월과 9월에 중간 점검을 하세요. 잘된 것 하나를 크게 키우는 편이 낫습니다.',
      재성: '2027년은 노력이 숫자로 바뀌는 해입니다. 벌고 쓰는 감각이 또렷해져서 같은 일을 해도 남는 금액이 달라집니다. 다만 돈이 보이면 손이 먼저 나가기 쉬우니 큰 지출은 하루를 두고 결정하세요. 연말에 통장을 열어 보면 올해의 답이 나옵니다.',
      관성: '올해는 맡은 자리가 분명해지는 해입니다. 책임이 늘어나는 대신 이름이 붙고, 그 이름이 다음 기회를 데려옵니다. 버거운 순간이 오면 성장의 지점이라고 생각하고 순서대로 처리하세요. 상반기에 기준을 세워 두면 하반기가 훨씬 편해집니다.',
      인성: '2027년은 채우고 정리하는 해입니다. 배움과 문서, 도움받는 일이 늘어나지만 겉으로 드러나는 성과는 더딥니다. 조급해하지 말고 올해 심은 것을 내년에 거둔다고 생각하세요. 가을에 자격이나 공부를 시작하면 값이 오래 남습니다.'
    },
    재물: {
      재성: '들어오는 돈의 길이 짧아지고 나가는 돈도 함께 늘어나는 해입니다. 벌이가 좋아질 때일수록 고정지출부터 손보세요. 10만 원이 넘는 지출은 하루 뒤에 다시 보고, 저축은 통장을 하나 더 만들어 자동이체로 먼저 빼 두면 남는 금액이 눈에 보입니다. 4월과 10월에 큰 지출이 몰리니 그 전에 예비비를 잡아 두세요.',
      관성: '벌이가 안정되는 쪽으로 움직입니다. 급한 투자보다 자리 잡은 수입을 키우는 편이 맞고, 성과를 기록으로 남겨 두면 그것이 곧 평가와 수입이 됩니다. 부수입은 회사 규정을 먼저 확인하고 시작하세요. 상반기에 쓴 돈은 하반기에 돌아오니 영수증을 모아 두면 도움이 됩니다.',
      인성: '큰돈보다 새는 돈을 막는 해입니다. 구독료와 통신비, 보험료처럼 매달 빠져나가는 항목을 한 번에 정리하면 남는 금액이 달라집니다. 배움에 쓴 돈은 아깝지 않지만 갚아야 할 돈은 올해 안에 정리하세요. 3월과 9월이 정리하기 좋은 때입니다.',
      식상: '아이디어가 돈이 되는 해입니다. 부업이나 제안, 콘텐츠처럼 손을 움직이는 일에 기회가 있고 만든 것을 내놓는 쪽이 잘 풀립니다. 다만 시작한 일에 돈을 너무 많이 붙이지 말고 작게 시험해 반응을 본 뒤 키우세요. 7월과 11월에 판매나 계약 이야기가 나옵니다.',
      비겁: '지출이 앞서기 쉬운 해입니다. 모임과 경조사, 동업 제안처럼 사람을 통해 나가는 돈이 늘어나니 미리 한도를 정해 두세요. 빌려주는 돈은 돌아오지 않는다고 생각하고 줄 수 있는 만큼만 주세요. 큰 베팅은 다음으로 미루고 현금을 지키는 편이 낫습니다.'
    },
    직업: {
      관성: '맡은 일이 커지고 이름이 붙는 해입니다. 승진이나 평가가 걸린 자리에서 책임을 피하지 않으면 다음 자리가 보입니다. 문서와 보고, 기한을 꼼꼼히 챙기는 사람이 이기는 해라 일이 끝나면 기록으로 남기세요. 이직을 생각한다면 5월과 9월에 면접이 잘 풀립니다.',
      인성: '자격과 교육, 이직 준비에 힘이 실립니다. 공부한 만큼 바로 써먹을 자리가 생기니 배운 것을 업무에 붙여 사례를 하나 만드세요. 윗사람의 지원이 따라오는 해라 도움을 청하는 쪽이 더 빨리 갑니다. 학업이라면 2월과 8월에 결실이 나옵니다.',
      재성: '성과가 숫자로 인정받는 해입니다. 목표를 금액과 기한으로 세워 두면 일이 저절로 정리되고, 돈이 되는 일부터 처리하면 나머지도 따라옵니다. 사업이라면 단가와 원가를 다시 계산해 볼 때이고 3월과 9월에 계약 이야기가 오갑니다. 사람을 쓸 때는 처음에 몫을 적어 두세요.',
      식상: '내 방식이 통하는 해입니다. 새 업무나 새 프로젝트를 직접 제안해 보세요. 말과 글, 기획에서 성과가 나니 발표와 제안서를 맡으면 좋습니다. 다만 윗사람과 말이 부딪히지 않도록 결론부터 말하고 근거를 붙이는 순서를 지키세요. 아이디어는 한 번에 하나만 올리세요.',
      비겁: '팀 안에서 경쟁이 붙는 해입니다. 비교하며 기죽기보다 내 강점 하나를 숫자로 만들면 이깁니다. 혼자보다 같이 할 때 커지지만 역할과 몫은 처음에 분명히 적어 두세요. 동업 제안은 2월과 8월에 특히 신중하게 판단하세요.'
    },
    연애: {
      식상: '표현이 관계를 살리는 해입니다. 먼저 말을 걸고 먼저 고마움을 전하면 사이가 눈에 띄게 가까워집니다. 함께 웃을 일을 만들어 보세요. 재미가 곧 인연이 되는 해라 소개팅보다 취미 모임처럼 같이 하는 자리에서 인연이 붙습니다.',
      재성: '마음이 현실로 옮겨가는 해입니다. 어렴풋하던 사이가 만남과 약속으로 이어지고, 앞으로의 계획을 꺼내도 관계가 상하지 않습니다. 다만 일이 바빠 만남을 미루면 흐름이 끊기니 주 1회는 시간을 정해 두세요. 가족과 돈 이야기는 금액보다 계획으로 꺼내세요.',
      관성: '책임 있는 관계로 넘어가기 좋은 해입니다. 다만 상대의 기준을 먼저 물어보고 약속을 미루지 마세요. 한 사람에게 마음을 정리하는 해라 애매하게 남겨 둔 관계는 정리하는 편이 낫습니다. 가족 사이에서는 내가 정한 규칙을 설명해 두면 오해가 줄어듭니다.',
      인성: '가족과 오랜 인연이 편안해지는 해입니다. 새 인연을 찾기보다 이미 있는 사이를 깊게 하는 쪽이 남습니다. 돌봄이 관계를 살리니 먼저 챙기는 사람이 끝까지 남습니다. 다만 부모나 형제의 걱정까지 다 떠안으면 지치니 도울 수 있는 범위를 정해 두세요.',
      비겁: '친구와 동료 사이가 활발한 해입니다. 사람이 모이고 소개도 들어오지만 감정 경쟁이 붙으면 관계가 상합니다. 마음이 앞설 때 한 번만 더 확인하고 셋이 모이는 자리에서는 말을 아끼세요. 5월과 11월에 인연이 붙을 자리가 생깁니다.'
    },
    건강: {
      인성: '쉬는 시간이 약이 되는 해입니다. 잠을 줄이면 그만큼 컨디션이 흐려지니 7시간을 지키는 것만으로 절반은 해결됩니다. 몸을 돌보는 데 쓴 돈이 아깝지 않은 해라 검진 한 번이 마음을 놓게 합니다. 목과 어깨가 굳기 쉬우니 1시간마다 일어나 스트레칭하세요.',
      비겁: '체력이 버텨 주지만 무리하면 한 번에 옵니다. 함께하는 운동이 잘 맞는 해라 혼자보다 같이 하면 오래 갑니다. 다만 사람을 만나며 먹고 마시는 자리가 늘면 몸이 먼저 신호를 보냅니다. 음주 다음 날은 반드시 쉬어 주세요. 이기는 것보다 남는 싸움을 고르세요.',
      식상: '활동량이 늘어나는 해입니다. 다칠 수 있는 자리에서는 준비를 갖추고, 말하고 다니는 일이 많아 기운이 소모됩니다. 물을 자주 마시고 목을 아끼세요. 무리한 운동보다 걷기처럼 오래 할 수 있는 것을 고르면 연말까지 이어집니다.',
      재성: '많이 움직이는 해라 과식과 야식만 줄여도 컨디션이 달라집니다. 일이 늘어 식사 시간이 흐트러지기 쉬우니 시간만이라도 지켜 주세요. 소화가 안 되는 날이 잦아지면 참지 말고 병원에 가 보세요. 4월과 10월에 몸이 먼저 신호를 보냅니다.',
      관성: '긴장이 몸에 남기 쉬운 해입니다. 어깨와 목을 자주 풀고 앉아 있는 시간을 줄이세요. 자세가 컨디션을 좌우하니 의자와 책상 높이를 한 번 점검해 보세요. 잠들기 전 스마트폰을 30분만 멀리해도 다음 날이 달라집니다.'
    }
  };

  /* 지지 관계가 분야에 남기는 한 줄 */
  var REL_AREA = {
    hap: {
      총운: '사람을 통해 들어오는 기회가 많으니 새로 만난 사람의 소개를 흘려보내지 마세요.',
      재물: '합이 들어와 돈이 사람을 따라옵니다. 함께하는 일에서 수입이 생깁니다.',
      직업: '협업과 소개로 일이 붙는 해라 혼자 결정하기보다 두 사람과 상의하세요.',
      연애: '인연이 자연스럽게 붙는 해라 소개받은 자리는 한 번은 나가 보세요.',
      건강: '기운이 잘 도는 해라 몸을 움직이는 계획이 잘 이어집니다.'
    },
    sam: {
      총운: '삼합의 힘이 보태져 내 힘만으로는 안 되던 일이 풀립니다.',
      재물: '여럿이 모인 자리에서 돈 이야기가 나오니 몫을 분명히 하세요.',
      직업: '동료와 힘을 합치면 성과가 두 배가 되지만 공은 나눠야 오래갑니다.',
      연애: '지인을 통해 이어지는 인연이 좋은 결실을 냅니다.',
      건강: '같이 하는 운동이 잘 맞으니 함께할 사람을 정해 두세요.'
    },
    same: {
      총운: '같은 지지가 겹쳐 좋은 일도 두 번 오지만 같은 걱정도 두 번 옵니다.',
      재물: '같은 지출이 반복되기 쉬우니 정기결제를 한 번 점검하세요.',
      직업: '같은 일이 반복되는 해라 자동화할 수 있는 것은 미리 정리하세요.',
      연애: '같은 다툼이 반복된다면 말투가 아니라 순서를 바꿔 보세요.',
      건강: '같은 증상이 반복되면 참지 말고 원인을 찾아보세요.'
    },
    none: {
      총운: '누가 밀어 주지도 막지도 않는 해라 내가 정한 페이스가 결과가 됩니다.',
      재물: '특별히 새는 돈도 없는 해니 정한 만큼만 모으면 됩니다.',
      직업: '무난하게 흐르는 해라 미뤄 둔 일을 붙이기 좋습니다.',
      연애: '관계에 큰 변화는 없으니 지금 있는 사이를 편하게 챙기세요.',
      건강: '큰 탈은 없지만 서두르면 흐트러지니 규칙적인 생활이 답입니다.'
    },
    hyung: {
      총운: '말과 서류에서 오해가 생기기 쉬우니 약속은 문자로 남기세요.',
      재물: '서류에 서명하기 전에 금액과 기한을 두 번 확인하세요.',
      직업: '보고와 문서에서 실수가 나기 쉬운 해라 보내기 전에 한 번 더 읽으세요.',
      연애: '말이 날카로워지기 쉬우니 화가 나면 하루 뒤에 답하세요.',
      건강: '목과 어깨처럼 긴장이 쌓이는 부위를 자주 풀어 주세요.'
    },
    chung: {
      총운: '판이 흔들리는 해라 옮기고 바꾸는 일은 서두르지 마세요.',
      재물: '큰 지출과 계약은 하루를 두고 다시 판단하세요.',
      직업: '이직이나 이동은 서두르면 손해가 큽니다. 조건을 서면으로 받아 두세요.',
      연애: '관계가 흔들린다면 결정을 미루고 대화를 먼저 하세요.',
      건강: '갑작스러운 부상에 주의하고 무리한 운동 전에는 준비 운동을 하세요.'
    },
    wonjin: {
      총운: '가까운 사이일수록 말이 날카로워지니 감정이 올라오면 잠깐 멈추세요.',
      재물: '아는 사람과의 돈 거래는 기록으로 남기세요.',
      직업: '가까운 동료와 서운한 일이 생기면 그 자리에서 짧게 말하세요.',
      연애: '서운함을 쌓아 두면 한 번에 터집니다. 작을 때 꺼내세요.',
      건강: '감정 기복이 몸에 옮겨 오니 잠을 충분히 자세요.'
    }
  };

  /* 분기별 기본 문장 */
  var Q_LABEL = ['1~3월', '4~6월', '7~9월', '10~12월'];
  var Q_LEAD = {
    high: '기운이 맑게 도는 구간입니다',
    mid: '무난하게 흐르는 구간입니다',
    low: '힘이 빠지는 구간이라 무리하지 않는 게 좋습니다'
  };
  var Q_ACTION = [
    '새해 계획을 세우되 크게 벌이지 말고 지난해 미뤄 둔 것부터 정리하세요. 1~2월에 잡은 습관이 연말까지 갑니다.',
    '사람을 만나고 제안을 주고받기 좋은 때입니다. 계약이나 면접처럼 시기를 고를 수 있는 일은 이 구간에 몰아 두면 유리합니다.',
    '벌인 일이 많아지면 중간 점검이 필요합니다. 7월에 절반을 정리하고 8~9월은 몸을 아끼는 쪽으로 쓰세요.',
    '거두고 정리하는 구간입니다. 새로 시작하기보다 마무리하고 내년에 쓸 돈과 시간을 미리 떼어 두세요.'
  ];
  var Q_END = {
    high: '결정을 미루지 말고 이때 밀어붙이면 됩니다.',
    mid: '큰 승부보다 해야 할 일을 순서대로 하면 됩니다.',
    low: '큰 결정은 다음 구간으로 미루고 몸과 서류를 챙기세요.'
  };

  /* 개운 습관 3가지 – 부족한 기운을 채우는 쪽 */
  var HABITS = {
    목: [
      '아침에 10분이라도 밖을 걸으세요. 나무의 기운은 햇빛과 바람에서 옵니다.',
      '초록 화분 하나를 두고 물을 주는 일을 루틴으로 만드세요.',
      '새로운 것을 배울 때는 책보다 사람에게 먼저 물어보세요. 대화가 목의 기운을 키웁니다.'
    ],
    화: [
      '해가 있는 시간에 15분은 밖에 나가 볕을 쬐세요.',
      '중요한 약속은 오전에 잡으세요. 불의 기운은 아침에 가장 밝습니다.',
      '하루 한 번 고마운 일을 소리 내어 말해 보세요. 표현이 관계와 기회를 엽니다.'
    ],
    토: [
      '세 끼를 같은 시간에 드세요. 시간을 정하는 것만으로 중심이 잡힙니다.',
      '책상이나 주방 한 곳을 매일 5분 정리하세요. 흙의 기운은 자리를 잡는 데서 옵니다.',
      '큰 결정 전에는 종이에 적어 보세요. 적는 행위가 마음을 가라앉힙니다.'
    ],
    금: [
      '미뤄 둔 결정 하나를 오늘 처리하세요. 쇠의 기운은 결단에서 옵니다.',
      '버릴 것을 정해 버리세요. 옷장 한 칸만 비워도 흐름이 트입니다.',
      '돈을 쓸 때는 이유를 한 줄 적어 보세요. 새는 돈이 눈에 보입니다.'
    ],
    수: [
      '물을 자주 마시고 잠은 7시간을 지키세요.',
      '생각이 많아질 때는 10분간 조용히 앉아 호흡을 세어 보세요.',
      '큰 결정은 하루 묵혔다가 다시 보세요. 물의 기운은 시간을 두면 답이 보입니다.'
    ]
  };

  /* 피해야 할 점 */
  var GOD_CAUTION = {
    비겁: '사람과의 비교, 그리고 보증이나 동업처럼 내 이름이 걸리는 약속은 피하세요.',
    식상: '말이 앞서는 것, 그리고 확인 없이 올리는 게시물은 피하세요.',
    재성: '큰돈이 보인다고 바로 뛰어드는 투자와 감정적인 지출을 피하세요.',
    관성: '책임을 혼자 떠안고 잠을 줄이는 것, 그리고 규칙을 넘는 편법을 피하세요.',
    인성: '생각만 하고 미루는 것, 그리고 남의 걱정을 다 떠안는 것을 피하세요.'
  };
  var STRONG_CAUTION = {
    목: '내 방식만 옳다고 밀어붙이지 마세요.',
    화: '말하기 전에 한 번 숨을 고르세요.',
    토: '같은 자리에 오래 머무르지 말고 몸을 움직이세요.',
    금: '사실이라도 표현을 부드럽게 다듬으세요.',
    수: '결정을 미루는 습관을 조심하세요.'
  };

  var DEEP_META = [
    { key: '총운', name: '총운', glyph: '總', score: '총운' },
    { key: '재물', name: '재물운', glyph: '財', score: '재물' },
    { key: '직업', name: '직업·사업·학업운', glyph: '職', score: '직장' },
    { key: '연애', name: '연애·가정·대인운', glyph: '緣', score: '애정' },
    { key: '건강', name: '건강운', glyph: '身', score: '건강' }
  ];

  /* 십성을 쉬운 말로 */
  var GOD_PLAIN = {
    비겁: '경쟁·동료·자립',
    식상: '표현·아이디어·활동',
    재성: '돈·현실·성과',
    관성: '일·책임·자리',
    인성: '배움·도움·휴식'
  };

  /* ---------- 유틸 ---------- */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function josa(word, withJong, noJong) {
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return noJong;
    return (c - 0xAC00) % 28 !== 0 ? withJong : noJong;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- 분석 ---------- */
  function analyze(input) {
    var y = input.y, m = input.m, d = input.d;
    var solar, lunar;

    if (input.isLunar) {
      var s = K.toSolar(y, m, d, !!input.leap);
      solar = { y: s.year, m: s.month, d: s.day };
      lunar = { y: y, m: m, d: d, leap: !!input.leap };
    } else {
      solar = { y: y, m: m, d: d };
      var l = K.toLunar(y, m, d);
      lunar = { y: l.year, m: l.month, d: l.day, leap: !!l.isLeapMonth };
    }

    // 시드는 양력 날짜 기준 – 양력·음력 어느 쪽으로 넣어도 같은 결과가 나온다
    var seed = hash([solar.y, solar.m, solar.d, input.gender, input.hour].join('|'));
    function rnd(salt, mod) { return hash(seed + '|' + salt) % mod; }

    // 년주: 음력 연도 기준 세차
    var lunarInfo = K.toLunar(solar.y, solar.m, solar.d);
    var secha = lunarInfo.sechaHanja || ''; // 예: '丁未'
    var yearGan = GAN_H.indexOf(secha.charAt(0));
    var yearJi = JI_H.indexOf(secha.charAt(1));
    if (yearGan < 0 || yearJi < 0) throw new Error('year pillar');

    // 일주
    var iljin = lunarInfo.iljinHanja || '';
    var dayGan = GAN_H.indexOf(iljin.charAt(0));
    var dayJi = JI_H.indexOf(iljin.charAt(1));
    if (dayGan < 0 || dayJi < 0) throw new Error('day pillar');

    var monthJi = birthMonthJi(solar.m, solar.d);
    var hourJi = input.hour >= 0 ? input.hour : -1;

    // 월주 천간: 인월(寅月)의 천간은 년간으로 정해지고, 거기서 절기 순서대로 간다
    var monthFirstGan = ((yearGan % 5) * 2 + 2) % 10;
    var monthGan = (monthFirstGan + (((monthJi - 2) + 12) % 12)) % 10;
    // 시주 천간: 자시의 천간은 일간으로 정해진다
    var hourGan = hourJi >= 0 ? ((dayGan % 5) * 2 + hourJi) % 10 : -1;

    // 십성 · 지지 관계
    var god = tenGod(dayGan, YEARGAN_2027);
    var rel = relBetween(dayJi, YEARJI_2027);

    // 오행 분포: 여덟 글자를 하나씩 세고, 월지는 계절이라 한 번 더 센다
    var counts = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    counts[GAN_E[yearGan]] += 1;
    counts[JI_E[yearJi]] += 1;
    counts[GAN_E[monthGan]] += 1;
    counts[JI_E[monthJi]] += 2;
    counts[GAN_E[dayGan]] += 1;
    counts[JI_E[dayJi]] += 1;
    if (hourJi >= 0) {
      counts[GAN_E[hourGan]] += 1;
      counts[JI_E[hourJi]] += 1;
    }
    var elemTotal = 0;
    for (var ei = 0; ei < ELEM_ORDER.length; ei++) elemTotal += counts[ELEM_ORDER[ei]];

    var order = ['목', '화', '토', '금', '수'];
    var minElem = order[0], maxElem = order[0];
    for (var i = 1; i < order.length; i++) {
      var e = order[i];
      if (counts[e] < counts[minElem]) minElem = e;
      if (counts[e] > counts[maxElem]) maxElem = e;
    }
    // 가장 적은 기운이 여럿이면 해시로 하나 선택
    var tied = order.filter(function (e) { return counts[e] === counts[minElem]; });
    var needElem = tied.length > 1 ? tied[rnd('need', tied.length)] : minElem;

    // 점수
    var base = 64 + rnd('base', 12);
    var scores = {};
    var totalSum = 0;
    LUCK_META.forEach(function (meta) {
      var adj = ADJ[meta.key][god.key] + REL_ADJ[rel][meta.key] + (rnd(meta.key + 'score', 9) - 4);
      var sc = clamp(Math.round(base + adj), 56, 97);
      scores[meta.key] = sc;
      totalSum += sc;
    });
    var total = clamp(Math.round(totalSum / LUCK_META.length), 56, 97);

    // 월별
    var months = [];
    for (var mo = 1; mo <= 12; mo++) {
      var b = MONTH_JI[mo - 1];
      var mrel = relBetween(dayJi, b);
      var msc = clamp(MONTH_BASE[mrel] + (rnd('m' + mo, 7) - 3), 48, 96);
      months.push({ month: mo, ji: b, rel: mrel, score: msc });
    }
    var sorted = months.slice().sort(function (a, b2) {
      if (b2.score !== a.score) return b2.score - a.score;
      return a.month - b.month;
    });
    var goodMonths = sorted.slice(0, 2).sort(function (a, b2) { return a.month - b2.month; });
    var badMonths = sorted.slice(-2).sort(function (a, b2) { return a.month - b2.month; });

    var P = null; // (사용하지 않음)

    // 분기 흐름: 1~3월, 4~6월, 7~9월, 10~12월
    var quarters = [];
    for (var qi = 0; qi < 4; qi++) {
      var group = months.filter(function (mo) { return Math.floor((mo.month - 1) / 3) === qi; });
      var qsum = 0, qbest = group[0], qworst = group[0];
      group.forEach(function (mo) {
        qsum += mo.score;
        if (mo.score > qbest.score) qbest = mo;
        if (mo.score < qworst.score) qworst = mo;
      });
      quarters.push({ label: Q_LABEL[qi], avg: Math.round(qsum / group.length), best: qbest, worst: qworst });
    }

    var luckTexts = {};
    LUCK_META.forEach(function (meta) {
      var arr = LUCK_TEXT[meta.key][god.key];
      luckTexts[meta.key] = arr[rnd(meta.key + 'txt', arr.length)];
    });

    return {
      input: input,
      solar: solar,
      lunar: lunar,
      yearGan: yearGan,
      yearJi: yearJi,
      dayGan: dayGan,
      dayJi: dayJi,
      monthGan: monthGan,
      monthJi: monthJi,
      hourJi: hourJi,
      hourGan: hourGan,
      god: god,
      rel: rel,
      counts: counts,
      elemTotal: elemTotal,
      quarters: quarters,
      needElem: needElem,
      strongElem: maxElem,
      scores: scores,
      total: total,
      months: months,
      goodMonths: goodMonths,
      badMonths: badMonths,
      keyword: KEYWORDS[god.key][rnd('kw', KEYWORDS[god.key].length)],
      oneline: ONELINE[god.key][rnd('ol', ONELINE[god.key].length)],
      luckTexts: luckTexts,
      seed: seed,
      rnd: rnd
    };
  }

  /* ---------- 화면 ---------- */
  var $ = function (id) { return document.getElementById(id); };

  var form = $('fortuneForm');
  var yearSel = $('birthYear');
  var monthSel = $('birthMonth');
  var daySel = $('birthDay');
  var hourSel = $('birthHour');
  var leapWrap = $('leapWrap');
  var leapInput = $('leap');
  var errBox = $('fError');
  var resultBox = $('result');
  var toast = $('fToast');

  var state = { cal: 's', gender: '' };
  var current = null;

  function opt(v, label) {
    var o = document.createElement('option');
    o.value = String(v);
    o.textContent = label;
    return o;
  }

  function buildSelects() {
    var i;
    yearSel.appendChild(opt('', '년도'));
    for (i = 2026; i >= 1930; i--) yearSel.appendChild(opt(i, i + '년'));

    monthSel.appendChild(opt('', '월'));
    for (i = 1; i <= 12; i++) monthSel.appendChild(opt(i, i + '월'));

    refreshDays();
  }

  function refreshDays() {
    var keep = daySel.value;
    var y = parseInt(yearSel.value, 10);
    var m = parseInt(monthSel.value, 10);
    var max = 31;
    if (state.cal === 'l') {
      max = 30;
    } else if (y && m) {
      max = new Date(y, m, 0).getDate();
    }
    daySel.innerHTML = '';
    daySel.appendChild(opt('', '일'));
    for (var i = 1; i <= max; i++) daySel.appendChild(opt(i, i + '일'));
    if (keep && parseInt(keep, 10) <= max) daySel.value = keep;
  }

  function setCal(cal) {
    state.cal = cal;
    var btns = document.querySelectorAll('[data-cal]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-cal') === cal ? 'true' : 'false');
    }
    leapWrap.classList.toggle('is-on', cal === 'l');
    if (cal !== 'l') leapInput.checked = false;
    $('calHint').textContent = cal === 'l'
      ? '음력 생일은 그 해 음력 날짜로 넣어 주세요. 띠는 설날(음력 1월 1일)을 기준으로 정해집니다.'
      : '태어난 날짜를 양력으로 넣어 주세요. 음력 생일이면 위에서 음력을 고르면 됩니다.';
    refreshDays();
  }

  function setGender(g) {
    state.gender = g;
    var btns = document.querySelectorAll('[data-gender]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-gender') === g ? 'true' : 'false');
    }
  }

  function showError(msg) {
    if (!msg) { errBox.textContent = ''; errBox.classList.remove('is-on'); return; }
    errBox.textContent = msg;
    errBox.classList.add('is-on');
  }

  function stars(n) {
    var s = '';
    for (var i = 0; i < 5; i++) s += i < n ? '★' : '☆';
    return s;
  }
  function starCount(sc) {
    if (sc >= 88) return 5;
    if (sc >= 76) return 4;
    if (sc >= 64) return 3;
    return 2;
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function meterNote(mo, good) {
    var prefix = MONTH_REL_PREFIX[mo.rel] || '';
    return mo.month + '월은 ' + prefix + (good ? MONTH_GOOD_NOTE[mo.rel] : MONTH_BAD_NOTE[mo.rel]);
  }

  /* ---------- 심화 결과 렌더 ---------- */
  function pillarHtml(p) {
    var has = p.g >= 0 && p.j >= 0;
    var h = '<div class="f-pillar' + (p.self ? ' is-self' : '') + (has ? '' : ' is-unknown') + '">';
    h += '<p class="f-pillar-label">' + p.label + '</p>';
    if (has) {
      h += '<p class="f-char e-' + ELEM_CLS[GAN_E[p.g]] + '"><b>' + GAN_H[p.g] + '</b><i>' + GAN[p.g] + '</i></p>';
      h += '<p class="f-char e-' + ELEM_CLS[JI_E[p.j]] + '"><b>' + JI_H[p.j] + '</b><i>' + JI[p.j] + '</i></p>';
      h += '<p class="f-pillar-el">' + GAN_E[p.g] + ' · ' + JI_E[p.j] + '</p>';
    } else {
      h += '<p class="f-char is-unknown"><b>?</b><i>모름</i></p>';
      h += '<p class="f-char is-unknown"><b>?</b><i>모름</i></p>';
      h += '<p class="f-pillar-el">시간 미입력</p>';
    }
    if (p.self) h += '<span class="f-pillar-self">나</span>';
    h += '</div>';
    return h;
  }

  function renderDeep(r) {
    /* --- 사주 원국 --- */
    var pillars = [
      { label: '년주', g: r.yearGan, j: r.yearJi },
      { label: '월주', g: r.monthGan, j: r.monthJi },
      { label: '일주', g: r.dayGan, j: r.dayJi, self: true },
      { label: '시주', g: r.hourGan, j: r.hourJi }
    ];
    $('fPillars').innerHTML = pillars.map(pillarHtml).join('');
    $('fSajuNote').textContent = '년주는 설날(음력 1월 1일) 기준, 월주는 절기(입춘·경칩 등) 기준입니다.'
      + (r.hourJi >= 0 ? ' 시주까지 여덟 글자를 반영했습니다.' : ' 시간을 넣지 않아 시주는 빼고 계산했습니다.');

    /* --- 오행 분포 --- */
    var bars = '';
    ELEM_ORDER.forEach(function (e) {
      var n = r.counts[e];
      var pct = Math.round((n / r.elemTotal) * 100);
      bars += '<div class="f-elem">'
        + '<span class="f-elem-k"><b>' + ELEM_H[e] + '</b>' + e + '</span>'
        + '<span class="f-elem-track"><i class="e-' + ELEM_CLS[e] + '" style="width:' + (n === 0 ? 0 : Math.max(6, pct)) + '%"></i></span>'
        + '<span class="f-elem-n">' + n + ' · ' + pct + '%</span></div>';
    });
    $('fElemBars').innerHTML = bars;

    if (r.needElem === r.strongElem) {
      $('fElemNote').innerHTML = '다섯 기운이 고르게 섞여 있어 한쪽으로 치우친 곳이 없습니다. '
        + '고루 갖춘 사주라 어느 하나를 억지로 채우기보다, 지금 잘하는 것을 키우는 쪽이 낫습니다. '
        + '올해는 ' + ELEM_H[r.strongElem] + '(' + r.strongElem + ')의 성질을 장점으로 써 보세요.';
    } else {
      $('fElemNote').innerHTML = '<b>' + r.strongElem + '(' + ELEM_H[r.strongElem] + ')</b>'
        + josa(r.strongElem, '이', '가') + ' ' + r.counts[r.strongElem] + '개로 가장 많고, <b>'
        + r.needElem + '(' + ELEM_H[r.needElem] + ')</b>' + josa(r.needElem, '은', '는') + ' '
        + r.counts[r.needElem] + '개로 가장 적습니다. ' + STRONG_DEEP[r.strongElem] + ' ' + NEED_DEEP[r.needElem];
    }

    /* --- 일간과 세운 --- */
    var dm = DAY_MASTER[r.dayGan];
    $('fDaySub').textContent = '내 일간은 ' + GAN[r.dayGan] + '(' + GAN_H[r.dayGan] + ')·' + GAN_E[r.dayGan]
      + ', ' + dm.nick + '입니다. 태어난 날의 천간이 나 자신을 나타냅니다.';
    $('fDayTrait').textContent = dm.text;
    $('fDayChips').innerHTML = [
      '<span class="f-chip is-key">' + r.god.label + ' = ' + GOD_PLAIN[r.god.key] + '</span>',
      '<span class="f-chip">2027 정(丁) · ' + GAN_E[YEARGAN_2027] + '</span>',
      '<span class="f-chip">2027 미(未) · ' + JI_E[YEARJI_2027] + '</span>',
      '<span class="f-chip">내 지지 ' + JI[r.dayJi] + ' · ' + REL_LABEL[r.rel] + '</span>'
    ].join('');
    $('fDayGod').innerHTML = '<strong>2027년 정(丁)은 내 일간 ' + GAN[r.dayGan] + '(' + GAN_H[r.dayGan] + ')' + '에게 '
      + r.god.label + '으로 들어옵니다.</strong> ' + GOD_DEEP[r.god.key] + ' ' + ELEM_MEET[GAN_E[r.dayGan]];
    $('fDayRel').textContent = REL_DEEP[r.rel];

    /* --- 분야별 심층 --- */
    var dwrap = $('fDeep');
    dwrap.innerHTML = '';
    DEEP_META.forEach(function (m) {
      var sc = m.score === '총운' ? r.total : r.scores[m.score];
      var art = el('article', 'f-deep-block');
      art.innerHTML =
        '<div class="f-deep-head">' +
          '<span class="f-glyph" aria-hidden="true">' + m.glyph + '</span>' +
          '<h3>' + m.name + '</h3>' +
          '<span class="f-deep-score">' + sc + '점</span>' +
        '</div>' +
        (m.key === '총운' ? '<p class="f-deep-key">2027년 키워드 · ' + r.keyword + '</p>' : '') +
        '<p>' + AREA_DEEP[m.key][r.god.key] + '</p>' +
        '<p class="f-deep-rel">' + REL_AREA[r.rel][m.key] + '</p>';
      dwrap.appendChild(art);
    });

    /* --- 분기별 흐름 --- */
    var qwrap = $('fQuarters');
    qwrap.innerHTML = '';
    r.quarters.forEach(function (q, qi) {
      var bucket = q.avg >= 80 ? 'high' : (q.avg >= 70 ? 'mid' : 'low');
      var box = el('div', 'f-q' + (bucket === 'low' ? ' is-caution' : ''));
      box.innerHTML =
        '<div class="f-q-head"><b>' + q.label + '</b><span class="f-q-score">' + q.avg + '점</span></div>' +
        '<div class="f-q-bar"><i style="width:' + clamp(Math.round((q.avg - 46) / 50 * 100), 8, 100) + '%"></i></div>' +
        '<p class="f-q-lead">' + q.label + '은 ' + Q_LEAD[bucket] + '.</p>' +
        '<p>' + Q_ACTION[qi] + '</p>' +
        '<p class="f-q-tail">' + q.best.month + '월이 가장 맑고 ' + q.worst.month
          + '월은 확인할 일이 늘어납니다. ' + Q_END[bucket] + '</p>';
      qwrap.appendChild(box);
    });

    /* --- 개운 습관 · 피할 것 --- */
    $('fHabitsNote').textContent = '부족한 ' + ELEM_H[r.needElem] + '(' + r.needElem + ') 기운을 생활에서 채우는 방법입니다.';
    $('fHabits').innerHTML = HABITS[r.needElem].map(function (t) { return '<li>' + t + '</li>'; }).join('');
    $('fAvoid').textContent = GOD_CAUTION[r.god.key]
      + (r.needElem === r.strongElem ? '' : ' ' + ELEM_H[r.strongElem] + ' 기운이 강한 편이라 ' + STRONG_CAUTION[r.strongElem]);
  }

  function render(r) {
    current = r;

    /* --- 총운 --- */
    $('fKeyword').textContent = r.keyword;
    $('fOneline').textContent = r.oneline;

    var badges = $('fBadges');
    badges.innerHTML = '';
    var list = [
      '<b>' + ANIMAL[r.yearJi] + '띠</b> · ' + GAN_H[r.yearGan] + JI_H[r.yearJi] + '년',
      '<b>' + GAN[r.dayGan] + '(' + GAN_H[r.dayGan] + ')</b> ' + (r.dayGan % 2 === 0 ? '양' : '음') + GAN_E[r.dayGan],
      '<b>' + r.god.label + '</b>',
      state.gender === 'm' ? '남성' : (state.gender === 'f' ? '여성' : '')
    ];
    list.forEach(function (t) {
      if (!t) return;
      badges.appendChild(el('li', null, t));
    });

    var C = 2 * Math.PI * 38;
    var bar = $('fRingBar');
    bar.setAttribute('stroke-dasharray', C.toFixed(1));
    bar.setAttribute('stroke-dashoffset', C.toFixed(1));
    $('fTotalScore').textContent = String(r.total);
    // 다음 프레임에 채운다
    window.setTimeout(function () {
      bar.style.strokeDashoffset = (C * (1 - r.total / 100)).toFixed(1);
    }, 60);

    var relHtml = '<strong>2027년 정(丁)은 내 일간 ' + GAN[r.dayGan] + '(' + GAN_H[r.dayGan] + '·' + ELEM_H[GAN_E[r.dayGan]] + ')에게 '
      + r.god.label + '</strong>. ' + GOD_SHORT[r.god.key] + ' '
      + REL_NOTE[r.rel];
    $('fRelNote').innerHTML = relHtml;

    var meta = [];
    if (r.input.isLunar) {
      meta.push('음력 ' + r.input.y + '. ' + r.input.m + '. ' + r.input.d + (r.input.leap ? ' (윤달)' : '')
        + ' → 양력 ' + r.solar.y + '. ' + r.solar.m + '. ' + r.solar.d);
    } else {
      meta.push('양력 ' + r.solar.y + '. ' + r.solar.m + '. ' + r.solar.d
        + ' · 음력 ' + r.lunar.y + '. ' + r.lunar.m + '. ' + r.lunar.d + (r.lunar.leap ? ' (윤달)' : ''));
    }
    meta.push(GAN_H[r.dayGan] + JI_H[r.dayJi] + '일');
    meta.push(JI[r.monthJi] + '월');
    meta.push(r.hourJi >= 0 ? JI[r.hourJi] + '시' : '시진 모름');
    $('fMeta').textContent = meta.join(' · ');

    /* --- 4대 운세 --- */
    var wrap = $('fLucks');
    wrap.innerHTML = '';
    LUCK_META.forEach(function (m) {
      var sc = r.scores[m.key];
      var text = r.luckTexts[m.key];
      if (m.key === '애정') {
        if (state.gender === 'f' && r.god.key === '관성') {
          text += ' 전통 명리에서 여성의 관성은 인연(배우자) 자리로도 보는데, 올해 그 자리에 기운이 들어왔어요.';
        } else if (state.gender === 'm' && r.god.key === '재성') {
          text += ' 전통 명리에서 남성의 재성은 인연(배우자) 자리로도 보는데, 올해 그 자리에 기운이 들어왔어요.';
        }
      }
      var card = el('article', 'f-luck');
      card.innerHTML =
        '<div class="f-luck-head">' +
          '<span class="f-glyph" aria-hidden="true">' + m.glyph + '</span>' +
          '<h3>' + m.name + '</h3>' +
          '<span class="f-luck-score">' + sc + '</span>' +
        '</div>' +
        '<span class="f-stars" aria-hidden="true">' + stars(starCount(sc)) + '</span>' +
        '<p>' + text + '</p>';
      wrap.appendChild(card);
    });

    /* --- 월별 흐름 --- */
    $('fMonthSub').textContent = '미(未)와 내 지지(' + JI[r.dayJi] + ')의 관계로 본 달별 기운이에요.';
    var chart = $('fChart');
    chart.innerHTML = '';
    r.months.forEach(function (mo) {
      var col = el('div', 'f-col');
      if (mo.score >= 84) col.classList.add('is-good');
      else if (mo.score <= 62) col.classList.add('is-caution');
      var h = Math.round(((mo.score - 46) / (96 - 46)) * 100);
      h = clamp(h, 14, 100);
      var bar2 = el('div', 'f-bar');
      bar2.style.height = h + '%';
      bar2.setAttribute('title', mo.month + '월 ' + JI[mo.ji] + '월 · ' + REL_LABEL[mo.rel] + ' · ' + mo.score + '점');
      var lab = el('span', 'f-m', String(mo.month));
      col.appendChild(bar2);
      col.appendChild(lab);
      chart.appendChild(col);
    });

    var gm = r.goodMonths, bm = r.badMonths;
    $('fGoodMonth').textContent = gm[0].month + '월 · ' + gm[1].month + '월';
    $('fGoodNote').textContent = meterNote(gm[0], true);
    $('fBadMonth').textContent = bm[0].month + '월 · ' + bm[1].month + '월';
    $('fBadNote').textContent = meterNote(bm[0], false);

    /* --- 행운의 열쇠 --- */
    var luck = ELEM_LUCK[r.needElem];
    var needCount = r.counts[r.needElem];
    $('fLuckySub').textContent = needCount === 0
      ? '내 사주에 ' + ELEM_H[r.needElem] + '(' + r.needElem + ') 기운이 아예 없어요. 이 기운을 채우는 쪽이 올해의 열쇠입니다.'
      : '내 사주에 ' + ELEM_H[r.needElem] + '(' + r.needElem + ') 기운이 가장 적어요(' + needCount + '개). 이 기운을 채우는 쪽이 올해의 열쇠입니다.';
    $('fColorChip').style.background = luck.hex;
    $('fColor').textContent = luck.color;
    $('fNumber').textContent = luck.nums;
    $('fDirection').textContent = luck.dir;
    $('fLuckyNote').textContent = ELEM_TIP[r.needElem]
      + (r.hourJi >= 0
        ? ' 태어난 시간(' + JI[r.hourJi] + '시)까지 반영한 결과예요.'
        : ' 태어난 시간을 몰라 시주는 빼고 계산했어요.');

    renderDeep(r);
    resultBox.hidden = false;
  }

  function buildShare(r) {
    return '🔮 2027 정미년 신년운세\n'
      + r.solar.y + '년 ' + r.solar.m + '월 ' + r.solar.d + '일생 · ' + ANIMAL[r.yearJi] + '띠 · ' + r.god.label + '\n'
      + '종합 ' + r.total + '점 — ' + r.keyword + '\n'
      + LUCK_META.map(function (m) { return m.name.replace('직장·사업운', '직장').replace('애정·대인운', '애정') + ' ' + r.scores[m.key]; }).join(' · ') + '\n'
      + '최고의 달 ' + r.goodMonths[0].month + '·' + r.goodMonths[1].month + '월 · 조심할 달 ' + r.badMonths[0].month + '·' + r.badMonths[1].month + '월\n'
      + '행운 ' + ELEM_LUCK[r.needElem].color + ' · ' + ELEM_LUCK[r.needElem].nums + ' · ' + ELEM_LUCK[r.needElem].dir + '\n'
      + 'https://tools.niceluckydays.com/fortune.html';
  }

  function urlFor(r) {
    var p = new URLSearchParams();
    p.set('y', r.input.y); p.set('m', r.input.m); p.set('d', r.input.d);
    p.set('c', r.input.isLunar ? 'l' : 's');
    if (r.input.leap) p.set('l', '1');
    p.set('g', r.input.gender);
    p.set('h', r.input.hour);
    return location.pathname + '?' + p.toString();
  }

  function submit(auto) {
    showError('');
    var y = parseInt(yearSel.value, 10);
    var m = parseInt(monthSel.value, 10);
    var d = parseInt(daySel.value, 10);
    if (!y || !m || !d) { showError('태어난 연도·월·일을 모두 골라 주세요.'); return; }
    if (!state.gender) { showError('성별을 골라 주세요. 운세 문장이 조금 달라집니다.'); return; }
    if (!K) { showError('음양력 자료를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.'); return; }

    var isLunar = state.cal === 'l';
    var leap = isLunar && leapInput.checked;

    if (isLunar) {
      var ok = true;
      try {
        if (K.LunarCalendar && K.LunarCalendar.isValid) ok = K.LunarCalendar.isValid(y, m, d, leap);
      } catch (e) { ok = false; }
      if (!ok) {
        showError(leap
          ? y + '년에는 윤' + m + '월이 없거나 그 날짜가 없어요. 윤달 여부를 확인해 주세요.'
          : y + '년 음력 ' + m + '월 ' + d + '일은 없는 날짜예요. 달을 확인해 주세요.');
        return;
      }
    }

    var input = {
      y: y, m: m, d: d,
      isLunar: isLunar,
      leap: leap,
      gender: state.gender,
      hour: parseInt(hourSel.value, 10)
    };

    var r;
    try {
      r = analyze(input);
    } catch (e) {
      showError('날짜를 계산하지 못했어요. 1900년 이후 날짜로 다시 시도해 주세요.');
      return;
    }

    render(r);

    if (!auto) {
      try { history.replaceState(null, '', urlFor(r)); } catch (e) { /* 무시 */ }
    }
    resultBox.scrollIntoView({ behavior: auto ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- 이벤트 ---------- */
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    submit(false);
  });

  var calBtns = document.querySelectorAll('[data-cal]');
  for (var i = 0; i < calBtns.length; i++) {
    calBtns[i].addEventListener('click', function () {
      setCal(this.getAttribute('data-cal'));
    });
  }

  var genBtns = document.querySelectorAll('[data-gender]');
  for (var j = 0; j < genBtns.length; j++) {
    genBtns[j].addEventListener('click', function () {
      setGender(this.getAttribute('data-gender'));
    });
  }

  yearSel.addEventListener('change', refreshDays);
  monthSel.addEventListener('change', refreshDays);

  $('fReset').addEventListener('click', function () {
    form.reset();
    setCal('s');
    setGender('');
    refreshDays();
    resultBox.hidden = true;
    current = null;
    toast.textContent = '';
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* 무시 */ }
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('fCopy').addEventListener('click', function () {
    if (!current) return;
    var text = buildShare(current);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast.textContent = '결과를 복사했어요. 붙여넣기로 보내 보세요.';
      }, function () {
        toast.textContent = '복사가 막혔어요. 결과 영역을 길게 눌러 복사해 주세요.';
      });
    } else {
      toast.textContent = '이 브라우저에서는 복사가 안 돼요. 화면을 길게 눌러 복사해 주세요.';
    }
    window.setTimeout(function () { toast.textContent = ''; }, 4000);
  });

  $('fShare').addEventListener('click', function () {
    if (!current) return;
    var text = buildShare(current);
    var url = location.origin + urlFor(current);
    if (navigator.share) {
      navigator.share({ title: '2027 정미년 신년운세', text: text, url: url }).catch(function () { });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast.textContent = '공유 문구를 복사했어요. 원하는 곳에 붙여넣기 하세요.';
      }, function () { });
      window.setTimeout(function () { toast.textContent = ''; }, 4000);
    } else {
      toast.textContent = '공유를 지원하지 않는 브라우저예요. 결과 복사를 이용해 주세요.';
    }
  });

  /* ---------- 초기화 + 공유 링크 복원 ---------- */
  buildSelects();

  (function restore() {
    var p = new URLSearchParams(location.search);
    var y = p.get('y'), m = p.get('m'), d = p.get('d');
    if (!y || !m || !d) return;
    var c = p.get('c') === 'l' ? 'l' : 's';
    setCal(c);
    if (c === 'l' && p.get('l') === '1') leapInput.checked = true;
    yearSel.value = String(parseInt(y, 10));
    monthSel.value = String(parseInt(m, 10));
    refreshDays();
    daySel.value = String(parseInt(d, 10));
    hourSel.value = String(parseInt(p.get('h') || '-1', 10));
    var g = p.get('g');
    if (g === 'm' || g === 'f') setGender(g);
    if (state.gender) submit(true);
  })();
})();
