// 품질시스템 공개용 데모. 메뉴와 화면 구성은 실제로 쓰는 것과 같고, 회사와 사람, 부품, 번호, 문서는 모두 새로 지은 예시다
import * as pdfjs from './vendor/pdfjs/pdf.min.mjs';
const D = '', BRAND = '모루온 품질시스템';
// 예시 자료는 이 날에 맞춰 지었다. 언제 열어도 화면과 기록의 날짜가 맞는다
const NOW = () => new Date(2026, 11, 14, 9, 30);
pdfjs.GlobalWorkerOptions.workerSrc = D + 'vendor/pdfjs/pdf.worker.min.mjs';

const $ = (s, r = document) => r.querySelector(s);
function h(tag, at = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k);
  return e;
}
const IC = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', left: '<path d="M14.5 5.5L8 12l6.5 6.5"/>', right: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  down: '<path d="M5.5 9.5L12 16l6.5-6.5"/>', dl: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', print: '<path d="M7 8V4h10v4M7 17H4.5V9.5h15V17H17M7 14h10v6H7z"/>',
  side: '<rect x="3.5" y="4.5" width="17" height="15" rx="1"/><path d="M9.5 4.5v15"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', minus: '<path d="M6 12h12"/>', plus: '<path d="M6 12h12M12 6v12"/>',
};
const fill = (el, ...kids) => el.replaceChildren(...kids.flat(3).filter(k => k != null && k !== false));
const put = (el, ...kids) => (el.append(...kids.flat(3).filter(k => k != null && k !== false)), el);
const ic = n => h('span', { class: 'ic', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>` });
const store = { get: (k, d) => { try { return localStorage.getItem('qs-demo.' + k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('qs-demo.' + k, v); } catch {} } };
const nospace = v => String(v || '').replace(/\s+/g, '');
const norm = v => nospace(v).toLowerCase();
// 새 양식 PDF는 숫자가 사용자 영역 글자로 뽑힌다
const unPUA = t => t.replace(/[-]/g, c => String(c.charCodeAt(0) - 0xE071)).replace(//g, '.').replace(//g, ':').replace(//g, '·');
const plain = d => d.plain || (d.plain = d.text.map(unPUA));
const perLabel = p => !p ? '' : p.length > 4 ? `${p.slice(0, 4)}년 ${+p.slice(5, 7)}월` : `${p}년`;
const heatShow = heat => heat.replace(/\s*\(.*\)\s*$/, '');
// 26-301-BRK는 앞 번호로, F21-261208-01 같은 새 번호는 통째로 찾는다
const heatKey = heat => (heat.match(/^\d{2}-\d{3}/) || [heatShow(heat)])[0];

// 번호와 이름. 세 번째는 달리 부르는 말(찾기용), 네 번째는 빈 번호 사정
const REG = [
  ['QP', [
    ['QP-01', '품질매뉴얼·문서관리 운영절차서', '문서관리 품질매뉴얼'],
    ['QP-03', 'Pyrometry 운영절차서', '고온측정 파이로메트리 SAT TUS 열전대'],
    ['QP-04', '작업관리 운영절차서', '추적성'],
    ['QP-05', '재열처리 운영절차서', ''],
    ['QP-06', '인적자원관리 운영절차서', '자격 교육'],
    ['QP-07', '예방보전 운영절차서', '점검'],
    ['QP-08', '설비관리 절차서', '시설'],
    ['QP-09', '시편 추적성 운영절차서', '', { note: '2026-04-09 폐기. 내용은 QP-04 3장으로 옮겼어요.', tag: '폐기' }],
    ['QP-10', '시험실 운영절차서', ''],
    ['QP-11', '브리넬 경도시험 운영절차서', '경도'],
    ['QP-12', '부적합 및 시정조치 절차서', 'NCR'],
    ['QP-13', '급랭(소입수) 관리절차서', 'Quench 퀜치'],
  ]],
  ['CP', [
    ['CP-01', '관리계획서', 'Process Control Plan 컨트롤플랜'],
    ['WI', '작업표준서', '표준서'],
  ]],
  ['FM', [
    ['FM-01', '외부표준 보유목록', '규격'],
    ['FM-02', 'PO 검토대장', '계약 발주'],
    ['FM-03', 'Flow-Down 매트릭스', '', { note: '2026-04-09 폐기. FM-02 안에 항목으로 넣었어요.', tag: '폐기' }],
    ['FM-04', 'JOB AUDIT 기록지', '잡오딧 감사'],
    ['FM-05', '출고대장', '납품'],
    ['FM-06', '문서관리 통합대장', '문서 마스터 개정 이력'],
    ['FM-07', '자격관리 통합대장', '자격 인정서 교육 이수'],
    ['FM-08', '입고자재 식별·공정이동', '입고부품식별표 입고 공정이동전표'],
    ['FM-09', '예방보전 점검 통합양식', '일상점검 점검기준 연간계획'],
    ['FM-10', '교정 마스터 (열전대·기기·계측기)', '교정마스터 열전대 교정대장 FM-13 fm13'],
    ['FM-11', 'TUS Report', '온도균일성'],
    ['FM-12', 'SAT Report', '시스템정확도'],
    ['FM-13', '기기 교정 마스터', '', { note: 'FM-10 교정 마스터에 합쳐 한 권으로 내요.', tag: 'FM-10에 통합', to: 'FM-10', sheet: 'FM-13' }],
    ['FM-14', '작업기록지', '작업이력'],
    ['FM-15', '경도기 일일점검표', '경도기 사용전점검'],
    ['FM-16', '열처리 검사 성적서', '성적서'],
    ['FM-17', 'Quench Tank·교반기 점검표', '퀜치 급랭 일일점검'],
    ['FM-18', '치구·랙 관리대장', '치구 랙'],
    ['FM-19', '부적합 및 시정조치 통합 보고서', 'NCR'],
    ['FM-20', '특수공정 자격평가서', '자격평가 필기시험'],
    ['FM-21', '시설 관리대장', '설비 레이아웃'],
    ['FM-22', '공정 자주검사 기준·체크시트', '자주검사'],
    ['FM-23', '4M변경 관리기준·관리대장', '4M 변경'],
    ['FM-24', '품질목표·월별 경영보고', '경영보고 품질목표'],
    ['FM-25', '낙하품 관리기준·발생관리대장', '낙하품'],
    ['FM-26', '출하검사 기준서', '출하검사기준서 검사기준'],
    ['FM-27', '경도 추이도', '경도추이도'],
    ['FM-28', '부적합품 식별표 (HOLD TAG)', '홀드 태그'],
    ['FM-29', '재열처리 관리기준·관리대장', '재열처리'],
    ['FM-30', '시험검사 기록관리대장', ''],
    ['FM-31', 'Heat No 관리대장', '히트 넘버 LOT'],
    ['FM-32', '공정 중 식별표', '공정중'],
    ['FM-33', '교육훈련 실시 기록', '교육'],
  ]],
  ['EM', [
    ['EM-03', '특수공정 작업자 교육자료', '작업 교육'],
    ['EM-04', '검사자 교육자료', ''],
    ['EM-05', '신규 입사자 교육자료', '신입 안전'],
  ]],
];
const SECS = [['QP', 'QP', '절차서'], ['CP', 'CP · WI', '관리계획서와 작업표준서'], ['FM', 'FM', '양식과 기록'], ['EM', 'EM', '교육자료'], ['REF', '참고', '규격 · 인증서 · 가이드'], ['P', 'P', '현장 게시물']];
const LOT_STEPS = ['FM-02', 'FM-08', 'FM-14', 'FM-04', 'FM-16', 'FM-05'];

IC.expand = '<path d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15"/>';
const S = {
  idx: null, byId: {}, items: [], byCode: {}, q: '', kb: -1, year: 0, lotYear: '', lotSel: '', lmode: 'doc', more: {}, gone: '', steps: {},
  mat: store.get('mat', 'AL6061-T6'), recent: JSON.parse(store.get('recent', '[]')), panes: store.get('panes', ''),
};
const V = { d: null, pdf: null, sizes: [], pages: [], scale: 1, fit: 'auto', mult: 1, tok: 0, rt: 0, io: null, hl: '', heat: '', lot: null, page: 1, step: null };

// ───── 색인을 번호 순 대장으로 ─────
const nameBase = d => d.name.replace(/_?(AL6082-T6|AL6061-T6)/, '');
const pick = ds => ds.find(d => d.mat === S.mat) || ds.find(d => !d.mat) || ds[0];
function partLabel(it, d) {
  if (d.kind === '해설') return '쉬운 해설'; if (d.kind === '규격') return '원문'; if (d.kind === '게시물') return '';
  if (d.kind === '인증서') return d.title || d.title;
  const date = (d.name.match(/\d{4}-\d{2}-\d{2}/) || [''])[0];
  let t = d.name.replace(/^(FM|QP|EM|CP)-\d+_|^WI_/, '').replace(/_?(AL6082-T6|AL6061-T6)/, '').replace(/_?\d{4}-\d{2}-\d{2}/, '').replace(/_?빈양식/, '').replace(/_/g, ' ').trim();
  for (const base of [d.title, it.name]) { if (nospace(t) === nospace(base)) t = ''; else if (base && t.startsWith(base + ' ')) t = t.slice(base.length + 1); }
  if (t && nospace(it.name).endsWith(nospace(t))) t = '';
  if (d.kind === '빈양식') return (t ? t + ' ' : '') + '빈 양식';
  if (!t) return date || (it.code.startsWith('FM') ? '대장' : '본문');
  return t + (date ? '  ' + date : '');
}
function build() {
  const docs = S.idx.docs; for (const d of docs) { S.byId[d.id] = d; d.name = d.name.normalize('NFC'); d.title = (d.title || '').normalize('NFC'); }
  const add = (sec, code, name, alias = '', gone = null) => { const it = { sec, code, name, alias, gone, docs: [] }; S.items.push(it); S.byCode[code] ??= it; return it; };
  for (const [sec, rows] of REG) for (const r of rows) add(sec, ...r);
  for (const s of S.idx.stds || []) {
    const it = add('REF', s.code, `${s.title}`, s.title);
    for (const id of [s.id, s.easy]) { const d = S.byId[id]; if (d) { it.docs.push(d); d._it = it; } }
  }
  for (const c of [...new Set(docs.filter(d => d.kind === '인증서').map(d => d.code))]) add('REF', c, 'ISO 9001:2015 인증서', '인증');
  docs.filter(d => d.kind === '게시물').sort((a, b) => a.code.localeCompare(b.code)).forEach(d => add('P', d.code, d.title));
  for (const d of docs) {
    if (d._it) continue;
    const it = S.byCode[d.code] || S.byCode[d.fcode] || add('REF', d.kind === '통합' ? '가이드' : '참고', d.title);
    it.docs.push(d); d._it = it;
  }
  for (const it of S.items) {
    it.series = it.docs.filter(d => d.kind === '월별' || d.kind === '연도별').sort((a, b) => a.period.localeCompare(b.period));
    const rest = it.docs.filter(d => !it.series.includes(d)), groups = new Map();
    for (const d of rest) { const k = (d.kind === '빈양식' ? 'z|' : 'a|') + nameBase(d); if (!groups.has(k)) groups.set(k, { docs: [], blank: d.kind === '빈양식', date: (d.name.match(/\d{4}-\d{2}-\d{2}/) || [''])[0] }); groups.get(k).docs.push(d); }
    it.parts = [...groups.values()].map(g => ({ ...g, label: partLabel(it, g.docs[0]) }))
      .sort((a, b) => (a.blank - b.blank) || ((a.docs[0].kind === '부속') - (b.docs[0].kind === '부속')) || (!!a.date - !!b.date) || b.date.localeCompare(a.date));
    it.mats = [...new Set(it.docs.map(d => d.mat).filter(Boolean))].sort();
    it.hay = norm([it.code, it.code.replace('-', ''), it.name, it.alias, ...it.docs.map(d => d.title + ' ' + (d.sub || '')), ...it.parts.map(p => p.label)].join(' '));
  }
}
function defDoc(it) {
  if (it.series.length) { const last = it.series[it.series.length - 1].period; return pick(it.series.filter(d => d.period === last)); }
  return it.parts[0] ? pick(it.parts[0].docs) : null;
}
function monthDoc(it, month, year) {
  const mm = String(month).padStart(2, '0'), hits = it.series.filter(d => d.kind === '월별' && d.period.slice(5) === mm && (!year || +d.period.slice(0, 4) === year));
  if (!hits.length) return null; const last = hits[hits.length - 1].period; return pick(hits.filter(d => d.period === last));
}
// 문서 안의 장: 양식은 원본 시트, 절차서는 책갈피
function chapters(d) {
  const sh = ((S.idx.sheets || {})[d.code] || []).filter(s => s[1] === d.id && !s[3] && s[0] !== 'INDEX');
  if (d.code.startsWith('FM') && sh.length > 1) return sh.map(s => [0, s[0], s[2]]);
  let o = d.outline.filter(x => x[0] <= 1); if (d.pages < 2 || o.filter(x => x[0] === 0).length < 2) return [];
  // 맨 앞 책갈피가 표지 제목이면 「표지」 한 줄로 줄인다
  if (o[0][2] === 1 && !/^\d/.test(o[0][1])) { let i = 1; while (o[i] && o[i][0] === 1) i++; o = [[0, '표지', 1], ...o.slice(i)]; }
  return o;
}
const docSub = d => { const it = d._it; if (d.period && it.series.includes(d)) return (d.sub && !['월별', '연도별'].includes(d.sub) ? d.sub + ' ' : '') + perLabel(d.period); return it.parts.length > 1 || it.series.length ? partLabel(it, d) : ''; };


// ───── 아이콘과 상태 ─────
Object.assign(IC, {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', doc: '<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4M10 12.5h5M10 16h5"/>',
  list: '<path d="M9 7h10.5M9 12h10.5M9 17h10.5M4.8 7h.01M4.8 12h.01M4.8 17h.01"/>', shield: '<path d="M12 3.5l7 2.5v5.5c0 4.2-2.8 7.4-7 9-4.2-1.6-7-4.8-7-9V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>',
  spark: '<path d="M11 4l1.9 5.1L18 11l-5.1 1.9L11 18l-1.9-5.1L4 11l5.1-1.9z"/><path d="M18.5 15.5v4M16.5 17.5h4"/>', layers: '<path d="M12 4l8 4.5-8 4.5-8-4.5z"/><path d="M4 13l8 4.5 8-4.5"/>',
  box: '<path d="M4.5 8L12 4l7.5 4v8L12 20l-7.5-4z"/><path d="M4.5 8L12 12l7.5-4M12 12v8"/>', flame: '<path d="M12 3.5c.5 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5-.5-3 .2-6 1-8.5z"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5"/>', gauge: '<path d="M4.5 16a7.5 7.5 0 1 1 15 0"/><path d="M12 16l3.5-5M4.5 19.5h15"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', mic: '<rect x="9.5" y="3.5" width="5" height="10" rx="2.5"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3"/>',
  up: '<path d="M12 19V5.5M6 11l6-6 6 6"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
  grip: '<path d="M9 6.5h.01M15 6.5h.01M9 12h.01M15 12h.01M9 17.5h.01M15 17.5h.01"/>', play: '<path d="M8 5.5l10.5 6.5L8 18.5z"/>',
});
Object.assign(S, { sets: null, setI: +store.get('setI', 0) || 0, setPane: store.get('setPane', '1') === '1', setEdit: false, chatInp: null, chatFit: null });
Object.assign(V, { hls: [], hlGo: 0, set: null, zt: 0 });

// ───── 작은 부품 ─────
const day0 = () => { const n = NOW(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const dday = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Math.round((new Date(+m[1], m[2] - 1, +m[3]) - day0()) / 864e5) : null; };
const dtag = s => { const n = dday(s); return n == null ? null : h('span', { class: 'tag ' + (n >= 0 && n <= 60 ? 'amber' : 'gray') }, n >= 0 ? `D-${n}` : `${-n}일 지남`); };
const isOk = v => /PASS|합격/.test(v || '');
const okTag = v => isOk(v) ? h('span', { class: 'tag lime dot' }, '합격') : v ? h('span', { class: 'tag gray' }, v) : null;
const okTx = v => isOk(v) ? h('span', { class: 'oktx' }, '합격') : v ? h('span', { class: 'dimtx' }, v) : null;
const cic = (name, cls = '') => h('span', { class: 'cic ' + cls }, ic(name));
const card = (title, sub, right, ...body) => h('section', { class: 'card' }, h('div', { class: 'ch' }, h('h2', {}, title), sub ? h('p', {}, sub) : null, h('span', { class: 'sp' }), right), body);
const seg = (opts, cur, fn) => h('div', { class: 'seg' }, opts.map(([k, t]) => h('button', { class: k === cur ? 'on' : '', onclick: () => fn(k) }, t)));
const table = (heads, rows) => h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map(x => Array.isArray(x) ? h('th', { class: x[1] }, x[0]) : h('th', {}, x)))), h('tbody', {}, rows)));
const td = (cls, ...k) => h('td', { class: cls }, k);
const two = (t, s) => [h('span', { class: 't' }, t), s ? h('span', { class: 's' }, s) : null];
// 쪽 머리: 작은 머리말 위, 큰 제목 아래, 오른쪽에 조작
const head = (eb, title, ...right) => h('div', { class: 'ph' }, h('div', {}, h('div', { class: 'eb' }, eb), h('h1', {}, title)), h('span', { class: 'sp' }), right);
const short = m => (m || '').replace('-T6', '');
const firstLine = v => String(v || '').split('\n')[0].trim();
// 출고일: 대장에 납품일이 없으면 공정 이동의 출고 줄에서 읽는다
const shipDate = l => l['납품일자'] || ((l['이동'] || []).filter(m => /^출고\s*\(/.test(m['현재 공정'] || '')).pop() || {})['이동일자'] || '';
// 교육명: 괄호로 시작하는 둘째 줄만 보조 줄로 내린다
const eduName = v => { const ls = String(v || '').split('\n').map(x => x.trim()).filter(Boolean), i = ls.findIndex((x, k) => k && x.startsWith('(')); return i < 0 ? [ls.join(' '), ''] : [ls.slice(0, i).join(' '), ls.slice(i).join(' ').replace(/^\(|\)$/g, '')]; };
const STEP_NAME = { 'FM-02': '계약 검토', 'FM-08': '입고', 'FM-14': '작업', 'FM-04': 'JOB AUDIT', 'FM-16': '성적서', 'FM-05': '출고' };
// 단계 줄: 검정 동그라미에 라임 체크. 누르면 그 기록이 열린다
const stepper = (st, heat, cur) => h('div', { class: 'stepper' }, st.map(s => h('a', { class: 'stp' + (s.d === cur ? ' on' : ''), title: `${s.d.code} ${s.d._it.name} ${s.p}쪽`, onclick: () => openDoc(s.d, s.p, heat) }, h('i', {}, ic('check')), h('b', {}, STEP_NAME[s.d.code] || s.d.code), h('small', {}, s.d.code))));

// ───── 길 ─────
const go = hash => { if (location.hash === hash) route(); else location.hash = hash; };
const docHash = (d, p, heat, hls) => { const q = []; if (p > 1 || heat || hls?.length) q.push('p=' + (p || 1)); if (heat) q.push('h=' + encodeURIComponent(heat)); if (hls?.length) q.push('m=' + encodeURIComponent(hls.join('|'))); return `#/d/${d.id}` + (q.length ? '?' + q.join('&') : ''); };
const openDoc = (d, p, heat, hls) => d && go(docHash(d, p, heat, hls));
function openItem(it) {
  if (it.gone?.to) { const t = S.byCode[it.gone.to], d = defDoc(t), sh = ((S.idx.sheets || {})[t.code] || []).find(s => s[0].startsWith(it.gone.sheet)); return openDoc(S.byId[sh?.[1]] || d, sh?.[2] || 1); }
  const d = defDoc(it);
  if (!d) { S.gone = it.code; return go('#/docs'); }
  openDoc(d);
}
// 설비·사람 번호가 적힌 쪽을 찾아 형광펜과 함께 연다
function openAt(code, key) {
  for (const d of S.idx.docs.filter(d => d.code === code && d.kind !== '빈양식')) { const i = plain(d).findIndex(t => t.includes(key)); if (i >= 0) return openDoc(d, i + 1, '', [key]); }
  openItem(S.byCode[code]);
}
function leaveDoc() { V.tok++; V.d = null; V.pdf = null; V.io?.disconnect(); V.set = null; V.lot = null; document.body.classList.remove('open-l', 'open-r'); }
function route() {
  closePal();
  let hs = location.hash || '#/', m;
  if ((m = hs.match(/^#\/doc\/([0-9a-f]+)(?:\?(.*))?/))) { const q = new URLSearchParams(m[2] || ''); let hl = []; try { hl = JSON.parse(q.get('hl') || '[]'); } catch {}
    return location.replace(`#/d/${m[1]}?p=${+(q.get('p') || 1)}` + (hl.length ? '&m=' + encodeURIComponent(hl.join('|')) : '')); }
  if ((m = hs.match(/^#\/trace\/([^?]+)/))) { const ht = decodeURIComponent(m[1]); history.replaceState(null, '', '#/lots'); return openLot(ht); }
  if ((m = hs.match(/^#\/(list|cal|sets)\b/))) return location.replace(m[1] === 'sets' ? '#/audit' : hs.startsWith('#/list/post') ? '#/field' : '#/docs');
  if ((m = hs.match(/^#\/d\/([0-9a-f]+)(?:\?(.*))?/)) && S.byId[m[1]]) { const q = new URLSearchParams(m[2] || ''); return pageDoc(S.byId[m[1]], +(q.get('p') || 1), q.get('h') || '', (q.get('m') || '').split('|').filter(Boolean)); }
  if ((m = hs.match(/^#\/set\/(\d+)\/(\d+)(?:\?r=(\d+))?/))) return pageSet(+m[1], +m[2], +(m[3] || 0));
  leaveDoc();
  if ((m = hs.match(/^#\/audit(?:\/(\d+))?$/))) return pageAudit(m[1] != null ? +m[1] : S.setI);
  ({ '#/docs': pageDocs, '#/lots': pageLots, '#/eq': pageEq, '#/hr': pageHr, '#/field': pageField }[hs] || pageHome)();
  chatCtx();
}
const still = fn => { const y = $('#page').scrollTop; document.body.classList.add('still'); fn(); $('#page').scrollTop = y; setTimeout(() => document.body.classList.remove('still'), 60); };
function setPage(pg, nav, title, ...kids) {
  document.body.dataset.pg = pg; document.title = title; drawTop(nav);
  const P = $('#page'); fill(P, h('div', { class: 'wrap' }, kids)); P.scrollTop = 0;
}

// ───── 위 줄과 찾기 ─────
const NAV = [['home', '#/', '홈'], ['docs', '#/docs', '문서'], ['lots', '#/lots', 'LOT'], ['eq', '#/eq', '설비와 교정'], ['hr', '#/hr', '사람'], ['field', '#/field', '현장'], ['audit', '#/audit', '심사']];
function drawTop(cur) {
  fill($('#nav'), NAV.map(([k, href, t]) => h('a', { href, class: k === cur ? 'on' : '' }, t)));
  fill($('#built'), ic('info'), '예시 자료');
}
function mark(text, words) {
  const ws = (words || []).filter(w => w && !/^\d{1,2}$/.test(w)).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); if (!ws.length) return [text];
  return String(text).split(new RegExp('(' + ws.join('|') + ')', 'i')).map((t, i) => i % 2 ? h('mark', {}, t) : t);
}
function lastMeta(it) {
  if (it.gone) return it.gone.tag; if (!it.series.length) return '';
  const p = it.series[it.series.length - 1].period, y = String(NOW().getFullYear());
  return p.length > 4 ? (p.startsWith(y) ? `${+p.slice(5)}월` : p) : p;
}
const lotsByDate = () => [...S.idx.lots].sort((a, b) => (b['작업 시작'] || '').localeCompare(a['작업 시작'] || ''));
function lotSteps(heat) {
  if (S.steps[heat]) return S.steps[heat];
  const k = heatKey(heat), out = [];
  for (const code of LOT_STEPS) {
    const hits = S.idx.docs.filter(d => d.code === code && d.kind !== '빈양식').flatMap(d => plain(d).map((t, i) => t.includes(k) ? { d, p: i + 1 } : null).filter(Boolean));
    let best = hits.find(x => x.d.kind === '월별') || hits[0];
    // 성적서에 Heat No가 없던 때의 것은 납품일과 재질로 잇는다
    if (!best && code === 'FM-16') { const l = S.idx.lots.find(x => x['Heat No'] === heat), sd = l && shipDate(l), d = sd && S.idx.docs.find(d => d.code === code && d.kind !== '빈양식' && d.name.includes(sd) && (!d.mat || d.mat === l['재질'])); if (d) best = { d, p: 1 }; }
    if (best) out.push(best);
  }
  return S.steps[heat] = out;
}
function openLot(heat) { const st = lotSteps(heat), s = st.find(x => x.d.code === 'FM-14') || st[0]; if (s) openDoc(s.d, s.p, heat); else go('#/lots'); }

const CODE_RE = /^(qp?|fm?|em?|cp?|wi?|p)?[-\s]?0*(\d{1,2})$/, PRE = { q: 'QP', f: 'FM', e: 'EM', c: 'CP', w: 'WI', p: 'P' };
function parseQ(q) {
  const toks = q.trim().toLowerCase().split(/\s+/).filter(Boolean), words = []; let month = 0, year = 0;
  toks.forEach((t, i) => { let m;
    if ((m = t.match(/^(\d{1,2})월$/)) && +m[1] >= 1 && +m[1] <= 12) month = +m[1];
    else if ((m = t.match(/^(20\d\d)년?$/))) year = +m[1];
    else if (i > 0 && !month && /^\d{1,2}$/.test(t) && +t >= 1 && +t <= 12) month = +t;
    else words.push(t); });
  return { words, month, year };
}
function itemHit(it, w) {
  const m = w.match(CODE_RE), im = it.code.match(/^([A-Z]+)-?(\d+)$/);
  if (m && im && (!m[1] || im[1] === PRE[m[1][0]]) && +im[2] === +m[2]) return 3;
  if (m && m[1]) return 0; // 머리글자와 번호를 쳤으면 번호로만 찾는다
  if (/^\d{1,2}$/.test(w)) return 0; // 숫자만 치면 번호로만 찾는다
  const k = w.replace(/[\s]/g, '');
  return norm(it.code).startsWith(k) || norm(it.code).replace('-', '').startsWith(k) ? 2 : it.hay.includes(k) ? 1 : 0;
}
const prow = (cls, code, name, meta, fn) => { const r = h('div', { class: 'prow ' + cls, onclick: () => { clearFind(); fn(); } }, h('span', { class: 'c' }, code), h('span', { class: 'n' }, name), h('span', { class: 'm' }, meta || '')); r.addEventListener('mousedown', e => e.preventDefault()); return r; };
function results() {
  const { words, month, year } = parseQ(S.q), out = [], tw = words.filter(w => !CODE_RE.test(w)), q = S.q.trim();
  const sec = (t, n) => out.push(h('div', { class: 'pg' }, h('span', {}, t), h('span', {}, n)));
  let n = 0; const add = (...a) => { out.push(prow(...a)); n++; };
  const its = S.items.map((it, i) => ({ it, i, s: words.length ? Math.min(...words.map(w => itemHit(it, w))) : month && it.series.some(d => d.kind === '월별') ? 1 : 0 }))
    .filter(x => x.s > 0).sort((a, b) => (!!a.it.gone - !!b.it.gone) || b.s - a.s || a.i - b.i);
  if (its.length) sec('문서', its.length);
  for (const { it } of its.slice(0, 30)) {
    const md = month ? monthDoc(it, month, year) : null;
    add(it.gone ? 'gone' : '', it.code, mark(it.name, tw), it.gone ? it.gone.tag : month && it.series.some(d => d.kind === '월별') ? (md ? perLabel(md.period) : `${month}월 기록 없음`) : lastMeta(it), () => md ? openDoc(md) : openItem(it));
  }
  if (tw.length) {
    const all = words.map(w => w.replace(/\s/g, '')), lots = lotsByDate().filter(l => { const s = norm([l['Heat No'], l['기록번호'], l['부품명'], l['고객사'], l['작업 시작']].join(' ')); return all.every(w => s.includes(w)); });
    if (lots.length) sec('LOT', lots.length);
    for (const l of lots.slice(0, 6)) add('lot', mark(heatShow(l['Heat No']), all), l['부품명'] || l['고객사'] || '', (l['작업 시작'] || '').slice(0, 10), () => openLot(l['Heat No']));
    const sheets = []; for (const [code, arr] of Object.entries(S.idx.sheets || {})) for (const s of arr) if (S.byId[s[1]] && s[3] !== '달별 시트' && tw.every(w => norm(s[0]).includes(w))) sheets.push([code, s]);
    if (sheets.length) sec('기록 시트', sheets.length);
    for (const [code, s] of sheets.slice(0, 8)) add('', code, mark(s[0], tw), s[2] + '쪽', () => openDoc(S.byId[s[1]], s[2]));
    const cl = []; for (const it of S.items) { if (!['QP', 'CP', 'EM'].includes(it.sec)) continue; for (const p of it.parts) { const d = pick(p.docs); for (const [, t, pg] of d.outline) if (tw.every(w => norm(t).includes(w))) cl.push([it, d, t, pg]); } }
    if (cl.length) sec('조항', cl.length);
    for (const [it, d, t, pg] of cl.slice(0, 12)) add('', it.code, mark(t, tw), pg + '쪽', () => openDoc(d, pg));
  }
  if (!n) out.push(h('div', { class: 'pnone' }, h('b', {}, '번호나 이름으로는 맞는 문서가 없어요'), '번호는 9, fm9, q3처럼, 이름은 일부만 쳐도 돼요. 문장으로 물을 때는 앤디에게 넘기세요.'));
  // 문장으로 물은 말은 앤디에게 넘긴다
  if (q.length >= 2) { sec('앤디', ''); out.push(prow('ask', [ic('spark'), '앤디'], `「${q}」 물어보기`, n ? 'Tab' : '', () => ask(q))); }
  return out;
}
const TIP = '<b>9</b>FM-09 &nbsp;·&nbsp; <b>q3</b>QP-03 &nbsp;·&nbsp; <b>9 11</b>FM-09 11월 기록<br><b>일상점검</b>이름 일부 &nbsp;·&nbsp; <b>26-301</b>LOT &nbsp;·&nbsp; <b>Tab</b>앤디에게 묻기';
function drawPal() {
  const box = $('#pal'), f = $('#find').getBoundingClientRect(), q = S.q.trim();
  box.style.top = f.bottom + 10 + 'px'; box.style.left = Math.max(8, Math.min(f.left, innerWidth - box.offsetWidth - 8)) + 'px';
  if (q) fill(box, results());
  else { const rec = S.recent.map(r => [S.byId[r.id], r.p]).filter(x => x[0]).slice(0, 6);
    fill(box, rec.length ? h('div', { class: 'pg' }, h('span', {}, '최근 본 문서')) : null, rec.map(([d, p]) => prow('', d._it.code, [d._it.name, docSub(d) ? h('small', {}, docSub(d)) : null], '', () => openDoc(d, p))), h('div', { class: 'ptip', html: TIP })); }
  box.classList.add('on'); box.scrollTop = 0;
  box.style.left = Math.max(8, Math.min(f.left, innerWidth - box.offsetWidth - 8)) + 'px';
  S.kb = q && box.querySelector('.prow') ? 0 : -1; if (S.kb === 0) box.querySelector('.prow').classList.add('kb');
}
function closePal() { $('#pal').classList.remove('on'); }
function clearFind() { S.q = ''; const i = $('#find input'); i.value = ''; i.blur(); closePal(); }
function setupFind() {
  const inp = h('input', { type: 'text', placeholder: innerWidth <= 760 ? '찾기' : '번호나 이름으로 찾기', 'aria-label': '번호나 이름으로 찾기', autocomplete: 'off', spellcheck: 'false' });
  put($('#find'), ic('search'), inp, h('kbd', {}, '/'));
  inp.addEventListener('input', () => { S.q = inp.value; drawPal(); });
  inp.addEventListener('focus', drawPal);
  inp.addEventListener('blur', () => setTimeout(closePal, 120));
  inp.addEventListener('keydown', e => {
    const rows = [...document.querySelectorAll('#pal .prow')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!rows.length) return; rows[S.kb]?.classList.remove('kb'); S.kb = (S.kb + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; rows[S.kb].classList.add('kb'); rows[S.kb].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); (rows[S.kb] || (S.q.trim() ? rows[0] : null))?.click(); }
    else if (e.key === 'Tab' && S.q.trim().length >= 2) { e.preventDefault(); const q = S.q.trim(); clearFind(); ask(q); }
    else if (e.key === 'Escape') clearFind();
  });
}

// ───── 홈 ─────
// TUS·SAT 다음 차례는 지난 기록 간격으로 본 달이다
function nextPyro(code) {
  const ds = (S.idx.pyro || {})[code] || [], ses = ds.filter((x, i) => !i || dday(x) - dday(ds[i - 1]) > 20); if (ses.length < 2) return null;
  const a = new Date(ses[ses.length - 2]), b = new Date(ses[ses.length - 1]), gap = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(), nx = new Date(b.getFullYear(), b.getMonth() + gap, 1), t = day0(), sameY = nx.getFullYear() === t.getFullYear();
  return { last: ses[ses.length - 1], key: `${nx.getFullYear()}-${String(nx.getMonth() + 1).padStart(2, '0')}-00`, now: sameY && nx.getMonth() === t.getMonth(), label: sameY ? `${nx.getMonth() + 1}월` : `${nx.getFullYear()}년 ${nx.getMonth() + 1}월` };
}
const soonest = (rows, key) => (rows || []).map(r => String(r[key] || '').slice(0, 10)).filter(x => dday(x) != null && dday(x) >= 0).sort()[0];
// 홈: 가운데 칸(이전 LOT)이 혼자 길게 튀어나오지 않게, 옆 칸 높이에 들어가는 줄까지만 보인다
function fitHome() {
  const hm = $('.home'); if (!hm) return;
  const [a, b, c] = hm.children, rows = [...b.querySelectorAll('.lis .li')];
  rows.forEach(r => r.style.display = '');
  const n = getComputedStyle(hm).gridTemplateColumns.split(' ').length; if (n < 2) return;
  hm.style.alignItems = 'start';
  const H = Math.max(a.offsetHeight, n === 3 ? c.offsetHeight : 0);
  for (let i = rows.length - 1; i >= 2 && b.offsetHeight > H + 1; i--) rows[i].style.display = 'none';
  hm.style.alignItems = '';
}
function countUp() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.querySelectorAll('[data-n]').forEach(el => { const n = +el.dataset.n, t0 = performance.now(); if (!(n > 1)) return;
    const f = t => { const k = Math.min(1, (t - t0) / 800); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
    el.textContent = 0; requestAnimationFrame(f); });
}
function pageHome() {
  const now = NOW(), ty = now.getFullYear(), tm = now.getMonth() + 1, ym = `${ty}-${String(tm).padStart(2, '0')}`;
  const L = lotsByDate(), years = [...new Set(L.map(l => +(l['작업 시작'] || '').slice(0, 4)))].filter(Boolean).sort(), y = S.year || years[years.length - 1], nowM = ty === y ? tm : 0;
  const lots = L.filter(l => (l['작업 시작'] || '').startsWith(String(y))), pass = lots.filter(l => isOk(l['최종 판정'])).length, qty = lots.reduce((a, l) => a + (+l['수량'] || 0), 0);
  const counts = Array.from({ length: 12 }, (_, i) => lots.filter(l => l['작업 시작'].startsWith(`${y}-${String(i + 1).padStart(2, '0')}`)).length), max = Math.max(1, ...counts);
  // 라임 카드의 막대: 부품 계열별 건수. 넷째부터는 「그 밖」으로 묶는다
  const fam = l => String(l['부품명'] || l['고객 품번'] || '').trim().split(/\s+/)[0] || '그 밖', fams0 = [...new Set(lots.map(fam))].map(k => [k, lots.filter(l => fam(l) === k).length]).sort((a, b) => b[1] - a[1]);
  const mats = fams0.length > 4 ? [...fams0.slice(0, 3), ['그 밖', fams0.slice(3).reduce((a, x) => a + x[1], 0)]] : fams0;
  // 주인공: 가장 최근 LOT 하나. 큰 번호, 판정, 값 타일, 기록 단계
  const l0 = L[0], heat0 = l0 && l0['Heat No'], st0 = l0 ? lotSteps(heat0) : [];
  const tile = (icn, cls, label, val) => val ? h('div', { class: 'tile' }, cic(icn, cls), h('div', {}, h('span', {}, label), h('b', { title: val }, val))) : null;
  const hero = l0 ? h('section', { class: 'card hero' },
    h('div', { class: 'hh' }, h('span', { class: 'tag gray' }, `${ty}년 ${tm}월 ${now.getDate()}일 ${'일월화수목금토'[now.getDay()]}요일`), h('span', { class: 'sp' }), h('a', { class: 'ul', href: '#/lots' }, `LOT ${L.length}건 전체`)),
    h('div', { class: 'hb' },
      h('div', { class: 'ht' }, h('div', { class: 'eb' }, `최근 LOT · ${[l0['작업 시작'], l0['작업 종료']].filter(Boolean).join(' ~ ')}`), h('h1', { class: 'disp' }, heatShow(heat0)), h('p', { class: 'lead' }, [l0['부품명'] || l0['고객 품번'], l0['고객사']].filter(Boolean).join(' · '))),
      h('div', { class: 'verdict' + (isOk(l0['최종 판정']) ? '' : ' no') }, h('span', {}, '최종 판정'), h('b', {}, isOk(l0['최종 판정']) ? '합격' : l0['최종 판정'] || '-'), shipDate(l0) ? h('small', {}, `출고 ${shipDate(l0)}`) : null)),
    h('div', { class: 'tiles' }, tile('layers', 'lime', '재질', l0['재질']), tile('box', 'blue', '수량', l0['수량'] && (+l0['수량']).toLocaleString() + ' EA'), tile('flame', 'red', '용체화 · 시효', [l0['SHT 박스로'], l0['Aging 박스로']].filter(Boolean).join(' · ')), tile('user', '', '작업자', l0['작업자'])),
    st0.length ? stepper(st0, heat0) : null,
    h('div', { class: 'tool' }, h('button', { class: 'btn', onclick: () => openLot(heat0) }, ic('doc'), '작업기록 열기'), h('a', { class: 'tbtn', onclick: () => { S.lotSel = heat0; go('#/lots'); } }, ic('list'), '공정 이동 보기'), h('a', { class: 'tbtn', href: '#/audit' }, ic('shield'), '심사 세트'))) : null;
  // 검정 카드: 다음 차례. 가까운 것부터
  const e = S.idx.eq || {}, ppl = (S.idx.hr || {}).ppl || [], cal = soonest(e.ins, '다음 교정 예정일'), tcd = soonest(e.tc, '다음 교체 예정일'), exp = soonest(ppl, '만료일'), sat = nextPyro('FM-12'), tus = nextPyro('FM-11');
  const nexts = [
    sat && { k: sat.key, t: 'SAT', icn: 'gauge', code: 'FM-12', s: `지난 시험 ${sat.last}`, d: sat.label, hot: sat.now, fn: () => openItem(S.byCode['FM-12']) },
    tus && { k: tus.key, t: 'TUS', icn: 'flame', code: 'FM-11', s: `지난 시험 ${tus.last}`, d: tus.label, hot: tus.now, fn: () => openItem(S.byCode['FM-11']) },
    cal && { k: cal, t: '계측기 교정', icn: 'cal', s: `${cal} · ${(e.ins || []).filter(r => String(r['다음 교정 예정일']).startsWith(cal)).length}대`, d: `D-${dday(cal)}`, fn: () => go('#/eq') },
    tcd && { k: tcd, t: '열전대 교체', icn: 'cal', s: `${tcd} · ${(e.tc || []).filter(r => String(r['다음 교체 예정일']).startsWith(tcd)).length}개`, d: `D-${dday(tcd)}`, fn: () => go('#/eq') },
    exp && { k: exp, t: '자격 만료', icn: 'user', s: `${exp} · ${ppl.filter(p => p['만료일'] === exp).map(p => nospace(p['성명'])).join(', ')}`, d: `D-${dday(exp)}`, fn: () => go('#/hr') },
  ].filter(Boolean).sort((a, b) => a.k.localeCompare(b.k)), hot = nexts.filter(n => n.hot);
  const nx = h('section', { class: 'card dark nxc' },
    h('div', { class: 'ch' }, h('h2', {}, '다음 차례'), h('span', { class: 'sp' }), hot.length ? h('span', { class: 'chip' }, ic('cal'), `이번 달 ${hot.map(n => n.t).join(' · ')}`) : null),
    h('div', { class: 'nxs' }, nexts.map(n => h('div', { class: 'nx' + (n.hot ? ' hot' : ''), onclick: n.fn }, cic(n.icn), h('div', {}, h('b', {}, n.t), h('span', {}, n.s)), h('em', {}, n.hot ? '이번 달' : n.d)))),
    h('div', { class: 'acts' }, hot[0] ? h('button', { class: 'btn lime', onclick: hot[0].fn }, ic('doc'), `${hot[0].code} 열기`) : null, h('a', { class: 'btn out', href: '#/eq' }, '설비와 교정')));
  // 라임 카드: 올해 LOT
  const yc = h('section', { class: 'card lime yc' },
    h('div', { class: 'ch' }, h('h2', {}, `${y}년 LOT`), h('span', { class: 'sp' }), lots.length ? h('span', { class: 'chip' }, pass === lots.length ? '모두 합격' : `합격 ${pass}건`) : null),
    h('div', { class: 'big' }, h('b', { 'data-n': lots.length }, lots.length), h('span', {}, `건 · ${qty.toLocaleString()} EA`)),
    h('div', { class: 'pbar' }, mats.map(([, n], i) => h('i', { class: 'p' + i, style: `flex:${n}` }))),
    h('div', { class: 'lg' }, mats.map(([k, n], i) => h('div', {}, h('i', { class: 'p' + i }), k, h('b', {}, n)))));
  const bars = h('section', { class: 'card' }, h('div', { class: 'ch' }, h('h2', {}, '달별 LOT'), h('span', { class: 'sp' }), years.length > 1 ? seg(years.map(v => [v, v + '년']), y, v => { S.year = v; still(pageHome); }) : null),
    h('div', { class: 'barsw' },
      h('div', { class: 'bars' }, counts.map((c, i) => h('div', { title: `${i + 1}월 ${c}건` }, c ? h('b', {}, c) : null, h('i', { class: c ? (i + 1 === nowM ? 'now' : '') : 'z', style: `height:${c ? (c / max * 7.4).toFixed(2) + 'rem' : '.45rem'};animation-delay:${i * 35}ms` })))),
      h('div', { class: 'mons' }, counts.map((_, i) => h('span', { class: i + 1 === nowM ? 'now' : '' }, `${i + 1}월`)))));
  // 기록 양식: 가장 최근에 쓴 것부터 여섯
  const pyro = S.idx.pyro || {}, lastOf = it => (pyro[it.code] || []).slice(-1)[0] || it.series[it.series.length - 1].period;
  const recs = S.items.filter(it => it.series.length).sort((a, b) => lastOf(b).localeCompare(lastOf(a))).slice(0, 6);
  const recRow = it => { const v = lastOf(it), cur = v.startsWith(ym);
    return h('div', { class: 'li', title: `${it.code} ${it.name}`, onclick: () => openItem(it) }, cic('doc', cur ? 'lime' : ''), h('div', { class: 'tx' }, h('b', {}, it.name), h('span', {}, it.code)), cur ? h('span', { class: 'tag lime' }, v.length > 7 ? `${+v.slice(5, 7)}월 ${+v.slice(8)}일` : '이번 달') : h('span', { class: 'm' }, v.length > 7 ? `${+v.slice(5, 7)}월 ${+v.slice(8)}일` : perLabel(v))); };
  const set0 = sets()[S.setI] || sets()[0];
  setPage('home', 'home', BRAND,
    h('div', { class: 'home' },
      h('div', { class: 'col' }, hero, bars),
      h('div', { class: 'col' }, nx, card('이전 LOT', '', h('a', { class: 'ul', href: '#/lots' }, '전체'), h('div', { class: 'lis' }, L.slice(1, 7).map(l => h('div', { class: 'li', onclick: () => openLot(l['Heat No']) }, h('div', { class: 'tx' }, h('b', {}, heatShow(l['Heat No'])), h('span', {}, [l['부품명'] || l['고객사'], l['작업 시작']].filter(Boolean).join(' · '))), okTx(l['최종 판정'])))))),
      h('div', { class: 'col' }, yc, h('section', { class: 'card' }, h('div', { class: 'ch' }, h('h2', {}, '기록'), h('p', {}, '최근에 쓴 순'), h('span', { class: 'sp' }), h('a', { class: 'ul', href: '#/docs' }, '문서 전체')), h('div', { class: 'lis' }, recs.map(recRow)),
        set0 ? h('a', { class: 'blink', href: '#/audit' }, cic('shield'), h('div', {}, h('span', {}, '심사 세트'), h('b', {}, `${set0.name} · ${set0.steps.length}문항`)), ic('right')) : null))));
  countUp(); fitHome(); document.fonts?.ready.then(fitHome);
}

// ───── 문서: 번호 대장을 한 화면에 ─────
function itemSub(it) {
  if (it._sub != null) return it._sub;
  if (it.gone) return it._sub = it.gone.note;
  if (!it.code.startsWith('FM')) return it._sub = '';
  const names = [...new Set([...it.series.map(x => x.sub).filter(x => x && !['월별', '연도별'].includes(x)), ...it.parts.filter(p => !p.blank).map(p => p.label.replace(/\s+\d{4}-\d\d-\d\d.*$/, '').replace(/\s*(AL6082|AL6061).*$/, '').replace(/\s+20\d\d$/, ''))])].filter(x => x && !/^(대장|본문|기록|\d{4}-)/.test(x));
  return it._sub = names.slice(0, 3).join(', ');
}
function pageDocs() {
  const live = its => its.filter(i => !i.gone && i.docs.length).length, now = NOW(), ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const meta = it => { if (it.gone) return h('span', { class: 'm' }, it.gone.tag); const d = defDoc(it), cur = it.series.some(x => x.period === ym);
    return h('span', { class: 'm' + (cur ? ' cur' : '') }, it.series.length ? lastMeta(it) : d ? d.pages + '쪽' : ''); };
  const row = it => h('div', { class: 'gr' + (it.gone ? ' gone' : ''), 'data-code': it.code, title: [it.code, it.name, itemSub(it)].filter(Boolean).join(' · '), onclick: () => it.gone && !it.gone.to ? null : openItem(it) },
    h('span', { class: 'c' }, it.code), h('span', { class: 'n' }, it.name, itemSub(it) ? h('small', {}, itemSub(it)) : null), meta(it));
  const sect = (sec, cls = '') => { const [, pre, label] = SECS.find(s => s[0] === sec), its = S.items.filter(i => i.sec === sec);
    return h('section', { class: 'card reg ' + cls }, h('div', { class: 'rh' }, h('b', {}, pre), h('span', {}, label), h('i', { class: 'tag gray' }, live(its) + '종')), h('div', { class: 'rb' }, its.map(row))); };
  const rec = S.recent.map(r => [S.byId[r.id], r.p]).filter(x => x[0]).slice(0, 4);
  setPage('docs', 'docs', '문서 · ' + BRAND,
    head(`현행 ${live(S.items)}종 · 빈 번호 ${S.items.filter(i => i.gone).length}`, '문서',
      rec.length ? h('div', { class: 'recent' }, rec.map(([d, p]) => h('a', { title: `${d._it.code} ${d._it.name} ${docSub(d)}`, onclick: () => openDoc(d, p) }, h('b', {}, d._it.code), docSub(d) || d._it.name))) : null,
      seg([['AL6061-T6', 'AL6061'], ['AL6082-T6', 'AL6082']], S.mat, k => { S.mat = k; store.set('mat', k); still(pageDocs); })),
    h('div', { class: 'regs' }, h('div', { class: 'col' }, sect('QP'), sect('CP'), sect('EM')), h('div', { class: 'col' }, sect('FM', 'c2'), sect('REF', 'c2 wide')), sect('P', 'c3 span')));
  if (S.gone) { const r = document.querySelector(`.gr[data-code="${S.gone}"]`); S.gone = ''; if (r) { r.classList.add('flash'); r.scrollIntoView({ block: 'center' }); setTimeout(() => r.classList.remove('flash'), 1800); } }
}

// ───── LOT: 목록 옆에 고른 LOT ─────
function lotPanel(l) {
  const heat = l['Heat No'], st = lotSteps(heat);
  const kv = [['고객사', l['고객사']], ['수량', l['수량'] && (+l['수량']).toLocaleString() + ' EA'], ['작업', [l['작업 시작'], l['작업 종료']].filter(Boolean).join(' ~ ')], ['용체화 · 시효', [l['SHT 박스로'], l['Aging 박스로']].filter(Boolean).join(' · ')], ['작업자', l['작업자']], ['치구', l['치구']], ['표준서', l['작업표준서']], ['출고', shipDate(l)]].filter(x => x[1]);
  return [
    h('section', { class: 'card lime lhead' },
      h('div', { class: 'hh' }, h('span', { class: 'tag glass' }, l['재질'] || 'LOT'), h('span', { class: 'sp' }), isOk(l['최종 판정']) ? h('span', { class: 'tag black dot' }, '합격') : okTag(l['최종 판정'])),
      h('h2', {}, heatShow(heat)), h('p', {}, [l['부품명'] || l['고객 품번'], l['고객사']].filter(Boolean).join(' · ')),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => openLot(heat) }, ic('doc'), '작업기록 열기'))),
    h('section', { class: 'card lbody' },
      h('div', { class: 'kv' }, kv.flatMap(([a, b]) => [h('span', {}, a), h('b', {}, b)])),
      st.length ? [h('div', { class: 'lab' }, '기록'), h('div', { class: 'chain' }, st.map((s, i) => h('div', { class: 'rr', onclick: () => openDoc(s.d, s.p, heat) }, h('i', {}, i + 1), h('b', {}, s.d.code), h('span', { class: 'n' }, STEP_NAME[s.d.code] || s.d._it.name), h('span', { class: 'm' }, s.p + '쪽'))))] : null,
      (l['이동'] || []).length ? [h('div', { class: 'lab' }, '공정 이동'), h('div', { class: 'tl' }, l['이동'].map(m => h('div', {}, h('b', {}, m['현재 공정'] || ''), h('span', {}, [m['이동일자'], m['이동 시각'], m['수령자']].filter(Boolean).join(' · ')))))] : null)];
}
function pageLots() {
  const all = lotsByDate(), years = [...new Set(all.map(l => (l['작업 시작'] || '').slice(0, 4)))].filter(Boolean), y = S.lotYear, ls = all.filter(l => !y || (l['작업 시작'] || '').startsWith(y));
  const qty = ls.reduce((a, l) => a + (+l['수량'] || 0), 0), pass = ls.filter(l => isOk(l['최종 판정'])).length;
  const side = h('aside', { class: 'lotp' }), pickLot = (l, tr) => { S.lotSel = l['Heat No']; document.querySelectorAll('tr.on').forEach(x => x.classList.remove('on')); tr?.classList.add('on'); fill(side, lotPanel(l)); side.scrollTop = 0; if (innerWidth <= 1180) side.scrollIntoView({ behavior: 'smooth' }); };
  const sel = ls.find(l => l['Heat No'] === S.lotSel) || ls[0];
  setPage('lots', 'lots', 'LOT · ' + BRAND,
    head(`${ls.length}건 · ${qty.toLocaleString()} EA · ${pass === ls.length ? '모두 합격' : `합격 ${pass}건`}`, 'LOT',
      seg([['', '전체'], ...years.map(v => [v, v + '년'])], y, k => { S.lotYear = k; still(pageLots); })),
    h('div', { class: 'g2 lots' },
      h('section', { class: 'card', style: 'padding-top:.7rem' }, table(['Heat No', '부품', '재질', '작업', ['수량', 'r'], '출고', '판정'], ls.map(l => { const tr = h('tr', { class: l === sel ? 'on' : '', onclick: () => pickLot(l, tr), ondblclick: () => openLot(l['Heat No']) },
        td('c', heatShow(l['Heat No'])), td('', l['부품명'] || l['고객 품번'] || l['고객사']), td('dim', short(l['재질'])),
        td('num', l['작업 시작']), td('num r', (+l['수량'] || 0).toLocaleString()), td('dim', shipDate(l)), td('fit', okTx(l['최종 판정']))); return tr; }))),
      side));
  if (sel) fill(side, lotPanel(sel));
}

// ───── 설비와 교정 ─────
function pageEq() {
  const e = S.idx.eq || {}, ins = e.ins || [], tc = e.tc || [], fac = e.fac || [], st = v => /정상|운영 중/.test(v) ? h('span', { class: 'oktx' }, firstLine(v)) : h('span', { class: 'dimtx' }, firstLine(v));
  const next = soonest(ins, '다음 교정 예정일'), tnext = soonest(tc, '다음 교체 예정일'), tus = ((S.idx.pyro || {})['FM-11'] || []).slice(-1)[0], sat = ((S.idx.pyro || {})['FM-12'] || []).slice(-1)[0], nt = nextPyro('FM-11'), ns = nextPyro('FM-12');
  const md = v => `${+v.slice(5, 7)}월 ${+v.slice(8)}일`;
  // 숫자 카드 넷: 이번 달 차례는 검정, 가장 가까운 날짜는 라임
  const near = [next, tnext].filter(Boolean).sort()[0];
  const stat = (icn, label, value, sub, cls, tag, fn) => h('section', { class: 'card stat ' + cls, onclick: fn }, h('div', { class: 'hh' }, cic(icn), h('span', { class: 't' }, label), h('span', { class: 'sp' }), tag ? h('span', { class: 'chip' }, tag) : null), h('b', {}, value), h('small', {}, sub || ''));
  setPage('eq', 'eq', '설비와 교정 · ' + BRAND,
    head(`시설 ${fac.length}곳 · 계측기 ${ins.length}대 · 열전대 ${tc.length}개`, '설비와 교정'),
    h('div', { class: 'stats' },
      stat('cal', '계측기 교정', next ? `D-${dday(next)}` : '-', next ? `다음 교정 ${next}` : '', next && next === near ? 'lime' : '', '', () => openItem(S.byCode['FM-10'])),
      stat('cal', '열전대 교체', tnext ? `D-${dday(tnext)}` : '-', tnext ? `다음 교체 ${tnext}` : '', tnext && tnext === near && next !== near ? 'lime' : '', '', () => openItem(S.byCode['FM-10'])),
      stat('flame', '최근 TUS', tus ? md(tus) : '-', nt ? `다음 차례 ${nt.label}` : '', nt?.now ? 'dark' : '', nt?.now ? '이번 달' : '', () => openItem(S.byCode['FM-11'])),
      stat('gauge', '최근 SAT', sat ? md(sat) : '-', ns ? `다음 차례 ${ns.label}` : '', ns?.now ? 'dark' : '', ns?.now ? '이번 달' : '', () => openItem(S.byCode['FM-12']))),
    h('div', { class: 'g11' },
      h('div', { class: 'col' },
        card('계측기', 'FM-10', h('a', { class: 'ul', onclick: () => openItem(S.byCode['FM-10']) }, '교정 마스터'), table(['번호', '장비', '쓰는 곳', '마지막 교정', '다음 교정', '상태'], ins.map(r => h('tr', { onclick: () => openAt('FM-10', r['기록번호']) },
          td('c', r['기록번호']), td('', two(r['장비명'].split(',')[0], r['종류'])), td('', firstLine(r['적용 로 ID'])), td('dim', r['마지막 교정일']), td('num', firstLine(r['다음 교정 예정일']).slice(0, 10).trim()), td('fit', st(r['상태'])))))),
        card('열전대', 'FM-10', null, table(['번호', '쓰임', '로', '최초 교정', '다음 교체', '상태'], tc.map(r => h('tr', { onclick: () => openAt('FM-10', r['기록번호']) },
          td('c', r['기록번호']), td('', firstLine(r['사용 용도'])), td('num', r['적용 로 ID']), td('dim', r['최초 교정일']), td('num', firstLine(r['다음 교체 예정일'])), td('fit', st(r['상태']))))))),
      card('시설', 'FM-21', h('a', { class: 'ul', onclick: () => openItem(S.byCode['FM-21']) }, '시설 관리대장'), table(['번호', '시설', '제어 장비', '최근 점검', '상태'], fac.map(r => h('tr', { onclick: () => openAt('FM-21', r['기록번호']) },
        td('c', r['기록번호']), td('', two(r['시설명 (한글)'], r['카테고리'])), td('', r['제어 장비']), td('dim', r['최근 점검']), td('fit', st(r['운영 상태']))))))));
}

// ───── 사람 ─────
function pageHr() {
  const hr = S.idx.hr || {}, ppl = hr.ppl || [], edu = [...(hr.edu || [])].sort((a, b) => (b['교육 일자'] || '').localeCompare(a['교육 일자'] || ''));
  const hours = edu.reduce((a, r) => a + (+r['교육 시간'] || 0), 0);
  setPage('hr', 'hr', '사람 · ' + BRAND,
    head(`자격 ${ppl.length}명 · 교육 ${edu.length}건 ${hours}시간`, '사람'),
    h('div', { class: 'ppl' }, ppl.map(p => { const name = nospace(p['성명']);
      return h('section', { class: 'card pp' },
        h('div', { class: 'top' }, h('span', { class: 'av' }, name[0]), h('div', {}, h('h2', {}, name), h('p', {}, `${p['소속 부서']} · ${p['직무 분류']} · ${p['기록번호']}`)), h('span', { class: 'sp' }), dtag(p['만료일'])),
        h('div', { class: 'body' },
          h('div', { class: 'box' }, h('div', { class: 'kv' }, h('span', {}, '자격'), h('b', {}, p['자격 등급']), h('span', {}, '기간'), h('b', {}, `${p['발급일']} ~ ${p['만료일']}`), h('span', {}, '외부 자격'), h('b', {}, p['외부 자격']))),
          h('div', { class: 'box w scope' }, h('div', { class: 'lab' }, '권한'), String(p['권한 범위'] || '').split(/\s*\/\s*\n|\n/).map(x => x.trim().replace(/\s*\/$/, '')).filter(Boolean).map(x => h('div', {}, x)))),
        h('div', { class: 'acts' }, h('button', { class: 'btn sm', onclick: () => openAt('FM-07', p['기록번호']) }, ic('doc'), 'FM-07 대장'), h('button', { class: 'btn soft sm', onclick: () => { const d = S.idx.docs.find(x => x.code === 'FM-20' && x.name.includes(name)); d ? openDoc(d) : openItem(S.byCode['FM-20']); } }, 'FM-20 필기시험지')));
    })),
    card('교육 이수', 'FM-07', h('a', { class: 'ul', onclick: () => openItem(S.byCode['FM-33']) }, 'FM-33 실시 기록'), table(['날짜', '교육', '유형', ['시간', 'r'], '강사', '참석', '결과'], edu.map(r => h('tr', { onclick: () => openAt('FM-07', firstLine(r['교육명']).slice(0, 12)) },
      td('dim', r['교육 일자']), td('', two(...eduName(r['교육명']))), td('nw', r['교육 유형']), td('num r', r['교육 시간'] + '시간'),
      td('nw', nospace(r['강사']).length <= 4 ? nospace(r['강사']) : r['강사']), td('nw', nospace(r['참석자 성명'])), td('fit', okTx(r['합부'])))))));
}

// ───── 문서 보기: 문서가 혼자 크게. 목록(l)과 정보(r)는 부를 때만 ─────
function related(d) {
  const it = d._it; if (!/^(QP|FM|CP|WI|EM)/.test(it.code)) return null;
  const out = { basis: null, users: [], forms: [] }, numOf = c => +c.slice(3);
  if (it.code.startsWith('FM')) {
    const m = (plain(d)[0] || '').slice(0, 600).match(/(QP-\d\d)(\s*[\d~.,·]+\s*[장절])?/);
    if (m && S.byCode[m[1]]) out.basis = { it: S.byCode[m[1]], label: (m[2] || '').replace(/\s+/g, ' ').trim(), ch: (m[2] || '').match(/\d+/)?.[0] };
    it._users ??= S.items.filter(x => ['QP', 'CP', 'EM'].includes(x.sec) && x.parts.some(p => plain(pick(p.docs)).some(t => t.includes(it.code))));
    out.users = it._users.filter(x => x !== out.basis?.it);
  } else {
    const set = new Set(plain(d).flatMap(t => t.match(/FM-\d\d/g) || []));
    out.forms = [...set].filter(c => S.byCode[c] && !S.byCode[c].gone).sort((a, b) => numOf(a) - numOf(b)).map(c => S.byCode[c]);
  }
  return out.basis || out.users.length || out.forms.length ? out : null;
}
function docFrame() {
  if (document.body.dataset.pg === 'doc' && $('#stage')) return;
  document.body.dataset.pg = 'doc';
  const st = h('div', { id: 'stage' });
  fill($('#page'), h('div', { class: 'dv' }, h('section', { class: 'card lst', id: 'lst' }),
    h('div', { class: 'dmain' }, h('div', { class: 'dh', id: 'dh' }), h('div', { class: 'well' }, st, h('div', { class: 'dock', id: 'dock' }))),
    h('aside', { class: 'card rail', id: 'rail' })));
  // 트랙패드 두 손가락 벌리기(브라우저는 Ctrl+휠로 알려 준다), ⌘+휠, 사파리 제스처
  st.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(-Math.max(-30, Math.min(30, e.deltaY)) * .01), e.clientX, e.clientY); }, { passive: false });
  let g0 = 1; st.addEventListener('gesturestart', e => { e.preventDefault(); g0 = 1; }); st.addEventListener('gesturechange', e => { e.preventDefault(); zoom(e.scale / g0, e.clientX, e.clientY); g0 = e.scale; });
  st.onscroll = onScroll;
}
function pageDoc(d, page, heat, hls) {
  docFrame(); V.set = null;
  V.lot = heat ? S.idx.lots.find(l => l['Heat No'] === heat) || null : null; S.lmode = V.lot ? 'lot' : 'doc';
  applyPanes(); drawTop(V.lot ? 'lots' : 'docs'); showDoc(d, page, heat, hls);
}
function drawLst() {
  const box = $('#lst');
  if (V.set) { // 심사 세트: 문항 목록
    const { i, n, r, set, refs } = V.set, N = set.steps.length, old = box.querySelector('.sc'), keep = old && old.dataset.m === 'set' + i ? old.scrollTop : -1, sc = h('div', { class: 'sc', 'data-m': 'set' + i }); let cat = null;
    set.steps.forEach((st, k) => {
      if (st.cat !== cat) { cat = st.cat; sc.append(h('div', { class: 'ls' }, h('b', {}, cat || '분류 없음'))); }
      sc.append(h('div', { class: 'lr q' + (k === n ? ' on' : '') + (setHas(st) ? '' : ' none'), title: st.title, onclick: () => go(`#/set/${i}/${k}`) }, h('span', { class: 'c' }, st.no || k + 1), h('span', { class: 'n' }, st.title)));
      if (k === n && refs.length > 1) sc.append(h('div', { class: 'qrefs' }, refs.map((x, j) => h('button', { class: j === r ? 'on' : '', onclick: () => go(`#/set/${i}/${n}?r=${j}`) }, `${refLabel(x)} · ${x.page}쪽`))));
    });
    fill(box, h('div', { class: 'sethd' }, h('div', { class: 'eb' }, '심사 세트'), h('b', {}, set.name), h('div', { class: 'pb' }, h('i', { style: `width:${(n + 1) / N * 100}%` }))), sc);
    const on = sc.querySelector('.lr.on'); if (keep >= 0) sc.scrollTop = keep;
    if (on) { const a = on.getBoundingClientRect(), b = sc.getBoundingClientRect(); if (a.top < b.top + 40 || a.bottom > b.bottom - 60) sc.scrollTop += a.top - b.top - b.height / 3; }
    return;
  }
  const d = V.d, it = d._it, old = box.querySelector('.sc'), keep = old && old.dataset.m === S.lmode ? old.scrollTop : -1, sc = h('div', { class: 'sc', 'data-m': S.lmode });
  if (S.lmode === 'lot') { let y = '';
    for (const l of lotsByDate()) { const heat = l['Heat No'], yy = (l['작업 시작'] || '').slice(0, 4);
      if (yy !== y) { y = yy; sc.append(h('div', { class: 'ls' }, h('b', {}, yy + '년'), h('i', {}, S.idx.lots.filter(x => (x['작업 시작'] || '').startsWith(yy)).length))); }
      sc.append(h('div', { class: 'lr lot' + (V.lot === l ? ' on' : ''), title: [l['부품명'], l['고객사']].filter(Boolean).join(' · '), onclick: () => openLot(heat) }, h('span', { class: 'c' }, heatShow(heat)), h('span', { class: 'm' }, (l['작업 시작'] || '').slice(5)))); }
  } else for (const [sec, pre, label] of SECS) { const its = S.items.filter(i => i.sec === sec);
    sc.append(h('div', { class: 'ls' }, h('b', {}, pre), label, h('i', {}, its.filter(i => !i.gone).length)));
    for (const x of its) { sc.append(h('div', { class: 'lr' + (x === it && !V.lot ? ' on' : '') + (x.gone ? ' gone' : ''), title: `${x.code} ${x.name}`, onclick: () => { if (x.gone && !x.gone.to) { S.gone = S.gone === x.code ? '' : x.code; drawLst(); } else openItem(x); } }, h('span', { class: 'c' }, x.code), h('span', { class: 'n' }, x.name), h('span', { class: 'm' }, lastMeta(x))));
      if (x.gone && S.gone === x.code) sc.append(h('div', { class: 'gnote' }, x.gone.note)); } }
  fill(box, h('div', { class: 'hd' }, seg([['doc', '문서'], ['lot', 'LOT']], S.lmode, k => { S.lmode = k; drawLst(); })), sc);
  const on = sc.querySelector('.lr.on');
  if (keep >= 0) sc.scrollTop = keep;
  if (on) { const a = on.getBoundingClientRect(), b = sc.getBoundingClientRect(); if (a.top < b.top + 40 || a.bottom > b.bottom - 20) sc.scrollTop += a.top - b.top - b.height / 3; }
}
const FIT = { auto: '읽기 좋게', width: '폭 맞춤', page: '쪽 맞춤' };
const paneOn = k => k === 'l' && V.set ? S.setPane : S.panes.includes(k);
// 위 한 줄: 목록 단추 · 번호 · 이름 · 사실 · (LOT 단계) · 재질 · 정보 단추
function drawHead() {
  const d = V.d, pane = (k, icn, tip) => h('button', { class: 'rbt sm pt' + (paneOn(k) ? ' on' : ''), title: tip, onclick: () => togglePane(k) }, ic(icn));
  if (V.set) { const { i, n, r, set, st, refs } = V.set, N = set.steps.length;
    $('#dh').className = 'dh set';
    return fill($('#dh'), pane('l', 'list', '문항 목록 ( \\ )'), h('span', { class: 'code' }, st.no || n + 1), h('h1', { title: st.title }, st.title), h('span', { class: 'exd' }, '예시 문서'), d ? h('p', {}, `${d._it.code} ${d._it.name} · ${refs[r].page}쪽`) : null, h('span', { class: 'sp' }),
      refs.length > 1 ? seg(refs.map((x, j) => [j, refShort(x)]), r, j => go(`#/set/${i}/${n}?r=${j}`)) : null,
      h('button', { class: 'rbt sm', disabled: setNext(-1) < 0, title: '이전 문항 ( ← )', onclick: () => setGo(-1) }, ic('left')), h('span', { class: 'cnt' }, `${n + 1} / ${N}`), h('button', { class: 'rbt sm', disabled: setNext(1) < 0, title: '다음 문항 ( → )', onclick: () => setGo(1) }, ic('right')),
      h('a', { class: 'btn white sm', href: '#/audit', title: '세트로 돌아가기 ( Esc )' }, '끝내기'));
  }
  $('#dh').className = 'dh';
  const it = d._it, heat = V.heat, R = related(d), st = V.lot ? lotSteps(heat) : [];
  const sibs = it.docs.filter(x => x.kind === d.kind && (x.sub || '') === (d.sub || '') && x.period === d.period && nameBase(x) === nameBase(d) && x.mat);
  const facts = [docSub(d), `${d.pages}쪽`, R?.basis ? `근거 ${R.basis.it.code} ${R.basis.label}` : ''].filter(Boolean).join(' · ');
  fill($('#dh'), pane('l', 'list', '문서와 LOT 목록 ( \\ )'), h('span', { class: 'code' }, it.code),
    h('h1', { title: it.name }, V.lot ? heatShow(heat) : it.name), h('span', { class: 'exd' }, '예시 문서'), h('p', {}, V.lot ? `${it.name} · ${facts}` : facts), h('span', { class: 'sp' }),
    st.length ? (e => (requestAnimationFrame(() => { const o = e.querySelector('.on'); if (o) e.scrollLeft = o.offsetLeft - e.offsetLeft - 70; }), e))(h('div', { class: 'lsteps' }, st.map((s, i) => h('a', { class: 'ls1' + (s.d === d ? ' on' : ''), title: `${s.d.code} ${s.d._it.name}`, onclick: () => openDoc(s.d, s.p, heat) }, h('i', {}, i + 1), STEP_NAME[s.d.code] || s.d.code)))) : null,
    sibs.length > 1 ? seg(sibs.sort((a, b) => a.mat.localeCompare(b.mat)).map(x => [x.id, short(x.mat)]), d.id, id => { const x = S.byId[id]; S.mat = x.mat; store.set('mat', x.mat); openDoc(x); }) : null,
    pane('r', 'info', '기록 달, 이 문서 안, 이어진 문서'));
}
// 문서 아래 가운데 떠 있는 도구: 달 넘기기 · 쪽 · 크기 · 내려받기
function drawDock() {
  const d = V.d, box = $('#dock'); if (!box) return; if (!d) return fill(box);
  const it = d._it, ser = it.series.includes(d) ? it.series.filter(x => (x.sub || '') === (d.sub || '') && x.kind === d.kind) : [], pers = [...new Set(ser.map(x => x.period))], pi = pers.indexOf(d.period);
  const stepTo = k => { const p = pers[pi + k]; if (p) openDoc(pick(ser.filter(x => x.period === p))); };
  V.step = pers.length > 1 && !V.set ? stepTo : null;
  fill(box,
    V.step ? [h('button', { class: 'ib', disabled: pi <= 0, title: '이전 기록 ( ← )', onclick: () => stepTo(-1) }, ic('left')), h('span', { class: 'mon' }, perLabel(d.period)), h('button', { class: 'ib', disabled: pi >= pers.length - 1, title: '다음 기록 ( → )', onclick: () => stepTo(1) }, ic('right')), h('span', { class: 'vsep' })] : null,
    h('span', { class: 'pgn', id: 'pgn' }, `${V.page} / ${d.pages}`), h('span', { class: 'vsep' }),
    h('button', { class: 'ib', title: '작게 ( - )', onclick: () => zoom(1 / 1.2) }, ic('minus')),
    h('button', { class: 'fit', id: 'fit', title: '맞춤 바꾸기 ( 0 )', onclick: () => fitTo({ auto: 'width', width: 'page', page: 'auto' }[V.mult === 1 ? V.fit : 'page']) }, V.mult === 1 ? FIT[V.fit] : Math.round(V.mult * 100) + '%'),
    h('button', { class: 'ib', title: '크게 ( + )', onclick: () => zoom(1.2) }, ic('plus')), h('span', { class: 'vsep' }),
    h('a', { class: 'ib', title: '내려받기', href: D + 'pdf/' + d.id + '.pdf', download: `${it.code}_${nospace(it.name)}${d.period ? '_' + d.period : ''}.pdf` }, ic('dl')),
    h('a', { class: 'ib', title: '인쇄(새 창)', href: D + 'pdf/' + d.id + '.pdf', target: '_blank' }, ic('print')),
    V.hls.length ? [h('span', { class: 'vsep' }), h('button', { class: 'clr', onclick: clearHL }, '형광펜 지우기')] : null);
}
function drawRail() {
  const d = V.d, it = d._it, out = [], l = V.lot;
  const rc = (title, meta, ...kids) => h('section', { class: 'rc' }, h('h3', {}, title, typeof meta === 'string' ? h('span', { class: 'm' }, meta) : meta), kids);
  const rr = (cls, name, meta, fn, at = {}) => h('div', { class: 'rr ' + cls, onclick: fn, ...at }, name, meta != null ? h('span', { class: 'm' }, meta) : null), nm = t => h('span', { class: 'n', title: typeof t === 'string' ? t : null }, t);
  if (l) {
    const kv = [['부품', l['부품명'] || l['고객 품번']], ['재질', l['재질']], ['고객사', l['고객사']], ['수량', l['수량'] && (+l['수량']).toLocaleString() + ' EA'], ['작업', [l['작업 시작'], l['작업 종료']].filter(Boolean).join(' ~ ')], ['용체화', l['SHT 박스로']], ['시효', l['Aging 박스로']], ['작업자', l['작업자']], ['치구', l['치구']], ['표준서', l['작업표준서']], ['출고', shipDate(l)]].filter(x => x[1]);
    out.push(rc(heatShow(l['Heat No']), okTag(l['최종 판정']), h('div', { class: 'kv' }, kv.flatMap(([a, b]) => [h('span', {}, a), h('b', {}, b)]))));
    if ((l['이동'] || []).length) out.push(rc('공정 이동', `${l['이동'].length}번`, h('div', { class: 'tl' }, l['이동'].map(m => h('div', {}, h('b', {}, m['현재 공정'] || m['공정'] || ''), h('span', {}, [m['이동일자'], m['이동 시각'], m['수령자']].filter(Boolean).join(' · ')))))));
  }
  // 달별·연도별 기록
  if (it.series.length) {
    const box = [], keys = [...new Set(it.series.map(x => (x.sub || '') + '|' + x.kind))];
    for (const key of keys) {
      const xs = it.series.filter(x => (x.sub || '') + '|' + x.kind === key), sb = xs[0].sub, yr = xs[0].kind === '연도별', name = sb && !['월별', '연도별'].includes(sb) ? sb : '';
      if (yr) { if (name || keys.length > 1) box.push(h('div', { class: 'lab' }, name || '연도별')); for (const x of [...xs].reverse()) box.push(rr(x === d ? 'on' : '', nm(perLabel(x.period)), x.pages + '쪽', () => openDoc(x))); continue; }
      for (const y of [...new Set(xs.map(x => x.period.slice(0, 4)))].sort().reverse()) {
        const ys = xs.filter(x => x.period.startsWith(y)), ms = [...new Set(ys.map(x => x.mat).filter(Boolean))];
        box.push(h('div', { class: 'lab' }, [name, y + '년'].filter(Boolean).join(' · '), it.mats.length > 1 && ms.length === 1 ? h('small', {}, short(ms[0])) : null),
          h('div', { class: 'mg' }, Array.from({ length: 12 }, (_, i) => { const p = `${y}-${String(i + 1).padStart(2, '0')}`, ds = ys.filter(x => x.period === p), x = ds.length ? pick(ds) : null;
            return h('div', { class: 'mo' + (x ? ' has' : '') + (x && ds.includes(d) ? ' on' : ''), title: x ? perLabel(p) : `${perLabel(p)} 기록 없음`, onclick: x ? () => openDoc(x) : null }, i + 1); })));
      }
    }
    out.push(rc('기록', `${new Set(it.series.map(x => x.period)).size}건`, box));
  }
  // 대장·기준·빈 양식
  if (it.parts.length > 1 || (it.series.length && it.parts.length)) {
    const lim = S.more[it.code] ? 999 : 7, box = [];
    it.parts.forEach((p, i) => { const on = p.docs.includes(d), x = on ? d : pick(p.docs); if (i < lim || on) box.push(rr(on ? 'on' : '', nm(p.label), p.docs.length === 1 && x.mat && it.mats.length > 1 ? short(x.mat) : x.pages + '쪽', () => openDoc(x))); });
    if (it.parts.length > lim) box.push(rr('more', nm(`이전 ${it.parts.length - lim}건 더 보기`), null, () => { S.more[it.code] = 1; drawRail(); }));
    out.push(rc(it.series.length ? '대장과 기준' : it.sec === 'FM' ? '대장과 양식' : '판', `${it.parts.length}건`, box));
  }
  // 이 문서 안
  const chs = chapters(d);
  if (chs.length) { const gs = [];
    for (const [lv, t, p] of chs) { const r = rr('chp' + (lv ? ' sub' : ''), nm(t), p, () => toPage(p), { 'data-p': p }); if (!lv || !gs.length) gs.push(h('div', { class: 'cgp', 'data-p': p }, r)); else gs[gs.length - 1].append(r); }
    out.push(rc('이 문서 안', `${chs.filter(c => !c[0]).length}장`, h('div', { class: 'chs' }, gs))); }
  // 이어진 문서
  const R = related(d);
  if (R) { const box = [], link = (x, extra, fn) => rr('', [h('b', { class: 'cd' }, x.code), nm(x.name + (extra ? '  ' + extra : ''))], null, fn || (() => openItem(x)));
    if (R.basis) box.push(h('div', { class: 'lab' }, '근거 절차'), link(R.basis.it, R.basis.label, () => { const t = defDoc(R.basis.it), o = R.basis.ch && t.outline.find(x => x[0] === 0 && new RegExp('^' + R.basis.ch + '[.\\s]').test(x[1])); openDoc(t, o ? o[2] : 1); }));
    if (R.users.length) box.push(h('div', { class: 'lab' }, '이 양식을 쓰는 문서'), R.users.map(x => link(x)));
    if (R.forms.length) box.push(h('div', { class: 'lab' }, '이 문서가 부르는 양식'), R.forms.map(x => link(x)));
    out.push(rc('이어진 문서', `${(R.basis ? 1 : 0) + R.users.length + R.forms.length}건`, box)); }
  out.push(rc('파일', null, h('div', { class: 'kv' }, d.src ? [h('span', {}, '원본'), h('b', {}, d.src.split('/').pop())] : null, h('span', {}, 'PDF'), h('b', {}, d.name))));
  const rail = $('#rail'), top = rail.dataset.it === it.code ? rail.scrollTop : 0; rail.dataset.it = it.code; fill(rail, out); rail.scrollTop = top;
}
function applyPanes() { document.body.classList.toggle('open-l', !!paneOn('l')); document.body.classList.toggle('open-r', !!paneOn('r')); }
function togglePane(k) {
  if (V.set && k !== 'r') { S.setPane = !S.setPane; store.set('setPane', S.setPane ? '1' : '0'); }
  else S.panes = k === 'all' ? (S.panes ? '' : 'lr') : S.panes.includes(k) ? S.panes.replace(k, '') : S.panes + k, store.set('panes', S.panes);
  applyPanes(); drawHead(); if (V.pdf) relayout();
}
async function showDoc(d, page, heat, hls = []) {
  const same = V.d === d && V.pdf; V.heat = heat || ''; V.page = page || 1;
  // 형광펜: LOT 번호는 문서 전체에서, 그 밖의 구절은 연 쪽에서만
  V.hls = [...(heat ? [{ t: heatShow(heat), alt: heatKey(heat), max: 12 }] : []), ...hls.map(t => ({ t, max: 1, page: V.page }))];
  V.hlGo = hls.length ? V.page : 0;
  if (!same) { if (!V.d || V.d._it !== d._it) V.mult = 1; V.d = d; V.pdf = null; }
  document.title = `${d._it.code} ${d._it.name}`;
  if (!V.set) { S.recent = [{ id: d.id, p: page || 1 }, ...S.recent.filter(r => r.id !== d.id)].slice(0, 8); store.set('recent', JSON.stringify(S.recent)); }
  drawHead(); drawLst(); drawRail(); drawDock(); chatCtx();
  if (same) { relayout(); return toPage(page); }
  const tok = ++V.tok, st = $('#stage'); st.replaceChildren(h('div', { class: 'wait' }, '여는 중'));
  let pdf; try { pdf = await pdfjs.getDocument({ url: D + 'pdf/' + d.id + '.pdf' }).promise; }
  catch (e) { if (tok === V.tok) st.replaceChildren(h('div', { class: 'wait' }, h('b', {}, '이 PDF를 열지 못했어요'), '잠시 뒤 다시 열어 주세요.')); return; }
  if (tok !== V.tok) return;
  const sizes = []; for (let i = 1; i <= pdf.numPages; i++) { const vp = (await pdf.getPage(i)).getViewport({ scale: 1 }); sizes.push([vp.width, vp.height]); }
  if (tok !== V.tok) return;
  V.pdf = pdf; V.sizes = sizes; relayout(); toPage(page);
}
function scaleNow() {
  const st = $('#stage'), cs = getComputedStyle(st), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  // 쪽 맞춤은 아래 도구 줄에 가리지 않는 높이로 잰다
  const w = st.clientWidth - parseFloat(cs.paddingLeft) * 2, hh = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), [bw, bh] = V.sizes[0], sw = w / bw, sh = hh / bh;
  // 읽기 좋게: 가로 양식은 한 쪽이 다 보이게, 세로 문서는 읽기 좋은 폭까지 키운다
  const s = V.fit === 'width' ? sw : V.fit === 'page' ? Math.min(sw, sh) : bw > bh ? Math.min(sw, sh) : Math.min(sw, Math.max(sh, 64 * rem / bw));
  return s * V.mult;
}
const pgStyle = (i, s) => { const [w, hh] = V.sizes[i]; return `width:${Math.floor(w * s)}px;height:${Math.floor(hh * s)}px`; };
const fitLabel = () => { const f = $('#fit'); if (f) f.textContent = V.mult === 1 ? FIT[V.fit] : Math.round(V.mult * 100) + '%'; };
function relayout() {
  if (!V.pdf) return; const st = $('#stage'), s = V.scale = scaleNow(), keep = st.scrollHeight > st.clientHeight ? st.scrollTop / st.scrollHeight : 0;
  V.io?.disconnect(); V.rt++;
  V.io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && paint(+e.target.dataset.p)), { root: st, rootMargin: '700px 0px' });
  V.pages = V.sizes.map((_, i) => ({ el: h('div', { class: 'pgp', 'data-p': i + 1, style: pgStyle(i, s) }), done: false }));
  st.replaceChildren(...V.pages.map(p => p.el)); V.pages.forEach(p => V.io.observe(p.el));
  st.scrollTop = keep * st.scrollHeight; fitLabel();
}
const fitTo = k => { V.fit = k; V.mult = 1; relayout(); };
// 확대·축소: 손끝 아래 자리를 붙잡은 채 크기만 먼저 바꾸고, 손을 떼면 선명하게 다시 그린다
function zoom(k, cx, cy) {
  if (!V.pdf || !V.pages.length) return; const st = $('#stage'), fitS = V.scale / V.mult, by = cx == null;
  let mult = Math.min(6, Math.max(.25, V.scale * k)) / fitS; if (by && Math.abs(mult - 1) < .05) mult = 1;
  if (mult === V.mult) return;
  const b = st.getBoundingClientRect(); cx ??= b.left + b.width / 2; cy ??= b.top + b.height * .4;
  const P = V.pages.find(p => p.el.getBoundingClientRect().bottom >= cy) || V.pages[V.pages.length - 1];
  const r0 = P.el.getBoundingClientRect(), fx = (cx - r0.left) / r0.width, fy = (cy - r0.top) / r0.height;
  V.mult = mult; V.scale = fitS * mult;
  V.pages.forEach((p, i) => { p.el.style.cssText = pgStyle(i, V.scale); });
  const r1 = P.el.getBoundingClientRect(); st.scrollLeft += r1.left + fx * r1.width - cx; st.scrollTop += r1.top + fy * r1.height - cy;
  fitLabel(); clearTimeout(V.zt); V.zt = setTimeout(sharpen, 180);
}
function sharpen() { if (!V.pdf || !V.io) return; V.rt++; V.io.disconnect(); V.pages.forEach(p => { p.done = false; V.io.observe(p.el); }); }
function clearHL() { V.hls = []; V.hlGo = 0; document.querySelectorAll('#stage .hl').forEach(e => e.remove()); if (V.d) drawDock(); }
// 형광펜 자리: 공백을 뺀 글자열에서 구절을 찾는다. 숫자가 낱자로 놓인 PDF가 있어 숫자를 뺀 표로도 찾는다. 자리는 쪽 크기의 %로 돌려준다
async function hlRects(page, phrases) {
  const tc = await page.getTextContent(), vp = page.getViewport({ scale: 1 }), items = tc.items.filter(t => t.str);
  const mk = skip => { let flat = '', map = []; items.forEach((it, ii) => { for (let ci = 0; ci < it.str.length; ci++) { const ch = unPUA(it.str[ci]); if (/\s/.test(ch) || (skip && /\d/.test(ch))) continue; flat += ch.toLowerCase(); map.push([ii, ci]); } }); return { flat, map }; };
  const A = mk(false), B = mk(true), raw = [];
  for (const ph of phrases) {
    let key = norm(ph.t), T = A; if (!key) continue;
    if (A.flat.indexOf(key) < 0 && ph.alt) key = norm(ph.alt);
    if (A.flat.indexOf(key) < 0) { key = key.replace(/\d/g, ''); T = B; if (key.length < 2) continue; }
    let from = 0, hits = 0;
    while (hits < ph.max) {
      const at = T.flat.indexOf(key, from); if (at < 0) break; hits++; from = at + key.length;
      const sg = {}; for (let k = at; k < at + key.length; k++) { const [ii, ci] = T.map[k]; (sg[ii] ||= [ci, ci]); sg[ii][1] = ci; }
      const box = [];
      for (const [ii, [a, b]] of Object.entries(sg)) {
        const it = items[ii], fh = Math.hypot(it.transform[2], it.transform[3]);
        // 한글은 넓고 영문·숫자·기호는 좁다. 글자 폭 비율로 줄 안의 자리를 잡는다
        const cw = [...it.str].map(c => { const ch = unPUA(c); return /[ᄀ-ᇿ㄰-㆏가-힯一-鿿]/.test(ch) ? 1 : /\s/.test(ch) ? .28 : /[A-Z\d]/.test(ch) ? .62 : /[il.,:;'|()[\]]/.test(ch) ? .3 : .53; });
        const tot = cw.reduce((p, q) => p + q, 0) || 1, a0 = cw.slice(0, a).reduce((p, q) => p + q, 0), a1 = a0 + cw.slice(a, b + 1).reduce((p, q) => p + q, 0);
        const x0 = it.transform[4] + it.width * a0 / tot, x1 = it.transform[4] + it.width * a1 / tot, y0 = it.transform[5] - fh * .22, y1 = it.transform[5] + fh * .92;
        const m = vp.transform, tf = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], [rx0, ry0] = tf(x0, y0), [rx1, ry1] = tf(x1, y1);
        box.push([Math.min(rx0, rx1), Math.min(ry0, ry1), Math.max(rx0, rx1), Math.max(ry0, ry1)]);
      }
      // 같은 줄 조각은 하나로 잇는다
      box.sort((p, q) => p[1] - q[1] || p[0] - q[0]);
      for (const r of box) { const last = raw[raw.length - 1]; if (last && last.k === hits + ph.t && Math.abs(last.r[1] - r[1]) < (r[3] - r[1]) * .5) { last.r[0] = Math.min(last.r[0], r[0]); last.r[2] = Math.max(last.r[2], r[2]); last.r[3] = Math.max(last.r[3], r[3]); } else raw.push({ k: hits + ph.t, r }); }
    }
  }
  return raw.map(({ r }) => [(r[0] - 1.5) / vp.width * 100, r[1] / vp.height * 100, (r[2] - r[0] + 3) / vp.width * 100, (r[3] - r[1]) / vp.height * 100]);
}
async function paint(n) {
  const P = V.pages[n - 1]; if (!P || P.done) return; P.done = true;
  const tok = V.tok, rt = V.rt, page = await V.pdf.getPage(n), dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 3), [bw, bh] = V.sizes[n - 1];
  let sc = V.scale * dpr; if (bw * bh * sc * sc > 2e7) sc = Math.sqrt(2e7 / (bw * bh)); // 크게 키워도 그림판이 터지지 않게
  const vp = page.getViewport({ scale: sc }), cv = h('canvas', { width: Math.floor(vp.width), height: Math.floor(vp.height) });
  await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
  if (tok !== V.tok || rt !== V.rt) return;
  const phr = V.hls.filter(x => !x.page || x.page === n), marks = phr.length ? await hlRects(page, phr) : [];
  if (tok !== V.tok || rt !== V.rt) return;
  P.el.replaceChildren(cv, ...marks.map(([x, y, w, hh]) => h('div', { class: 'hl', style: `left:${x}%;top:${y}%;width:${w}%;height:${hh}%` })));
  // 구절을 찾아 연 쪽은 처음 한 번 그 자리가 보이게 옮긴다
  if (marks.length && V.hlGo === n) { V.hlGo = 0; const st = $('#stage'), a = P.el.querySelector('.hl').getBoundingClientRect(), b = st.getBoundingClientRect(); if (a.top < b.top + 30 || a.bottom > b.bottom - 130) st.scrollTop += a.top - b.top - b.height * .36; }
}
function toPage(p) { const P = V.pages[(p || 1) - 1], st = $('#stage'); if (!P) return; st.scrollTop = p > 1 ? P.el.offsetTop - parseFloat(getComputedStyle(st).paddingTop) : 0; onScroll(); }
function onScroll() {
  const st = $('#stage'); if (!st || !V.pages.length) return; const mid = st.scrollTop + st.clientHeight * .4; let n = 1;
  V.pages.forEach((P, i) => { if (P.el.offsetTop <= mid) n = i + 1; });
  if (V.page !== n) { V.page = n; chatCtx(); } const g = $('#pgn'); if (g) g.textContent = `${n} / ${V.pages.length}`;
  const gs = [...document.querySelectorAll('#rail .cgp')]; let grp = null; for (const c of gs) { if (+c.dataset.p <= n) grp = c; c.classList.remove('on'); } grp?.classList.add('on');
  const chs = [...document.querySelectorAll('#rail .rr.chp')]; let cur = null; for (const c of chs) { if (+c.dataset.p <= n && (!c.classList.contains('sub') || c.parentElement === grp)) cur = c; c.classList.remove('on'); }
  if (cur && !cur.classList.contains('on')) { cur.classList.add('on'); const box = cur.closest('.chs'), a = cur.getBoundingClientRect(), b = box.getBoundingClientRect(); if (b.height && (a.top < b.top || a.bottom > b.bottom)) box.scrollTop += a.top - b.top - b.height / 3; }
}

// ───── 심사 세트: 심사 대본 순서대로 근거 문서를 연다 ─────
// 기본은 빌드에 든 세트. 고친 세트는 이 브라우저에 저장한다
const sets = () => S.sets ||= (() => { try { const v = JSON.parse(store.get('sets', 'null')); if (Array.isArray(v) && v.length) return v; } catch {} return structuredClone(S.idx.sets || []); })();
const saveSets = () => store.set('sets', JSON.stringify(S.sets));
const setHas = st => st.refs.some(x => S.byId[x.id]);
const refLabel = x => { const d = S.byId[x.id]; return d ? [d.code, d._it.name, d.period && perLabel(d.period)].filter(Boolean).join(' ') : ''; };
const refShort = x => { const d = S.byId[x.id]; return d.code + (d.period ? ' ' + d.period.slice(2) : ''); };
function pageAudit(i) {
  const all = sets();
  if (!all.length) return setPage('audit', 'audit', '심사 · ' + BRAND, head('세트 0', '심사'));
  i = Math.min(Math.max(0, i || 0), all.length - 1); S.setI = i; store.set('setI', i);
  const set = all[i], edit = S.setEdit, nRef = set.steps.reduce((p, s) => p + s.refs.filter(x => S.byId[x.id]).length, 0), first = set.steps.findIndex(setHas);
  const save = () => { saveSets(); still(() => pageAudit(i)); };
  const cats = []; set.steps.forEach((st, k) => { let c = cats[cats.length - 1]; if (!c || c.name !== st.cat) cats.push(c = { name: st.cat, rows: [] }); c.rows.push([st, k]); });
  let drag = null;
  const row = ([st, k]) => { const codes = [...new Set(st.refs.map(x => S.byId[x.id]?.code).filter(Boolean))];
    const r = h('div', { class: 'ar' + (setHas(st) ? '' : ' none'), draggable: edit ? 'true' : null, title: st.title, onclick: () => setHas(st) && go(`#/set/${i}/${k}`) },
      h('span', { class: 'c' }, st.no || '·'), h('span', { class: 'n' }, st.title), h('span', { class: 'm' }, codes.join(' · ') || (edit ? '근거 없음' : '')),
      edit ? h('button', { class: 'rm', onclick: e => { e.stopPropagation(); set.steps.splice(k, 1); save(); } }, '빼기') : null, edit ? h('span', { class: 'grip', title: '끌어서 순서 바꾸기' }, ic('grip')) : null);
    if (edit) {
      r.addEventListener('dragstart', e => { drag = k; e.dataTransfer.effectAllowed = 'move'; r.classList.add('drag'); });
      r.addEventListener('dragend', () => r.classList.remove('drag'));
      r.addEventListener('dragover', e => { e.preventDefault(); r.classList.add('over'); });
      r.addEventListener('dragleave', () => r.classList.remove('over'));
      r.addEventListener('drop', e => { e.preventDefault(); if (drag == null || drag === k) return; const [m] = set.steps.splice(drag, 1); m.cat = st.cat; set.steps.splice(k, 0, m); save(); });
    }
    return r; };
  // 문항 넣기: 문서나 조항을 찾아서 고른다
  const res = h('div', { class: 'addr' }), inp = h('input', { placeholder: '넣을 문서나 조항 찾기', autocomplete: 'off', spellcheck: 'false' });
  inp.addEventListener('input', () => { const r = search(inp.value, 8), hits = [...r.clauses.map(c => [c.d, c.p, c.title]), ...r.docs.map(x => [x.d, 1, x.d._it.name]), ...r.recs.slice(0, 4).map(x => [x.d, x.p, x.title])].slice(0, 8);
    fill(res, hits.map(([d, p, title]) => h('button', { onclick: () => { const ttl = title.replace(/^[\d.§]+\s*/, '');
      set.steps.push({ cat: set.steps.at(-1)?.cat || '', no: '', title: ttl, tag: '', miss: [], refs: [{ id: d.id, page: p, hl: d.code.startsWith('FM') ? '' : ttl.replace(/\s*\(.*$/, '') }] }); save(); } },
      h('b', {}, d.code), h('span', {}, title), h('small', {}, [short(d.mat), d.period, p + '쪽'].filter(Boolean).join(' · '))))); });
  setPage('audit', 'audit', '심사 · ' + BRAND,
    head(`세트 ${all.length} · ${set.steps.length}문항 · 근거 문서 ${nRef}곳`, '심사',
      edit ? h('button', { class: 'btn white', onclick: () => { all.push({ name: `새 세트 ${all.length + 1}`, mat: S.mat, steps: [] }); saveSets(); pageAudit(all.length - 1); } }, ic('plus'), '새 세트') : null,
      seg(all.map((s, k) => [k, s.name]), i, k => go('#/audit/' + k))),
    h('div', { class: 'audit' },
      h('section', { class: 'card dark acard' },
        h('div', { class: 'hh' }, h('div', { class: 'eb' }, '심사 세트'), h('span', { class: 'sp' }), set.mat ? h('span', { class: 'chip' }, set.mat) : null),
        h('h2', {}, set.name),
        h('div', { class: 'big' }, h('b', { 'data-n': set.steps.length }, set.steps.length), h('span', {}, `문항 · 근거 문서 ${nRef}곳`)),
        h('p', {}, edit ? '줄을 끌어 순서를 바꾸고, 빼거나 넣을 수 있어요. 고친 내용은 이 브라우저에 바로 저장돼요.' : '문항을 누르면 근거 문서가 그 쪽에서 열리고, 짚을 곳에 형광펜이 칠해져요. ← → 로 문항을 넘겨요.'),
        edit ? [h('label', { class: 'addq' }, ic('search'), inp), res] : null,
        h('div', { class: 'acts' },
          h('button', { class: 'btn lime', disabled: first < 0, onclick: () => first >= 0 && go(`#/set/${i}/${first}`) }, ic('play'), '보여 주기 시작'),
          h('button', { class: 'btn out', onclick: () => { S.setEdit = !edit; still(() => pageAudit(i)); } }, edit ? '고치기 끝내기' : '세트 고치기'),
          edit && S.idx.sets?.[i] ? h('button', { class: 'btn out', onclick: () => { all[i] = structuredClone(S.idx.sets[i]); save(); } }, '처음 초안으로') : null)),
      h('div', { class: 'acats' }, cats.map((c, k) => h('section', { class: 'card acat' }, h('div', { class: 'rh' }, h('b', {}, k + 1), h('span', {}, c.name || '분류 없음'), h('i', { class: 'tag gray' }, c.rows.length + '문항')), h('div', { class: 'rb' }, c.rows.map(row)))))));
  if (!document.body.classList.contains('still')) countUp();
}
function setNext(dn) { const { n, set } = V.set; for (let k = n + dn; k >= 0 && k < set.steps.length; k += dn) if (setHas(set.steps[k])) return k; return -1; }
function setGo(dn) { const k = setNext(dn); if (k >= 0) go(`#/set/${V.set.i}/${k}`); }
function pageSet(i, n, r) {
  const set = sets()[i]; if (!set || !set.steps.length) return go('#/audit');
  n = Math.min(Math.max(0, n), set.steps.length - 1);
  const st = set.steps[n], refs = st.refs.filter(x => S.byId[x.id]); r = Math.min(Math.max(0, r), Math.max(0, refs.length - 1));
  docFrame(); V.set = { i, n, r, set, st, refs }; V.lot = null; S.setI = i; applyPanes(); drawTop('audit');
  const ref = refs[r];
  if (!ref) { V.tok++; V.d = null; V.pdf = null; V.pages = []; V.io?.disconnect(); document.title = st.title; drawHead(); drawLst(); fill($('#rail')); drawDock();
    return fill($('#stage'), h('div', { class: 'wait' }, h('b', {}, `${st.no} ${st.title}`), '이 문항에는 아직 근거 문서를 붙이지 않았어요. 심사 화면의 「세트 고치기」에서 넣을 수 있어요.')); }
  showDoc(S.byId[ref.id], ref.page, '', ref.hl ? [ref.hl] : []);
}

// ───── 앤디: 말로 물으면 문서를 찾아 열고 근거를 짚는다 ─────
const SYN = [
  [['sat', '시스템 정확도', '시스템정확도', '정확도 시험'], ['SAT']],
  [['tus', '온도 균일', '온도균일', '균일성', '균일도 조사', '로 온도'], ['TUS', '균일']],
  [['담금질', '퀜칭', '퀜치', '켄칭', 'quench', '급랭', '냉각수'], ['Quench', '퀜칭', '급랭']],
  [['용체화', 'sht', '용체'], ['SHT', '용체화']],
  [['시효', '에이징', 'aging'], ['Aging']],
  [['경도', '브리넬', 'hb'], ['브리넬', '경도']],
  [['교정', '캘리브', 'calibration'], ['교정']],
  [['열전대', '써모커플', 'thermocouple'], ['열전대']],
  [['주기', '몇달', '몇 달', '얼마마다', '언제마다', '빈도', '자주', '몇번', '몇 번', '마다'], ['주기', '회']],
  [['클레임', '불만', '불량', 'ncr', '부적합'], ['부적합', 'NCR']],
  [['재열처리', '다시 열처리', '재처리'], ['재열처리']],
  [['낙하', '떨어'], ['낙하품']],
  [['자격', '교육', '시험지', '필기'], ['자격']],
  [['출고', '출하', '납품'], ['출고']], [['입고', '수입'], ['입고']],
  [['작업기록', '작업 기록', '기록지'], ['작업기록지']],
  [['일상점검', '매일 점검', '순회'], ['일상점검']],
  [['치구', '랙', '지그', 'jig'], ['치구']], [['4m', '변경'], ['4M']],
  [['품질목표', '경영보고', '목표'], ['품질목표']], [['경영검토', '경영 검토', '경영회의'], ['경영검토']],
  [['내부심사', '내부 심사', '내부감사', '내부 감사', '자체심사', '자체 심사', '자체감사'], ['JOB AUDIT', '자체 점검', '경영검토']],
  [['po', '발주', '계약'], ['PO']],
  [['audit', '감사', '잡 오딧'], ['JOB AUDIT']], [['hold', '홀드', '보류'], ['HOLD']],
  [['차트', '기록계', 'recorder', '레코더'], ['Recorder', '차트']],
  [['기준블록', '블록', '시편'], ['기준블록']], [['한도', '허용', '공차', '범위'], ['한도', '±']],
  [['온도', '몇도'], ['°C']],
];
const STOP = new Set(['하더라', '해', '줘', '보여', '보여줘', '어디', '뭐', '뭐야', '언제', '좀', '거', '건', '그', '저', '있어', '했지', '하지', '인가', '야', '지', '나', '내', '우리', '어떻게', '찾아', '열어', '봐', '알려', '해줘', '몇']);
const HEAT_RE = /\bF\d{2}-\d{6}-\d{2}\b|\b\d{2}-\d{3}(-[A-Za-z0-9]+)?/i;
function terms(q) {
  const low = q.toLowerCase(), out = new Set(), raw = [];
  for (const [ps, ex] of SYN) if (ps.some(p => low.includes(p))) ex.forEach(x => out.add(x));
  for (let w of low.split(/[\s,.?!]+/)) {
    if (w.length >= 3) w = w.replace(/(으로|에서|에게|이랑|하고|은|는|이|가|을|를|에|의|도|로|랑|만)$/, '');
    if (/^\d{1,2}월$|^\d{2}-\d{3}|^f\d{2}-\d{6}|^20\d{2}-\d{2}/.test(w)) continue; // 달, Heat No, 날짜는 따로 잡는다
    if (w.length >= 2 && !STOP.has(w) && !SYN.some(([ps]) => ps.some(p => w.includes(p)))) { raw.push(w); out.add(w); }
  }
  const heat = q.match(HEAT_RE), date = q.match(/\b20\d{2}-\d{2}(-\d{2})?\b/), mon = q.match(/(\d{1,2})\s*월/);
  return { all: [...out], raw, heat: heat && heat[0].toUpperCase(), date: date && date[0], mon: mon && String(+mon[1]).padStart(2, '0') };
}
const lw = d => { if (!d.low) { d.low = plain(d).map(t => t.toLowerCase()); d.ns = d.low.map(t => t.replace(/\s+/g, '')); } return d; };
const heatHas = (heat, key) => String(heat || '').toUpperCase().includes(key.toUpperCase());
const docLabel = d => [d.code, d._it?.name || d.title, d.mat, d.period].filter(Boolean).join(' ');
function search(q, limit = 30) {
  const T = terms(q); if (!T.all.length && !T.heat && !T.date) return { T, clauses: [], recs: [], docs: [], lots: [] };
  const tl = T.all.map(t => t.toLowerCase()), tn = tl.map(t => t.replace(/\s+/g, ''));
  const hits = (d, i) => tl.filter((t, j) => d.low[i].includes(t) || d.ns[i].includes(tn[j])).length;
  const need = Math.min(2, Math.max(1, tl.length)); // 낱말 하나만 물어도 본문에 있으면 잡는다
  const clauses = [], recs = [], docs = [];
  for (const d of S.idx.docs) {
    if (d.kind === '빈양식') continue; lw(d);
    const matBonus = !d.mat || d.mat === S.mat ? 1 : 0;
    const titleHit = tl.filter(t => (d.title + ' ' + d.code).toLowerCase().includes(t)).length;
    if (titleHit) docs.push({ d, p: 1, score: titleHit * 5 + matBonus });
    if (d.outline.length) for (const [lv, title, p] of d.outline) {
      const tlow = title.toLowerCase(), th = tl.filter(t => tlow.includes(t)).length; if (!th) continue;
      const bh = d.low[p - 1] ? hits(d, p - 1) : 0;
      clauses.push({ d, p, title, score: th * 6 + bh + matBonus + (lv === 1 ? .5 : 0) + T.raw.filter(w => tlow.includes(w)).length * 5 });
    }
    // 조항 제목에 없어도 절차서 본문에 있으면 그 쪽의 조항으로 잡는다
    if (d.outline.length && !d.code.startsWith('FM')) d.low.forEach((_, i) => {
      const bh = hits(d, i); if (bh < need || clauses.some(c => c.d === d && c.p === i + 1)) return;
      const o = [...d.outline].reverse().find(x => x[2] <= i + 1) || d.outline[0];
      clauses.push({ d, p: i + 1, title: o[1], score: bh * 2 + matBonus });
    });
    if (d.code.startsWith('FM') || !d.outline.length) d.low.forEach((body, i) => {
      let sc = 0;
      if (T.heat && body.includes(T.heat.toLowerCase())) sc += 12;
      if (T.date && body.includes(T.date)) sc += 8;
      if (T.mon && d.period && d.period.endsWith('-' + T.mon)) sc += 3;
      else if (T.mon && new RegExp(`20\\d{2}[-.]${T.mon}[-.]\\d{2}`).test(body)) sc += 2; // 대장 안에 그달 날짜가 있는 쪽
      const bh = hits(d, i); sc += bh + titleHit * 2;
      if (bh && sc >= need + (T.heat ? 9 : 0) || sc >= 3 + (T.heat ? 9 : 0)) recs.push({ d, p: i + 1, title: d.title + (d.period ? '  ' + d.period : ''), score: sc + matBonus + (d.kind === '월별' ? .5 : 0) });
    });
  }
  // 원본 xlsx 시트 이름으로도 찾는다(「기준블럭 목록」, 「교반기 점검」)
  for (const rows of Object.values(S.idx.sheets || {})) for (const [s, id, p] of rows) {
    const th = tl.filter(t => !/^(al6082|al6061)/.test(t) && s.toLowerCase().includes(t)).length, d = S.byId[id]; if (!th || !d || d.kind === '빈양식' || s.includes('빈양식')) continue;
    // 달을 말하면 그달 시트나 그 분기 시트를 앞에, 다른 달은 뒤로
    const sm = s.match(/20\d{2}-(\d{2})/), sq = s.match(/Q([1-4])_/);
    const mon = !T.mon || !(sm || sq) ? 0 : (sm ? sm[1] === T.mon : +sq[1] === Math.ceil(+T.mon / 3)) ? 4 : -8;
    recs.push({ d, p, title: `${d.title}  원본 시트 「${s}」`, score: th * 6 + 4 + mon + (!d.mat || d.mat === S.mat ? 1 : 0) });
  }
  // 점수가 같으면 최근 달을 앞에 둔다
  const by = (a, b) => b.score - a.score || (b.d.period || '').localeCompare(a.d.period || '');
  const lots = T.heat ? S.idx.lots.filter(l => heatHas(l['Heat No'], T.heat)) : [];
  return { T, clauses: clauses.sort(by).slice(0, limit), recs: recs.sort(by).slice(0, limit), docs: docs.sort(by).slice(0, 8), lots };
}
const clauseHL = c => [c.title.replace(/^[\d.]+\s*/, '').replace(/\s*\(.*$/, '')];
const hlTerms = (d, p, T) => { const body = norm(plain(d)[p - 1] || ''); return [T.heat, T.date, ...T.all].filter(Boolean).filter(t => t.length >= 2 && body.includes(norm(t))).slice(0, 3); };

function placeChat(x, y) { const win = $('#chat'); Object.assign(win.style, { left: Math.max(0, Math.min(x, innerWidth - win.offsetWidth)) + 'px', top: Math.max(0, Math.min(y, innerHeight - Math.max(win.offsetHeight, 72) - 8)) + 'px', right: 'auto', bottom: 'auto' }); }
function toggleChat(on) { const win = $('#chat'); win.classList.toggle('on', on ?? !win.classList.contains('on')); if (win.classList.contains('on')) { chatCtx(); if (win.style.top) placeChat(parseFloat(win.style.left), parseFloat(win.style.top)); S.chatInp.focus(); } }
function buildChat() {
  const win = $('#chat'), th = h('div', { class: 'th', id: 'chatTh' });
  // 말이 길어지면 줄을 바꿔 칸이 늘어난다
  const inp = h('textarea', { placeholder: '무엇이든 물어보세요', autocomplete: 'off', rows: 1 });
  const fit = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 132) + 'px'; inp.scrollTop = inp.scrollHeight; };
  inp.addEventListener('input', fit);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); inp.form.requestSubmit(); } });
  const eg = [lotsByDate()[0] && heatShow(lotsByDate()[0]['Heat No']), `${NOW().getMonth() + 1}월 일상점검`, '담금질 온도'].filter(Boolean);
  th.append(h('div', { class: 'bot intro' }, h('div', { class: 'say' }, '필요한 문서를 찾아 열고, 근거가 되는 곳을 짚어 드려요.'), h('div', { class: 'note' }, '조항, 기록, LOT, 날짜 무엇이든요.'),
    h('div', { class: 'chips' }, eg.map(t => h('button', { onclick: () => ask(t) }, t)))));
  const hd = h('div', { class: 'hd' }, cic('spark'), h('div', {}, h('b', {}, '앤디'), h('span', { class: 'cx', id: 'chatCx' })), h('button', { title: '닫기 ( Esc )', onclick: () => win.classList.remove('on') }, ic('x')));
  fill(win, hd, h('p', { class: 'exn' }, '여기서는 AI 대신 예시 문서 안에서만 찾아요.'), th, h('form', { onsubmit: e => { e.preventDefault(); const v = inp.value.trim(); if (v) { inp.value = ''; fit(); ask(v); } } }, inp,
    h('button', { type: 'button', class: 'mic', title: '말로 묻기 ( V )', onclick: () => listen() }, ic('mic')), h('button', { class: 'send', title: '보내기' }, ic('up'))));
  S.chatInp = inp; S.chatFit = fit;
  fill($('#askbtn'), ic('spark'), h('span', {}, '앤디에게 묻기'), h('kbd', {}, 'C')); $('#askbtn').onclick = () => toggleChat();
  // 머리 줄을 잡고 끌면 창이 옮겨지고, 놓은 자리를 기억한다
  hd.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button')) return;
    const r = win.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    hd.setPointerCapture(e.pointerId); win.classList.add('drag');
    const move = ev => placeChat(ev.clientX - dx, ev.clientY - dy);
    const up = () => { hd.removeEventListener('pointermove', move); win.classList.remove('drag'); store.set('chatPos', JSON.stringify([parseFloat(win.style.left), parseFloat(win.style.top)])); };
    hd.addEventListener('pointermove', move); hd.addEventListener('pointerup', up, { once: true });
  });
  const saved = (() => { try { return JSON.parse(store.get('chatPos', 'null')); } catch { return null; } })();
  if (saved && innerWidth > 760) { win.style.left = saved[0] + 'px'; win.style.top = saved[1] + 'px'; win.style.right = win.style.bottom = 'auto'; }
}
// 말로 묻기: 크롬 음성 인식으로 받아 적고, 말을 멈추면 그대로 묻는다
const VOICE_PAUSE = 2000, VOICE_WAIT = 8000;
let REC = null;
function listen() {
  const win = $('#chat'), form = win.querySelector('form'), inp = S.chatInp;
  if (REC) { REC.stop(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  toggleChat(true);
  if (!SR) { chatAdd(botMsg('말로 묻기는 크롬에서 쓸 수 있어요.')); return; }
  const r = REC = new SR(); r.lang = 'ko-KR'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
  let said = '', err = '', timer = setTimeout(() => r.stop(), VOICE_WAIT);
  const ph = inp.placeholder;
  win.classList.add('listen'); form.classList.add('listen'); inp.value = ''; S.chatFit(); inp.placeholder = '말씀하세요'; chatCtx();
  r.onresult = e => { said = [...e.results].map(x => x[0].transcript).join(''); inp.value = said; S.chatFit(); clearTimeout(timer); timer = setTimeout(() => r.stop(), VOICE_PAUSE); };
  r.onerror = e => { err = e.error; };
  r.onend = () => {
    clearTimeout(timer); REC = null; win.classList.remove('listen'); form.classList.remove('listen'); inp.placeholder = ph; chatCtx();
    const q = said.trim(); inp.value = ''; S.chatFit();
    if (q) return ask(q);
    if (err === 'not-allowed' || err === 'service-not-allowed') return chatAdd(botMsg('마이크를 쓸 수 있게 허락해 주세요.'));
    if (err !== 'aborted') chatAdd(botMsg('잘 못 들었어요. 다시 말해 주세요.', ['마이크를 누르거나 V 키를 누르고 말하면 돼요.']));
  };
  try { r.start(); } catch { REC = null; }
}
function chatAdd(el) { const th = $('#chatTh'); th.querySelector('.intro')?.remove(); th.append(el); th.scrollTop = th.scrollHeight; chatCtx(); }
// 머리 줄: 지금 보고 있는 문서와 쪽(무엇을 기준으로 찾는지)
function chatCtx() { const cx = $('#chatCx'); if (cx) cx.textContent = $('#chat').classList.contains('listen') ? '듣고 있어요' : V.d ? `${V.d._it.code} ${V.page}쪽 보는 중` : '문서를 찾고 짚어 드려요'; }
function botMsg(say, steps = [], chips = [], tag = '') {
  return h('div', { class: 'bot' }, tag ? h('div', { class: 'tg' }, tag) : null, h('div', { class: 'say' }, say), steps.filter(Boolean).map(s => h('div', { class: 'stl' }, s)),
    chips.length ? h('div', { class: 'chips' }, chips.map(([l, fn, note]) => h('button', { onclick: fn }, l, note ? h('small', {}, note) : null))) : null);
}
// 고쳐 달라는 말: 보기 전용이라 원본 위치만 알려 준다
const EDIT_RE = /(고쳐\s*(줘|주세요|놔)|수정해\s*(줘|주세요)|덮어\s*써|삭제해|입력해\s*(줘|주세요)|적어\s*(줘|주세요)|(합격|불합격|판정|값|날짜|숫자).{0,8}(바꿔|넣어)\s*(줘|주세요))/;
function refuseMsg() {
  const d = V.d, where = () => chatAdd(botMsg(d && d.src ? '원본은 여기에 있어요.' : '원본은 문서원본 폴더에 있어요.', d && d.src ? [d.src] : []));
  return botMsg('여기서는 고칠 수 없어요.', ['기록은 통제된 원본에서만 고쳐요. 이 화면은 보기 전용이에요.'], [['원본 위치 보기', where]]);
}
const ctlChips = () => [...(V.hls.length ? [['형광펜 지우기', clearHL]] : []), ['쪽 맞춤', () => fitTo('page')], ['폭 맞춤', () => fitTo('width')]];
// 화면 조작만 하는 말은 바로 처리한다(서버를 거치지 않는다)
const LOCAL = [
  [/(지워|지우기|형광.*(꺼|없애))/, () => { clearHL(); return '형광펜을 지웠어요.'; }],
  [/^(더\s*)?(크게|확대)/, () => { zoom(1.4); return '크게 했어요.'; }],
  [/^(더\s*)?(작게|축소)/, () => { zoom(1 / 1.4); return '작게 했어요.'; }],
  [/폭\s*(맞춰|맞춤)|가로\s*(맞춰|꽉)/, () => { fitTo('width'); return '폭에 맞췄어요.'; }],
  [/(쪽|페이지)\s*(맞춰|맞춤)|한\s*(쪽|장)\s*다/, () => { fitTo('page'); return '한 쪽이 다 보이게 맞췄어요.'; }],
  [/^다음\s*(쪽|장|페이지)/, () => { toPage(Math.min(V.pages.length, V.page + 1)); return '다음 쪽이에요.'; }],
  [/^(이전|앞)\s*(쪽|장|페이지)/, () => { toPage(Math.max(1, V.page - 1)); return '앞 쪽이에요.'; }],
  [/^(\d+)\s*(쪽|페이지)/, m => { const p = Math.min(V.pages.length, Math.max(1, +m[1])); toPage(p); return `${p}쪽이에요.`; }],
];
async function ask(q) {
  toggleChat(true);
  chatAdd(h('div', { class: 'me' }, q));
  if (EDIT_RE.test(q)) return chatAdd(refuseMsg());
  if (V.d) for (const [re, fn] of LOCAL) { const m = q.match(re); if (m) return chatAdd(botMsg(fn(m))); }
  const r = search(q, 30), n = r.clauses.length + r.recs.length, top = r.clauses[0] || r.recs[0];
  const first = r.lots.length ? `LOT ${r.lots.slice(0, 2).map(l => heatShow(l['Heat No'])).join(', ')}` : top ? `${top.d.code} ${top.title}${n > 1 ? ` 외 ${n - 1}곳` : ''}` : '';
  const wait = h('div', { class: 'bot' }, h('div', { class: 'say' }, '찾는 중이에요'), first ? h('div', { class: 'stl' }, first) : null, h('div', { class: 'pbar2' }, h('i')));
  chatAdd(wait); await new Promise(res => setTimeout(res, 450)); wait.remove();
  return localAnswer(q, r);
}
const IDX_TAG = '색인으로 찾음';
const hlSeen = () => new Promise(r => setTimeout(() => r(document.querySelectorAll('#stage .hl').length), 700));
async function localAnswer(q, r) {
  const rawHit = x => r.T.raw.filter(w => x.d.ns[x.p - 1].includes(w)).length;
  const recFirst = (r.T.mon || r.T.date || r.T.heat) && r.recs[0];
  const top = r.lots[0] ? null : recFirst ? r.recs[0] : r.clauses[0] && (!r.recs[0] || rawHit(r.clauses[0]) >= rawHit(r.recs[0])) ? r.clauses[0] : r.recs[0];
  if (r.lots[0] && !top) { const b = r.lots[0]['Heat No'], st = lotSteps(b); openLot(b); return chatAdd(botMsg(`LOT ${heatShow(r.lots[0]['Heat No'])} 작업기록을 열었어요.`, ['번호가 적힌 곳에 형광펜을 칠했어요', `이어진 기록 ${st.length}개`], st.filter(s => s.d.code !== 'FM-14').slice(0, 4).map(s => [STEP_NAME[s.d.code], () => openDoc(s.d, s.p, b), s.d.code]), IDX_TAG)); }
  if (!top) return chatAdd(botMsg('맞는 곳을 찾지 못했어요.', ['다른 말로 다시 물어봐 주세요.']));
  const hl = top.d.outline.length && r.clauses[0] === top ? clauseHL(top) : hlTerms(top.d, top.p, r.T);
  await openAndWait(top.d, top.p, hl);
  const n = hl.length ? await hlSeen() : 0;
  chatAdd(botMsg(`${top.d.code} ${top.title.replace(/\s+/g, ' ')}, ${top.p}쪽을 열었어요.`, n ? [`「${hl.join('」, 「')}」에 형광펜을 칠했어요`] : [], [...others(top, r), ...ctlChips().slice(0, n ? 1 : 0)], IDX_TAG));
}
// 다른 문서에서 찾은 곳도 둘까지 권한다
function others(top, r) {
  const seen = new Set([top.d._it]), out = [];
  for (const c of [...r.clauses, ...r.recs].sort((a, b) => b.score - a.score)) { if (seen.has(c.d._it) || out.length > 1) continue; seen.add(c.d._it);
    out.push([`${c.d.code || '가이드'} ${c.title.replace(/\s+/g, ' ')}`, () => openDoc(c.d, c.p, '', hlTerms(c.d, c.p, r.T)), c.p + '쪽']); }
  return out;
}
// 앤디가 문서를 열 때: 그 문서가 다 뜰 때까지 기다린다
function openAndWait(d, p, hl) {
  return new Promise(res => { openDoc(d, p, '', hl || []);
    const t0 = Date.now(), iv = setInterval(() => { if ((V.d === d && V.pdf && V.pages.length) || Date.now() - t0 > 8000) { clearInterval(iv); setTimeout(res, 150); } }, 80); });
}
// ───── 현장 ─────
const FIELD_STEPS = [['현장 기록', '작업자가 폰으로 LOT, 일상점검, 브리넬을 적어요. 처음에 이름을 고르면 그 사람이 할 일만 보여요.'], ['올리기', '올리기를 누르면 바로 사무실로 올라가요. 신호가 없으면 폰에 두었다가 연결되는 대로 저절로 올려요.'],
  ['데이터화', '받은 기록은 받은 기록함에 따로 쌓여요. 담당자가 내용을 확인한 뒤 원본 양식에 옮겨 넣어요.'], ['원본', '통제본 xlsx와 docx가 기준이에요. 기록은 늘 원본에 먼저 들어가고, 새 양식은 이 원본을 읽어 다시 그려요.'],
  ['엔진', '원본을 데이터로 옮기고, 모든 문서를 같은 규칙으로 PDF로 뽑아요. 손으로 옮겨 적지 않아 원본과 값이 같아요.'], ['새 양식', '뽑은 PDF가 이 사이트에 올라와요. 문서와 LOT에서 바로 찾아볼 수 있어요.']];
// 폰 목업: 이름 고르기 → 할 일 → 적기 → 올리기. 적은 것은 이 화면 안에서만 머문다
const FA = { who: '', at: '', done: {} };
function fieldApp() {
  const box = h('div', { class: 'fa' }), lot = lotsByDate()[0], heat = lot ? heatShow(lot['Heat No']) : '', draw = () => fill(box, view()), to = at => { FA.at = at; draw(); };
  const bar = (t, back) => h('div', { class: 'fa-h' }, back ? h('button', { title: '뒤로', onclick: () => to('') }, ic('left')) : null, h('b', {}, t));
  const JOBS = [['lot', 'LOT 작업기록', heat, 'flame'], ['day', '일상점검', '오늘 다섯 곳', 'list'], ['hb', '경도 시험', '여섯 곳 재기', 'gauge']];
  const CHECKS = ['로 외관과 소리', '조절계와 기록계 값 비교', '급랭 탱크 수위', '물 온도 20 ~ 38 °C', '크레인 와이어'];
  const pickBtns = (list, on, fn) => h('div', { class: 'fa-p' }, list.map(x => h('button', { class: x === on ? 'on' : '', onclick: () => fn(x) }, x)));
  const save = k => h('button', { class: 'fa-go', onclick: () => { FA.done[k] = 1; to('ok'); } }, '올리기');
  const val = FA.v ||= { step: '급랭', delay: 7, ok: {}, hb: [98, 101, 99, 100, 102, 98] };
  const num = (label, v, set, unit) => h('div', { class: 'fa-n' }, h('span', {}, label), h('button', { title: '줄이기', onclick: () => { set(v - 1); draw(); } }, ic('minus')), h('b', {}, v, h('i', {}, unit)), h('button', { title: '늘리기', onclick: () => { set(v + 1); draw(); } }, ic('plus')));
  function view() {
    if (!FA.who) return [bar('누구세요?'), h('p', { class: 'fa-s' }, '고른 사람이 할 일만 보여요.'), (S.idx.hr?.ppl || []).map(p => h('button', { class: 'fa-r', onclick: () => { FA.who = p['성명']; to(''); } }, h('i', {}, p['성명'][0]), h('span', {}, h('b', {}, p['성명']), h('small', {}, p['직무 분류'])), ic('right')))];
    if (FA.at === 'ok') return h('div', { class: 'fa-ok' }, h('i', {}, ic('check')), h('b', {}, '올렸어요'), h('p', {}, '담당자가 확인한 뒤 원본 양식에 옮겨요.'), h('button', { class: 'fa-go', onclick: () => to('') }, '할 일로'));
    if (FA.at === 'lot') return [bar('LOT 작업기록', 1), h('div', { class: 'fa-c dark' }, h('small', {}, 'Heat No'), h('b', {}, heat), h('small', {}, `${lot['부품명']} · ${lot['수량']} EA`)), h('p', { class: 'fa-l' }, '공정'), pickBtns(['용체화', '급랭', '시효'], val.step, x => { val.step = x; draw(); }),
      val.step === '급랭' ? num('급랭 지연', val.delay, v => val.delay = Math.max(1, v), '초') : h('div', { class: 'fa-n' }, h('span', {}, '설정 온도'), h('b', {}, val.step === '용체화' ? 530 : 175, h('i', {}, '°C'))),
      h('p', { class: 'fa-s' + (val.step === '급랭' && val.delay > 10 ? ' bad' : '') }, val.step === '급랭' ? (val.delay > 10 ? '10초를 넘었어요. 품질팀에 알려 주세요.' : '10초 안이에요.') : '작업표준서와 같은 값이에요.'), save('lot')];
    if (FA.at === 'day') { const left = CHECKS.filter((_, i) => !val.ok[i]).length; return [bar('일상점검', 1), CHECKS.map((x, i) => h('button', { class: 'fa-r ck' + (val.ok[i] ? ' on' : ''), onclick: () => { val.ok[i] = !val.ok[i]; draw(); } }, h('span', {}, h('b', {}, x)), h('i', {}, ic('check')))), left ? h('p', { class: 'fa-s' }, `${left}곳 남았어요.`) : save('day')]; }
    if (FA.at === 'hb') { const av = val.hb.reduce((a, b) => a + b, 0) / 6; return [bar('경도 시험', 1), h('div', { class: 'fa-c dark' }, h('small', {}, '평균'), h('b', {}, av.toFixed(1) + ' HBW'), h('small', {}, heat)), val.hb.map((v, i) => num(`${i + 1}번`, v, x => val.hb[i] = x, '')), save('hb')]; }
    return [h('div', { class: 'fa-h' }, h('b', {}, `${FA.who} 님`), h('button', { class: 'tx', onclick: () => { FA.who = ''; to(''); } }, '바꾸기')), h('p', { class: 'fa-s' }, `오늘 할 일 ${JOBS.filter(j => !FA.done[j[0]]).length}개`),
      JOBS.map(([k, t, s, i]) => h('button', { class: 'fa-c', onclick: () => to(k) }, h('i', {}, ic(FA.done[k] ? 'check' : i)), h('b', {}, t), h('small', {}, FA.done[k] ? '올렸어요' : s)))];
  }
  draw(); return box;
}
const hhmm = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
function fitPhone() {
  const bx = $('.phbox'); if (!bx) return;
  if (innerWidth <= 760) { bx.style.cssText = ''; bx.firstChild.style.cssText = ''; return; } // 휴대폰에서는 기기 그림 없이 그대로 보인다
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), k = Math.max(.3, Math.min(.8, ($('#page').clientHeight - 15.5 * rem) / 1104, (bx.parentElement.clientWidth - 3 * rem) / 540));
  bx.firstChild.style.transform = `scale(${k})`; bx.style.width = 540 * k + 'px'; bx.style.height = 1104 * k + 'px';
}
function pageField() {
  const lot = lotsByDate()[0], heat = lot && lot['Heat No'], posts = S.idx.docs.filter(d => d.kind === '게시물');
  setPage('field', 'field', '현장 · ' + BRAND,
    head(`현장기록 앱 · 게시물 ${posts.length}장`, '현장'),
    h('div', { class: 'fieldp' },
      h('section', { class: 'card dark fph' }, h('div', { class: 'ch' }, h('h2', {}, '현장기록 앱'), h('span', { class: 'sp' }), h('span', { class: 'chip' }, '눌러 보는 예시')), h('p', { class: 'demo' }, '예시라서 올려도 저장되지 않아요. 실제로는 사무실로 올라가요.'),
        h('div', { class: 'phbox' }, h('div', { class: 'phone' },
          h('div', { class: 'scr' }, h('div', { class: 'sb' }, h('span', { id: 'clock' }, hhmm()), h('img', { src: D + 'vendor/status_icons.svg', alt: '' })), fieldApp()),
          h('img', { class: 'bz', src: D + 'vendor/iphone18pro.png', alt: '' }))),
        ),
      h('div', { class: 'col' },
        card('현장에서 문서까지', '여섯 단계', null, h('div', { class: 'fsteps' }, FIELD_STEPS.map((x, i) => h('div', { class: 'fs' }, h('span', { class: 'n' }, i + 1), h('div', {}, h('b', {}, x[0]), h('p', {}, x[1])))))),
        h('div', { class: 'frow' },
          lot ? h('section', { class: 'card lime fnew', onclick: () => openLot(heat) }, h('div', { class: 'hh' }, cic('doc'), h('span', { class: 't' }, '가장 최근에 올라온 기록'), h('span', { class: 'sp' }), h('span', { class: 'chip' }, 'FM-14')), h('b', {}, heatShow(heat)), h('small', {}, `${lot['부품명'] || ''} · 작업기록지 열기`)) : null,
          h('section', { class: 'card fnew', onclick: () => go('#/docs') }, h('div', { class: 'hh' }, cic('layers'), h('span', { class: 't' }, '현장 게시물'), h('span', { class: 'sp' })), h('b', {}, posts.length, h('i', {}, '장')), h('small', {}, '공정조건 · 설비표찰 · 구역 표지 · 문서에서 보기'))))));
  fitPhone(); clearInterval(S.clockT); S.clockT = setInterval(() => { const c = $('#clock'); if (c) c.textContent = hhmm(); else clearInterval(S.clockT); }, 10000);
}

// ───── 예시 자료 안내 ─────
// 같은 방문에서는 한 번만 스스로 뜬다. 저장이 막힌 브라우저에서는 이 창이 열려 있는 동안만 기억한다
let noticeSeen = false;
const visit = { get: () => { try { return noticeSeen || sessionStorage.getItem('qs-demo.notice') === '1'; } catch { return noticeSeen; } }, set: () => { noticeSeen = true; try { sessionStorage.setItem('qs-demo.notice', '1'); } catch {} } };
function buildNotice() {
  const shut = () => { visit.set(); dlg.close(); };
  const dlg = h('dialog', { id: 'exm', 'aria-labelledby': 'exmT', 'aria-describedby': 'exmB' }, h('div', { class: 'in' },
    h('h2', { id: 'exmT' }, '예시 자료로 채운 화면입니다'),
    h('div', { id: 'exmB' },
      h('p', {}, '실제 회사에서 쓰는 시스템이라 회사 자료는 공개할 수 없습니다. 회사 이름, 사람, 부품, 번호, 문서는 모두 새로 지은 예시로 바꿨습니다.'),
      h('p', {}, '메뉴와 화면 구성, LOT를 따라가는 여섯 단계는 실제와 같습니다. 문서와 심사 문항 수는 실제보다 적습니다.')),
    h('button', { class: 'btn', type: 'button', autofocus: '', onclick: shut }, '둘러보기')));
  document.body.append(dlg);
  dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });   // 카드 바깥
  dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  // 열려 있는 동안 글쇠는 이 카드만 받는다(뒤 화면의 단축키와, 이 화면을 품은 쪽의 Esc로 넘어가지 않는다)
  addEventListener('keydown', e => { if (!dlg.open) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); shut(); } else dlg.classList.add('key'); }, true);
  const open = () => { if (!dlg.open) { dlg.classList.remove('key'); dlg.showModal(); } };
  $('#built').onclick = open;
  dlg.classList.toggle('emb', self !== top);
  if (visit.get()) return;
  // 다른 화면 안에 작게 놓였을 때는 들어와서 쓰기 시작할 때 띄운다. 닫지 않고 나가면 다음에 들어올 때 다시 띄운다
  if (self === top) return open();
  let t; const come = () => { clearTimeout(t); if (!visit.get()) t = setTimeout(open, 420); };
  addEventListener('focus', come); addEventListener('blur', () => { clearTimeout(t); if (dlg.open && !visit.get()) dlg.close(); });
  if (document.hasFocus()) come();
}

// ───── 시작 ─────
addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName), chat = $('#chat');
  if (e.key === 'Escape' && chat.classList.contains('on') && !$('#pal').classList.contains('on')) { chat.classList.remove('on'); document.activeElement?.blur(); return; }
  if (e.key === '/' && !typing) { e.preventDefault(); $('#find input').focus(); return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[cCㅊ]$/.test(e.key)) { e.preventDefault(); return toggleChat(true); }
  if (/^[vVㅍ]$/.test(e.key)) { e.preventDefault(); return listen(); }
  if (document.body.dataset.pg !== 'doc') return;
  if (e.key === '\\') return togglePane('all');
  if (V.set) { const { i, n, r, refs } = V.set;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); return setGo(e.key === 'ArrowRight' ? 1 : -1); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && refs.length > 1) { e.preventDefault(); const j = r + (e.key === 'ArrowDown' ? 1 : -1); if (j >= 0 && j < refs.length) go(`#/set/${i}/${n}?r=${j}`); return; }
    if (e.key === 'Escape') return go('#/audit');
  }
  if (!V.d) return;
  if (e.key === 'ArrowLeft' && V.step) V.step(-1);
  else if (e.key === 'ArrowRight' && V.step) V.step(1);
  else if (e.key === '+' || e.key === '=') zoom(1.2);
  else if (e.key === '-') zoom(1 / 1.2);
  else if (e.key === '0') fitTo(V.fit);
});
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (V.pdf && $('#stage')) relayout(); fitPhone(); fitHome(); }, 150); });
addEventListener('hashchange', route);
(async () => {
  S.idx = await (await fetch(D + 'index.json')).json();
  build(); buildChat(); setupFind(); route(); buildNotice();
})();
