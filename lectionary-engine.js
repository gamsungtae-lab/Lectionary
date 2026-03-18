/**
 * lectionary-engine.js
 * 성서정과 만년 캘린더 - 교회력 계산 엔진
 * 
 * 부활절 계산: Anonymous Gregorian algorithm (가우스 공식 개선)
 * 절기 계산: RCL (Revised Common Lectionary) 기준
 */

'use strict';

// ─────────────────────────────────────────────
// 1. 부활절 계산 (Anonymous Gregorian Algorithm)
// ─────────────────────────────────────────────
function getEasterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

// ─────────────────────────────────────────────
// 2. 날짜 유틸
// ─────────────────────────────────────────────
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate();
}

function toLocalDate(year, month, day) {
  return new Date(year, month - 1, day);
}

// 해당 날짜의 직전 또는 당일 일요일
function prevSunday(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

// 해당 날짜 이후 첫 번째 일요일 (당일 포함)
function nextSundayFrom(date) {
  const d = new Date(date);
  const dow = d.getDay();
  if (dow === 0) return d;
  d.setDate(d.getDate() + (7 - dow));
  return d;
}

// ─────────────────────────────────────────────
// 3. 주요 절기 날짜 계산
// ─────────────────────────────────────────────
function getChurchCalendar(year) {
  const easter = getEasterDate(year);

  // 대림절: 성탄절(12/25) 이전 4번째 주일
  const christmas = new Date(year, 11, 25);
  const christmasDow = christmas.getDay(); // 0=일
  // 성탄절이 일요일이면 그날이 대림절 4주
  const daysToLastAdvent = christmasDow === 0 ? 0 : christmasDow;
  const advent4 = new Date(year, 11, 25 - daysToLastAdvent);
  const advent1 = addDays(advent4, -21);

  // 재의 수요일 = 부활절 - 46일
  const ashWednesday = addDays(easter, -46);
  // 종려주일 = 부활절 - 7일
  const palmSunday = addDays(easter, -7);
  // 세족목요일 = 부활절 - 3일
  const maundyThursday = addDays(easter, -3);
  // 성금요일 = 부활절 - 2일
  const goodFriday = addDays(easter, -2);
  // 성토요일 = 부활절 - 1일
  const holySaturday = addDays(easter, -1);
  // 승천일 = 부활절 + 39일
  const ascension = addDays(easter, 39);
  // 성령강림절 = 부활절 + 49일
  const pentecost = addDays(easter, 49);
  // 삼위일체 주일 = 성령강림절 + 7일
  const trinityS = addDays(pentecost, 7);
  // 그리스도왕 주일 = 대림절 1주 - 7일 (같은 해)
  const christKing = addDays(advent1, -7);

  return {
    advent1, advent2: addDays(advent1, 7), advent3: addDays(advent1, 14), advent4,
    christmas: new Date(year, 11, 25),
    christmas2: nextSundayFrom(new Date(year, 11, 26)), // 성탄 후 1주일
    epiphany: new Date(year, 0, 6),
    baptismOfLord: getBaptismOfLord(year),
    ashWednesday,
    lent1: nextSundayFrom(addDays(ashWednesday, 1)),
    lent2: addDays(nextSundayFrom(addDays(ashWednesday, 1)), 7),
    lent3: addDays(nextSundayFrom(addDays(ashWednesday, 1)), 14),
    lent4: addDays(nextSundayFrom(addDays(ashWednesday, 1)), 21),
    lent5: addDays(nextSundayFrom(addDays(ashWednesday, 1)), 28),
    palmSunday,
    maundyThursday,
    goodFriday,
    holySaturday,
    easter,
    easter2: addDays(easter, 7),
    easter3: addDays(easter, 14),
    easter4: addDays(easter, 21),
    easter5: addDays(easter, 28),
    easter6: addDays(easter, 35),
    ascension,
    easter7: addDays(easter, 42),
    pentecost,
    trinityS,
    christKing,
    // 주현절 후 주일들
    epiphany2: getEpiphanySunday(year, 2),
    epiphany3: getEpiphanySunday(year, 3),
    epiphany4: getEpiphanySunday(year, 4),
    epiphany5: getEpiphanySunday(year, 5),
    epiphany6: getEpiphanySunday(year, 6),
    epiphany7: getEpiphanySunday(year, 7),
    epiphany8: getEpiphanySunday(year, 8),
    transfiguration: getTransfiguration(year),
  };
}

// 주의 세례 주일: 주현절(1/6) 이후 첫 번째 주일
function getBaptismOfLord(year) {
  const epiphany = new Date(year, 0, 6);
  if (epiphany.getDay() === 0) return epiphany;
  return nextSundayFrom(addDays(epiphany, 1));
}

// 주현절 후 N번째 주일
function getEpiphanySunday(year, n) {
  const baptism = getBaptismOfLord(year);
  return addDays(baptism, (n - 1) * 7);
}

// 변화주일: 재의수요일 직전 주일
function getTransfiguration(year) {
  const easter = getEasterDate(year);
  const ashWednesday = addDays(easter, -46);
  // 재의수요일 직전 주일
  const d = new Date(ashWednesday);
  d.setDate(d.getDate() - d.getDay()); // 직전 일요일
  if (d.getDay() !== 0) d.setDate(d.getDate() - d.getDay());
  return d;
}

// ─────────────────────────────────────────────
// 4. 성령강림 후 주일 계산 (연중시기)
// ─────────────────────────────────────────────
function getPentecostOrdinary(year) {
  const cal = getChurchCalendar(year);
  const sundays = [];
  let s = addDays(cal.pentecost, 7); // 삼위일체 다음주부터
  let n = 1;
  while (s < cal.christKing) {
    sundays.push({ key: `proper-${n + 1}`, date: new Date(s) });
    s = addDays(s, 7);
    n++;
  }
  return sundays;
}

// ─────────────────────────────────────────────
// 5. 날짜 → 절기 키 반환
// ─────────────────────────────────────────────
function getSundayKey(date, year) {
  const cal = getChurchCalendar(year);
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // ⚠️ 우선순위 원칙:
  //  ① 고정 특별일 먼저 (변화주일, 사순절, 부활절 등)
  //  ② 주현절 후 번호 주일은 변화주일 전까지만 동적으로 추가
  //  → 이렇게 해야 "사순 제1주일"이 "주현 후 제7주일"로 겹치지 않음

  const checks = [
    // 대림절
    { key: 'advent-1', date: cal.advent1 },
    { key: 'advent-2', date: cal.advent2 },
    { key: 'advent-3', date: cal.advent3 },
    { key: 'advent-4', date: cal.advent4 },
    // 성탄절기
    { key: 'christmas-eve', date: cal.christmas },
    { key: 'christmas-1', date: cal.christmas2 },
    // 주현절 고정일
    { key: 'epiphany', date: cal.epiphany },
    { key: 'baptism-of-lord', date: cal.baptismOfLord },
    // ▶ 변화주일: 사순절 직전 주일 — epiphany-N보다 먼저!
    { key: 'transfiguration', date: cal.transfiguration },
    // 사순절·고난주간 — epiphany-N보다 먼저!
    { key: 'ash-wednesday', date: cal.ashWednesday },
    { key: 'lent-1', date: cal.lent1 },
    { key: 'lent-2', date: cal.lent2 },
    { key: 'lent-3', date: cal.lent3 },
    { key: 'lent-4', date: cal.lent4 },
    { key: 'lent-5', date: cal.lent5 },
    { key: 'palm-sunday', date: cal.palmSunday },
    { key: 'maundy-thursday', date: cal.maundyThursday },
    { key: 'good-friday', date: cal.goodFriday },
    { key: 'holy-saturday', date: cal.holySaturday },
    // 부활절기
    { key: 'easter', date: cal.easter },
    { key: 'easter-2', date: cal.easter2 },
    { key: 'easter-3', date: cal.easter3 },
    { key: 'easter-4', date: cal.easter4 },
    { key: 'easter-5', date: cal.easter5 },
    { key: 'easter-6', date: cal.easter6 },
    { key: 'ascension', date: cal.ascension },
    { key: 'easter-7', date: cal.easter7 },
    // 성령강림절~연중
    { key: 'pentecost', date: cal.pentecost },
    { key: 'trinity', date: cal.trinityS },
    { key: 'christ-king', date: cal.christKing },
  ];

  // ▶ 주현 후 번호 주일: 변화주일(transfiguration) 전까지만 동적 추가
  //   → 매 해 부활절에 따라 주현절 후 주일 수가 달라지므로 동적 계산 필수
  let epiphanyN = addDays(cal.baptismOfLord, 7); // 주현 후 2주부터
  let n = 2;
  while (epiphanyN < cal.transfiguration) {
    checks.push({ key: `epiphany-${n}`, date: new Date(epiphanyN) });
    epiphanyN = addDays(epiphanyN, 7);
    n++;
  }

  // 성령강림 후 주일들 추가
  const ordinary = getPentecostOrdinary(year);
  ordinary.forEach(o => checks.push({ key: o.key, date: o.date }));

  for (const c of checks) {
    if (isSameDay(dateOnly, c.date)) return c.key;
  }
  return null;
}

// ─────────────────────────────────────────────
// 6. 절기명 반환
// ─────────────────────────────────────────────
const SEASON_NAMES = {
  'advent': '대림절',
  'christmas': '성탄절기',
  'epiphany': '주현절기',
  'lent': '사순절',
  'holy-week': '고난주간',
  'easter': '부활절기',
  'pentecost': '성령강림절',
  'ordinary': '연중시기',
};

const SPECIAL_DAY_NAMES = {
  'advent-1': '대림 제1주일',
  'advent-2': '대림 제2주일',
  'advent-3': '대림 제3주일',
  'advent-4': '대림 제4주일',
  'christmas-eve': '성탄절',
  'christmas-1': '성탄 후 제1주일',
  'epiphany': '주현절',
  'baptism-of-lord': '주의 세례 주일',
  'epiphany-2': '주현 후 제2주일',
  'epiphany-3': '주현 후 제3주일',
  'epiphany-4': '주현 후 제4주일',
  'epiphany-5': '주현 후 제5주일',
  'epiphany-6': '주현 후 제6주일',
  'epiphany-7': '주현 후 제7주일',
  'epiphany-8': '주현 후 제8주일',
  'transfiguration': '변화주일',
  'ash-wednesday': '재의 수요일',
  'lent-1': '사순 제1주일',
  'lent-2': '사순 제2주일',
  'lent-3': '사순 제3주일',
  'lent-4': '사순 제4주일',
  'lent-5': '사순 제5주일',
  'palm-sunday': '종려주일 (고난주일)',
  'maundy-thursday': '세족 목요일',
  'good-friday': '성 금요일',
  'holy-saturday': '성 토요일',
  'easter': '부활절',
  'easter-2': '부활 제2주일',
  'easter-3': '부활 제3주일',
  'easter-4': '부활 제4주일 (선한목자 주일)',
  'easter-5': '부활 제5주일',
  'easter-6': '부활 제6주일',
  'ascension': '승천일',
  'easter-7': '부활 제7주일',
  'pentecost': '성령강림절',
  'trinity': '삼위일체 주일',
  'christ-king': '그리스도왕 주일',
};

// proper-N → 성령강림 후 N주
for (let i = 1; i <= 30; i++) {
  SPECIAL_DAY_NAMES[`proper-${i}`] = `성령강림 후 제${i}주일`;
}

function getDayName(key) {
  return SPECIAL_DAY_NAMES[key] || key;
}

// ─────────────────────────────────────────────
// 7. 날짜 → 절기 시즌 계산
// ─────────────────────────────────────────────
function getSeason(date, year) {
  const cal = getChurchCalendar(year);
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (d >= cal.advent1 && d < cal.christmas) return 'advent';
  if (d >= cal.christmas && d < addDays(cal.christmas, 12)) return 'christmas';
  if (isSameDay(d, cal.epiphany)) return 'epiphany';
  if (d > cal.epiphany && d <= cal.transfiguration) return 'epiphany';
  if (isSameDay(d, cal.ashWednesday)) return 'lent';
  if (d > cal.ashWednesday && d < cal.palmSunday) return 'lent';
  if (d >= cal.palmSunday && d < cal.easter) return 'holy-week';
  if (d >= cal.easter && d < cal.pentecost) return 'easter';
  if (isSameDay(d, cal.pentecost)) return 'pentecost';
  if (d > cal.pentecost && d <= cal.christKing) return 'ordinary';

  // 대림절 이전 연중
  const prevCal = getChurchCalendar(year - 1);
  if (d > prevCal.pentecost && d < cal.advent1) return 'ordinary';

  return 'ordinary';
}

// ─────────────────────────────────────────────
// 8. 교회력 연도 (가/나/다해) 계산
// ─────────────────────────────────────────────
// 교회력은 대림절 1주부터 시작하므로,
// 대림절 이전(1월~11월 초)은 해당 연도, 대림절 이후는 다음해 기준
function getLectionaryYear(date) {
  const year = date.getFullYear();
  const cal = getChurchCalendar(year);
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // 대림절 이후면 다음 교회력 연도
  let churchYear = d >= cal.advent1 ? year + 1 : year;

  const rem = churchYear % 3;
  if (rem === 1) return 'A';
  if (rem === 2) return 'B';
  return 'C';
}

// 교회력 연도의 첫 해 (display용)
function getChurchYearLabel(date) {
  const year = date.getFullYear();
  const cal = getChurchCalendar(year);
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const startYear = d >= cal.advent1 ? year : year - 1;
  const endYear = startYear + 1;
  return `${startYear}~${endYear}`;
}

// ─────────────────────────────────────────────
// 9. 성서정과 데이터 조회
// ─────────────────────────────────────────────
function getReading(date) {
  const lYear = getLectionaryYear(date);
  const year = date.getFullYear();

  // 현재 연도와 이전 연도 모두 체크 (대림절 전까지는 이전 해 부활절 기준)
  const yearsToCheck = [year, year - 1, year + 1];
  
  for (const y of yearsToCheck) {
    const key = getSundayKey(date, y);
    if (key) {
      // 해당 날짜의 교회력 연도 결정 (키를 찾은 연도 기준)
      const cal = getChurchCalendar(y);
      const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      let churchYear = d >= cal.advent1 ? y + 1 : y;
      const rem = churchYear % 3;
      const yr = rem === 1 ? 'A' : rem === 2 ? 'B' : 'C';

      let data = null;
      if (typeof LECTIONARY_A !== 'undefined' && yr === 'A') data = LECTIONARY_A[key];
      if (typeof LECTIONARY_B !== 'undefined' && yr === 'B') data = LECTIONARY_B[key];
      if (typeof LECTIONARY_C !== 'undefined' && yr === 'C') data = LECTIONARY_C[key];

      return {
        key,
        year: yr,
        season: getSeason(date, y),
        name: getDayName(key),
        readings: data || null,
      };
    }
  }

  return {
    key: null,
    year: lYear,
    season: getSeason(date, year),
    name: null,
    readings: null,
  };
}

// ─────────────────────────────────────────────
// 10. 연도 주요 절기 목록 (절기 빠른 보기용)
// ─────────────────────────────────────────────
function getYearHighlights(year) {
  const cal = getChurchCalendar(year);
  return [
    { name: '대림절 시작', date: cal.advent1, season: 'advent' },
    { name: '성탄절', date: cal.christmas, season: 'christmas' },
    { name: '주현절', date: cal.epiphany, season: 'epiphany' },
    { name: '주의 세례 주일', date: cal.baptismOfLord, season: 'epiphany' },
    { name: '변화주일', date: cal.transfiguration, season: 'epiphany' },
    { name: '재의 수요일', date: cal.ashWednesday, season: 'lent' },
    { name: '사순 제1주일', date: cal.lent1, season: 'lent' },
    { name: '종려주일', date: cal.palmSunday, season: 'holy-week' },
    { name: '세족목요일', date: cal.maundyThursday, season: 'holy-week' },
    { name: '성금요일', date: cal.goodFriday, season: 'holy-week' },
    { name: '부활절', date: cal.easter, season: 'easter' },
    { name: '승천일', date: cal.ascension, season: 'easter' },
    { name: '성령강림절', date: cal.pentecost, season: 'pentecost' },
    { name: '삼위일체 주일', date: cal.trinityS, season: 'ordinary' },
    { name: '그리스도왕 주일', date: cal.christKing, season: 'ordinary' },
  ];
}

// ─────────────────────────────────────────────
// 11. 셀 표시용 절기 라벨 (월 달력 셀)
// ─────────────────────────────────────────────
const CELL_LABELS = {
  'advent-1': '대림 1주', 'advent-2': '대림 2주', 'advent-3': '대림 3주', 'advent-4': '대림 4주',
  'christmas-eve': '성탄절', 'christmas-1': '성탄 후',
  'epiphany': '주현절', 'baptism-of-lord': '주의 세례',
  'transfiguration': '변화주일',
  'ash-wednesday': '재의 수요일', 'lent-1': '사순 1주', 'lent-2': '사순 2주',
  'lent-3': '사순 3주', 'lent-4': '사순 4주', 'lent-5': '사순 5주',
  'palm-sunday': '종려주일', 'maundy-thursday': '세족목요일',
  'good-friday': '성금요일', 'holy-saturday': '성토요일',
  'easter': '부활절', 'easter-2': '부활 2주', 'easter-3': '부활 3주',
  'easter-4': '부활 4주', 'easter-5': '부활 5주', 'easter-6': '부활 6주',
  'ascension': '승천일', 'easter-7': '부활 7주',
  'pentecost': '성령강림절', 'trinity': '삼위일체', 'christ-king': '그리스도왕',
};

function getCellLabel(key) {
  if (!key) return null;
  if (CELL_LABELS[key]) return CELL_LABELS[key];
  const m = key.match(/^proper-(\d+)$/);
  if (m) return `강림 후 ${m[1]}주`;
  return null;
}

// ─────────────────────────────────────────────
// 12. 절기별 CSS 클래스
// ─────────────────────────────────────────────
const SEASON_CSS = {
  'advent': 'season-advent',
  'christmas': 'season-christmas',
  'epiphany': 'season-epiphany',
  'lent': 'season-lent',
  'holy-week': 'season-holy-week',
  'easter': 'season-easter',
  'pentecost': 'season-pentecost',
  'ordinary': 'season-ordinary',
};

function getSeasonClass(season) {
  return SEASON_CSS[season] || 'season-ordinary';
}

// ─────────────────────────────────────────────
// 13. 성경 이름 정규화 (약어 → 개신교 한국어 명칭)
// ─────────────────────────────────────────────
// 키: 성경 참조 맨 앞 단어(공백 이전), 값: 전체 개신교 명칭
const BOOK_FULL_NAMES = {
  // 복음서
  '마태오': '마태복음', '마르': '마가복음', '루가': '누가복음', '요한': '요한복음',
  // 사도행전
  '사도': '사도행전',
  // 서신서
  '로마': '로마서',
  '1고린': '고린도전서', '2고린': '고린도후서',
  '갈라': '갈라디아서',
  '에페': '에베소서',
  '필립': '빌립보서',
  '골로': '골로새서',
  '1데살': '데살로니가전서', '2데살': '데살로니가후서',
  '1디모': '디모데전서', '2디모': '디모데후서',
  '디도': '디도서',
  '필레몬': '빌레몬서',
  '히브리': '히브리서',
  '야고보': '야고보서',
  '1베드': '베드로전서', '2베드': '베드로후서',
  '1요한': '요한일서', '2요한': '요한이서', '3요한': '요한삼서',
  '묵시': '요한계시록',
  // 구약
  '창세': '창세기', '출애': '출애굽기', '레위': '레위기',
  '민수': '민수기', '신명': '신명기',
  '여호': '여호수아', '판관': '사사기',
  '룻': '룻기',
  '1사무': '사무엘상', '2사무': '사무엘하',
  '열왕상': '열왕기상', '열왕': '열왕기하',
  '느헤': '느헤미야', '에스': '에스더',
  '욥': '욥기', '욥기': '욥기',
  '이사': '이사야',
  '예레': '예레미야', '애가': '예레미야애가',
  '에제': '에스겔', '다니': '다니엘',
  '호세': '호세아', '아모': '아모스',
  '하바': '하박국', '스바': '스바냐', '하개': '학개', '말라': '말라기',
};

/**
 * "마태오 24:1" 같은 참조 문자열의 맨 앞 책 이름을 개신교 명칭으로 변환
 * 첫 공백 이전 부분을 키로 사용하여 정확히 매칭
 */
function normalizeBookRef(ref) {
  if (!ref) return ref;
  const spaceIdx = ref.indexOf(' ');
  if (spaceIdx === -1) return ref;
  const abbr = ref.substring(0, spaceIdx);
  const rest = ref.substring(spaceIdx);
  return (BOOK_FULL_NAMES[abbr] || abbr) + rest;
}

/** 성서정과 readings 객체의 4독서 모두 정규화 */
function normalizeReadings(readings) {
  if (!readings) return null;
  return {
    ...readings,
    ot:      normalizeBookRef(readings.ot),
    psalm:   normalizeBookRef(readings.psalm),
    epistle: normalizeBookRef(readings.epistle),
    gospel:  normalizeBookRef(readings.gospel),
  };
}

// ─────────────────────────────────────────────
// Export (글로벌 네임스페이스)
// ─────────────────────────────────────────────
window.LectionaryEngine = {
  getEasterDate,
  getChurchCalendar,
  getLectionaryYear,
  getChurchYearLabel,
  getSundayKey,
  getSeason,
  getSeasonClass,
  getDayName,
  getCellLabel,
  getReading,
  getYearHighlights,
  getPentecostOrdinary,
  normalizeReadings,
  addDays,
  isSameDay,
  SPECIAL_DAY_NAMES,
  SEASON_NAMES,
};
