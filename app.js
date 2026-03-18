/**
 * app.js - 성서정과 만년 캘린더 메인 앱
 */

'use strict';

const E = window.LectionaryEngine;

// ─────────────────────────────────────
// 상태
// ─────────────────────────────────────
const state = {
  today: new Date(),
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth(), // 0-indexed
  selectedDate: null,
  seasonsPanelOpen: true, // 기본 열림
};

// ─────────────────────────────────────
// DOM 참조
// ─────────────────────────────────────
const dom = {};

function initDom() {
  dom.navMonthYear   = document.getElementById('nav-month-year');
  dom.navYear        = document.getElementById('nav-year');
  dom.prevMonth      = document.getElementById('prev-month');
  dom.nextMonth      = document.getElementById('next-month');
  dom.prevYear       = document.getElementById('prev-year');
  dom.nextYear       = document.getElementById('next-year');
  dom.todayBtn       = document.getElementById('today-btn');
  dom.calendarHeader = document.getElementById('calendar-header');
  dom.calendarGrid   = document.getElementById('calendar-grid');
  dom.churchYearBanner = document.getElementById('church-year-banner');
  dom.sidePanel      = document.getElementById('side-panel-content');
  dom.seasonsPanel   = document.getElementById('seasons-panel');
  dom.seasonsGrid    = document.getElementById('seasons-grid');
  dom.seasonsToggle  = document.getElementById('seasons-toggle');
  dom.searchInput    = document.getElementById('search-input');
  dom.searchDropdown = document.getElementById('search-dropdown');
  dom.mobileSheet    = document.getElementById('mobile-sheet');
  dom.mobileSheetContent = document.getElementById('mobile-sheet-content');
  dom.sheetOverlay   = document.getElementById('sheet-overlay');
}

// ─────────────────────────────────────
// 날짜 포맷
// ─────────────────────────────────────
const MONTH_KO = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
const WEEKDAY_KO = ['일','월','화','수','목','금','토'];

function formatDateKo(date) {
  return `${date.getFullYear()}년 ${MONTH_KO[date.getMonth()]} ${date.getDate()}일 (${WEEKDAY_KO[date.getDay()]})`;
}

// ─────────────────────────────────────
// 교회력 배너 렌더
// ─────────────────────────────────────
function renderChurchYearBanner() {
  const today = state.today;
  const lYear = E.getLectionaryYear(today);
  const yearLabel = E.getChurchYearLabel(today);
  const season = E.getSeason(today, today.getFullYear());
  const seasonName = E.SEASON_NAMES[season] || season;
  const chipClass = `chip-${season}`;

  const yearNames = { A: '가해 (Year A)', B: '나해 (Year B)', C: '다해 (Year C)' };
  const gospelNames = { A: '마태복음', B: '마가복음', C: '누가복음' };

  dom.churchYearBanner.innerHTML = `
    <span class="church-year-label">교회력</span>
    <span class="church-year-badge ${chipClass}" style="font-size:0.75rem">
      ${yearNames[lYear]} · ${gospelNames[lYear]}
    </span>
    <span class="season-current-name">현재: ${seasonName}</span>
    <span class="church-year-label" style="margin-left:auto">${yearLabel}</span>
  `;
}

// ─────────────────────────────────────
// 절기 빠른 보기 패널
// ─────────────────────────────────────
function renderSeasonsPanel() {
  const year = state.currentYear;
  const highlights = E.getYearHighlights(year);

  dom.seasonsGrid.innerHTML = highlights.map(h => {
    const dateStr = `${h.date.getMonth() + 1}/${h.date.getDate()}`;
    const dotClass = `dot-${h.season}`;
    return `
      <button class="season-item" data-year="${h.date.getFullYear()}" data-month="${h.date.getMonth()}" data-day="${h.date.getDate()}" aria-label="${h.name} ${h.date.getFullYear()}년 ${dateStr}">
        <span class="season-dot ${dotClass}"></span>
        <span class="season-item-name">${h.name}</span>
        <span class="season-item-date">${dateStr}</span>
      </button>
    `;
  }).join('');

  // 클릭 이벤트
  dom.seasonsGrid.querySelectorAll('.season-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const y = parseInt(btn.dataset.year);
      const m = parseInt(btn.dataset.month);
      const d = parseInt(btn.dataset.day);
      state.currentYear = y;
      state.currentMonth = m;
      renderCalendar();
      // 해당 날짜 선택
      const dt = new Date(y, m, d);
      selectDate(dt);
      // 패널 닫기 (모바일)
      if (window.innerWidth <= 900) {
        closeSeasonsPanel();
      }
    });
  });
}

// ─────────────────────────────────────
// 캘린더 렌더
// ─────────────────────────────────────
function renderCalendar() {
  const { currentYear: year, currentMonth: month } = state;

  // 헤더
  dom.navMonthYear.textContent = `${MONTH_KO[month]}`;
  dom.navYear.textContent = `${year}년`;

  // 첫날, 마지막날
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay(); // 0=일

  // 그리드 구성
  const cells = [];

  // 이전 달 채우기
  for (let i = 0; i < startDow; i++) {
    const d = new Date(year, month, 1 - (startDow - i));
    cells.push({ date: d, otherMonth: true });
  }

  // 현재 달
  for (let d = 1; d <= lastDay.getDate(); d++) {
    cells.push({ date: new Date(year, month, d), otherMonth: false });
  }

  // 다음 달 채우기 (6주 고정)
  const total = Math.ceil(cells.length / 7) * 7;
  for (let i = 1; cells.length < total; i++) {
    cells.push({ date: new Date(year, month + 1, i), otherMonth: true });
  }

  // DOM 렌더
  dom.calendarGrid.innerHTML = cells.map(({ date, otherMonth }) => {
    return renderCell(date, otherMonth);
  }).join('');

  // 이벤트 바인딩
  dom.calendarGrid.querySelectorAll('.calendar-cell:not(.other-month)').forEach(cell => {
    cell.addEventListener('click', () => {
      const y = parseInt(cell.dataset.year);
      const m = parseInt(cell.dataset.month);
      const d = parseInt(cell.dataset.day);
      selectDate(new Date(y, m, d));
    });
  });

  // 절기 패널 갱신
  renderSeasonsPanel();
}

function renderCell(date, otherMonth) {
  const { today, selectedDate } = state;
  const isToday   = E.isSameDay(date, today);
  const isSelected = selectedDate && E.isSameDay(date, selectedDate);
  const isSunday  = date.getDay() === 0;
  const isSat     = date.getDay() === 6;

  // 절기 정보 (현재 달 셀만)
  let seasonClass = '';
  let labelHtml = '';
  let specialClass = '';

  if (!otherMonth) {
    // 여러 연도 체크: 현재 연도와 인접 연도
    const yearsToCheck = [date.getFullYear(), date.getFullYear() - 1, date.getFullYear() + 1];
    let foundKey = null;
    let foundYear = date.getFullYear();

    for (const y of yearsToCheck) {
      const k = E.getSundayKey(date, y);
      if (k) { foundKey = k; foundYear = y; break; }
    }

    const season = E.getSeason(date, date.getFullYear());
    seasonClass = E.getSeasonClass(season);

    if (foundKey) {
      const label = E.getCellLabel(foundKey);
      if (label) {
        labelHtml = `<span class="cell-season-label">${label}</span>`;
        specialClass = ' cell-special';
      }
    }
  }

  const classes = [
    'calendar-cell',
    otherMonth ? 'other-month' : '',
    isToday ? 'today' : '',
    isSelected ? 'selected' : '',
    isSunday ? 'sunday' : '',
    isSat ? 'saturday' : '',
    !otherMonth ? seasonClass : '',
    specialClass,
  ].filter(Boolean).join(' ');

  return `
    <div class="${classes}"
         data-year="${date.getFullYear()}"
         data-month="${date.getMonth()}"
         data-day="${date.getDate()}"
         role="button"
         aria-label="${date.getFullYear()}년 ${date.getMonth()+1}월 ${date.getDate()}일"
         tabindex="${otherMonth ? -1 : 0}">
      <span class="cell-date">${date.getDate()}</span>
      ${labelHtml}
    </div>
  `;
}

// ─────────────────────────────────────
// 날짜 선택
// ─────────────────────────────────────
function selectDate(date) {
  state.selectedDate = date;

  // 선택 표시 갱신
  document.querySelectorAll('.calendar-cell.selected').forEach(el => el.classList.remove('selected'));
  const cell = dom.calendarGrid.querySelector(
    `[data-year="${date.getFullYear()}"][data-month="${date.getMonth()}"][data-day="${date.getDate()}"]`
  );
  if (cell) cell.classList.add('selected');

  // 사이드 패널 갱신
  const html = buildReadingHtml(date);
  dom.sidePanel.innerHTML = html;

  // 모바일 시트
  if (window.innerWidth <= 900) {
    dom.mobileSheetContent.innerHTML = html;
    openMobileSheet();
  }
}

// ─────────────────────────────────────
// 성경 본문 HTML 빌드
// ─────────────────────────────────────
function buildReadingHtml(date) {
  const reading = E.getReading(date);
  const dateStr = formatDateKo(date);
  const season = reading.season;
  const seasonName = E.SEASON_NAMES[season] || season;
  const chipClass = `chip-${season}`;
  const yearLabel = { A: '가해 · 마태복음', B: '나해 · 마가복음', C: '다해 · 누가복음' }[reading.year] || reading.year;

  let bodyHtml = '';

  if (reading.readings) {
    const r = E.normalizeReadings(reading.readings);
    bodyHtml = `
      <div class="readings-list">
        <div class="reading-item">
          <span class="reading-label">📖 구약 / 사도행전</span>
          <span class="reading-text">${r.ot || '—'}</span>
        </div>
        <div class="reading-divider"></div>
        <div class="reading-item">
          <span class="reading-label">🎵 시편</span>
          <span class="reading-text">${r.psalm || '—'}</span>
        </div>
        <div class="reading-divider"></div>
        <div class="reading-item">
          <span class="reading-label">✉️ 서신</span>
          <span class="reading-text">${r.epistle || '—'}</span>
        </div>
        <div class="reading-divider"></div>
        <div class="reading-item">
          <span class="reading-label">✝️ 복음서</span>
          <span class="reading-text">${r.gospel || '—'}</span>
        </div>
      </div>
    `;
  } else if (reading.name) {
    bodyHtml = `
      <div class="side-empty">
        <div class="side-empty-icon">✝</div>
        <div class="side-empty-title">${reading.name}</div>
        <div class="side-empty-sub">이 날의 성서정과 데이터를 불러오는 중입니다.</div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="side-empty">
        <div class="side-empty-icon">📅</div>
        <div class="side-empty-title">평일</div>
        <div class="side-empty-sub">이 날은 지정된 성서정과 주일이 아닙니다.<br>일요일을 선택하면 성경 본문을 확인할 수 있습니다.</div>
      </div>
    `;
  }

  return `
    <div class="side-card-header">
      <span class="side-season-chip ${chipClass}">
        ${seasonName}
      </span>
      <div class="side-day-name">${reading.name || '연중 평일'}</div>
      <div class="side-date-str">${dateStr}</div>
      <div class="side-year-badge">
        <span>교회력</span>
        <strong style="color:var(--text-accent)">${yearLabel}</strong>
      </div>
    </div>
    <div class="side-card-body">
      ${bodyHtml}
    </div>
  `;
}

// ─────────────────────────────────────
// 검색
// ─────────────────────────────────────
function buildSearchIndex() {
  const results = [];
  const currentYear = state.today.getFullYear();

  // 현재 + 전후 2년 절기 인덱싱
  for (let y = currentYear - 2; y <= currentYear + 5; y++) {
    const highlights = E.getYearHighlights(y);
    highlights.forEach(h => {
      results.push({
        name: h.name,
        season: h.season,
        date: h.date,
        dateStr: `${h.date.getFullYear()}년 ${h.date.getMonth()+1}월 ${h.date.getDate()}일`,
      });
    });
  }
  return results;
}

const searchIndex = buildSearchIndex();

dom.searchInput && dom.searchInput.addEventListener('input', (e) => {
  const q = e.target.value.trim();
  if (!q) {
    dom.searchDropdown.classList.remove('active');
    return;
  }

  const matches = searchIndex.filter(item =>
    item.name.includes(q) || item.dateStr.includes(q)
  ).slice(0, 8);

  if (!matches.length) {
    dom.searchDropdown.classList.remove('active');
    return;
  }

  dom.searchDropdown.innerHTML = matches.map(m => `
    <div class="search-result-item"
         data-year="${m.date.getFullYear()}"
         data-month="${m.date.getMonth()}"
         data-day="${m.date.getDate()}">
      <span class="search-result-name">${m.name}</span>
      <span class="search-result-date">${m.dateStr}</span>
    </div>
  `).join('');

  dom.searchDropdown.classList.add('active');

  dom.searchDropdown.querySelectorAll('.search-result-item').forEach(item => {
    item.addEventListener('click', () => {
      const y = parseInt(item.dataset.year);
      const m = parseInt(item.dataset.month);
      const d = parseInt(item.dataset.day);
      state.currentYear = y;
      state.currentMonth = m;
      renderCalendar();
      selectDate(new Date(y, m, d));
      dom.searchDropdown.classList.remove('active');
      dom.searchInput.value = '';
    });
  });
});

document.addEventListener('click', (e) => {
  if (!dom.searchInput.contains(e.target) && !dom.searchDropdown.contains(e.target)) {
    dom.searchDropdown.classList.remove('active');
  }
});

// ─────────────────────────────────────
// 절기 패널 토글
// ─────────────────────────────────────
function openSeasonsPanel() {
  state.seasonsPanelOpen = true;
  dom.seasonsPanel.classList.add('open');
  dom.seasonsToggle.classList.add('active');
}

function closeSeasonsPanel() {
  state.seasonsPanelOpen = false;
  dom.seasonsPanel.classList.remove('open');
  dom.seasonsToggle.classList.remove('active');
}

// ─────────────────────────────────────
// 모바일 시트
// ─────────────────────────────────────
function openMobileSheet() {
  dom.mobileSheet.classList.add('open');
  dom.sheetOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeMobileSheet() {
  dom.mobileSheet.classList.remove('open');
  dom.sheetOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// ─────────────────────────────────────
// 이벤트 바인딩
// ─────────────────────────────────────
function bindEvents() {
  // 월 네비게이션
  dom.prevMonth.addEventListener('click', () => {
    state.currentMonth--;
    if (state.currentMonth < 0) { state.currentMonth = 11; state.currentYear--; }
    renderCalendar();
  });

  dom.nextMonth.addEventListener('click', () => {
    state.currentMonth++;
    if (state.currentMonth > 11) { state.currentMonth = 0; state.currentYear++; }
    renderCalendar();
  });

  // 연도 네비게이션
  dom.prevYear.addEventListener('click', () => { state.currentYear--; renderCalendar(); });
  dom.nextYear.addEventListener('click', () => { state.currentYear++; renderCalendar(); });

  // 오늘 버튼
  dom.todayBtn.addEventListener('click', () => {
    state.currentYear = state.today.getFullYear();
    state.currentMonth = state.today.getMonth();
    renderCalendar();
    selectDate(state.today);
  });

  // 절기 패널 토글
  dom.seasonsToggle.addEventListener('click', () => {
    state.seasonsPanelOpen ? closeSeasonsPanel() : openSeasonsPanel();
  });

  // 모바일 시트 닫기
  dom.sheetOverlay.addEventListener('click', closeMobileSheet);
  document.getElementById('sheet-close-btn')?.addEventListener('click', closeMobileSheet);

  // 키보드
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileSheet();
      dom.searchDropdown.classList.remove('active');
    }
  });
}

// ─────────────────────────────────────
// 초기화
// ─────────────────────────────────────
function init() {
  initDom();
  bindEvents();
  renderChurchYearBanner();
  renderCalendar();

  // 절기 패널 기본 열림
  openSeasonsPanel();

  // 오늘 날짜 자동 선택
  selectDate(state.today);
}

// DOM 로드 후 실행
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
