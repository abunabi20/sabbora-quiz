/* ================= paper exams + bubble answer sheets + photo grading (OMR) ================= */
/* ---------- sheet geometry (mm on A4) shared by the printed sheet and the reader ---------- */
const PG_MK = [[20, 52], [190, 52], [190, 282], [20, 282]], PG_MS = 10, PG_DOT = [34, 52], PG_DS = 6;
function pgGeom(n) {
  const cols = n <= 20 ? 1 : 2, R = Math.ceil(n / cols), top = 80, bottom = 268;
  const rowH = Math.min(12, (bottom - top) / R), r = Math.min(3.7, rowH * .36), sp = 14, wB = 22 + 3 * sp, gap = 18;
  const total = cols * wB + (cols - 1) * gap, start = 105 + total / 2;
  const rows = []; for (let i = 0; i < n; i++) { const c = Math.floor(i / R), k = i % R, xr = start - c * (wB + gap), y = top + rowH * (k + .5); rows.push({ num: [xr - 4, y], b: [0, 1, 2, 3].map(j => [xr - 18 - j * sp, y]) }); }
  const heads = Array.from({ length: cols }, (_, c) => { const xr = start - c * (wB + gap); return [0, 1, 2, 3].map(j => [xr - 18 - j * sp, top - 4]); });
  return { rows, r, heads };
}
function pgSheetSVG(ex, opt = {}) {
  const g = pgGeom(ex.n), key = opt.key ? ex.key : null;
  const t = (x, y, s, size = 4, w = 600, anchor = 'middle', fill = '#222') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" text-anchor="${anchor}" fill="${fill}">${esc(s)}</text>`;
  let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="210mm" height="297mm" direction="rtl" font-family="Readex Pro, Tajawal, Noto Sans Arabic, Arial, sans-serif" style="background:#fff">`;
  o += t(105, 15, ex.title, 5.2, 700) + t(105, 22, `${opt.school || ''}${opt.school ? ' · ' : ''}ورقة الإجابة${key ? ' (نموذج الإجابة)' : ''} · عدد الأسئلة ${AR_N(ex.n)}`, 3.6, 500, 'middle', '#555');
  if (!key) o += `${t(196, 33, 'اسم الطالبة: ', 4, 600, 'start')}<line x1="168" y1="34" x2="82" y2="34" stroke="#999" stroke-width=".3"/>${t(76, 33, 'الفصل: ', 4, 600, 'start')}<line x1="62" y1="34" x2="14" y2="34" stroke="#999" stroke-width=".3"/>`;
  o += t(105, 43, key ? 'الدوائر المظللة هي الإجابات الصحيحة' : 'ظلّلي دائرة واحدة لكل سؤال تظليلًا كاملًا بالقلم، ولا تكتبي داخل الإطار', 3.4, 400, 'middle', '#666');
  o += PG_MK.map(([x, y]) => `<rect x="${x - PG_MS / 2}" y="${y - PG_MS / 2}" width="${PG_MS}" height="${PG_MS}" fill="#000"/>`).join('');
  o += `<rect x="${PG_DOT[0] - PG_DS / 2}" y="${PG_DOT[1] - PG_DS / 2}" width="${PG_DS}" height="${PG_DS}" fill="#000"/>`;
  o += `<rect x="28" y="62" width="154" height="210" rx="5" fill="none" stroke="#7fc3a3" stroke-width=".6"/>`;
  o += g.heads.map(h => h.map(([x, y], j) => t(x, y, PG_LET[j], 4.6, 700)).join('')).join('');
  g.rows.forEach((row, i) => {
    o += t(row.num[0] - 3, row.num[1] + 1.6, String(i + 1), 4.4, 600);
    row.b.forEach(([x, y], j) => { const on = key && key[i] === j; o += `<circle cx="${x}" cy="${y}" r="${g.r}" fill="${on ? '#5fb38c' : '#fff'}" stroke="${on ? '#5fb38c' : '#777'}" stroke-width=".35"/>`; });
  });
  o += t(105, 291, 'المربعات السوداء في الأركان لازمة للتصحيح الآلي، فلا تُقصّ ولا تُطوى الورقة', 2.8, 400, 'middle', '#999');
  return o + '</svg>';
}
const PG_FONT = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">';
function pgDocHTML(body, title, font = PG_FONT, margin = '12mm 13mm 12mm') {
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title)}</title>${font}<style>
@page{size:A4;margin:${margin}}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#1f1f1f;font-family:"Readex Pro",Tajawal,"Noto Sans Arabic",Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:210mm;height:297mm;page-break-after:always;break-after:page;overflow:hidden}.sheet:last-child{page-break-after:auto;break-after:auto}.sheet svg{display:block}
.pg{position:relative;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}
.hd{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;border:1.2px solid #c2417a;border-radius:4mm;padding:3mm 5mm;font-size:10.5pt;gap:4mm}.hd .c{text-align:center}.hd .c b{display:block;font-size:14pt;color:#8f2a59}.hd .c span{font-size:9.5pt;color:#555}.hd .l{text-align:left}
.st{display:flex;gap:6mm;margin:4mm 0 2mm;font-size:11pt}.st span{flex:1;border-bottom:1px dotted #888;padding-bottom:1mm}
.ins{background:#fbf0f5;border-radius:3mm;padding:2.5mm 4mm;font-size:9.5pt;line-height:1.7;margin:3mm 0}
.ps{border:1px solid #e3c6d4;border-radius:3mm;padding:3.5mm 5mm;margin:4mm 0 3mm;break-inside:avoid}.ps h3{margin:0 0 1.5mm;font-size:12.5pt;color:#8f2a59}.ps h3 small{font-size:9pt;color:#888;font-weight:500;margin-right:2mm}.ps p{margin:0 0 1.6mm;font-size:11.2pt;line-height:1.95;text-align:justify}
.q{break-inside:avoid;margin:2.6mm 0 3.2mm}.q .t{font-size:11pt;font-weight:600;line-height:1.7}.q .t b{display:inline-grid;place-items:center;min-width:6.5mm;height:6.5mm;border-radius:50%;background:#8f2a59;color:#fff;font-size:9.5pt;margin-left:2mm}
.ch{display:grid;grid-template-columns:1fr 1fr;gap:1.4mm 6mm;margin:1.6mm 9mm 0 0;font-size:10.5pt}.ch.one{grid-template-columns:1fr}.ch div{line-height:1.6}.ch i{font-style:normal;font-weight:700;color:#8f2a59;margin-left:1.5mm}.ch .ok{background:#dff3e8;border-radius:2mm;font-weight:700}
.sk{font-size:8.5pt;color:#888;margin-right:2mm;font-weight:500}.ft{margin-top:5mm;text-align:center;font-size:10pt;color:#666;border-top:1px solid #eee;padding-top:2mm}
.keyt{width:100%;border-collapse:collapse;font-size:10.5pt;margin-top:3mm}.keyt th,.keyt td{border:1px solid #ddd;padding:1.6mm 2mm;text-align:center}.keyt th{background:#fbf0f5}.keyt td.r{text-align:right}
</style></head><body>${body}</body></html>`;
}
function pgBookBody(ex, opt = {}) {
  const key = !!opt.key; let n = 0;
  const qs = p => ex.items.map((it, i) => ({ it, i })).filter(x => x.it.p === p).map(({ it, i }) => { n++; const one = it.ch.some(c => c.length > 34); return `<div class="q"><div class="t"><b>${AR_N(i + 1)}</b>${esc(it.q)}${key ? `<span class="sk">(${esc(PG_SKILLS[it.s])})</span>` : ''}</div><div class="ch ${one ? 'one' : ''}">${it.ch.map((c, j) => `<div class="${key && j === it.a ? 'ok' : ''}"><i>${PG_LET[j]})</i>${esc(c)}</div>`).join('')}</div></div>`; }).join('');
  const parts = ex.passages.map((ps, p) => `<div class="ps"><h3>النص ${p === 0 ? 'الأول' : 'الثاني'}: ${esc(ps.title)}<small>(${esc(ps.kind)})</small></h3>${ps.text.split('\n').map(x => `<p>${esc(x)}</p>`).join('')}</div><p style="font-size:10pt;font-weight:600;margin:1mm 0">اقرئي النص السابق، ثم اختاري الإجابة الصحيحة فيما يأتي:</p>${qs(p)}`).join('');
  return `<div class="pg"><div class="hd"><div>${esc(opt.school || 'المدرسة: ....................')}<br>المادة: لغتي<br>الصف: ${esc(ex.gradeName)}</div><div class="c"><b>${esc(ex.title.replace(' - ', '<br>').replace('<br>', ' '))}</b><span>${key ? 'نموذج الإجابة' : 'مهارات القراءة · ' + AR_N(ex.n) + ' فقرة'}</span></div><div class="l">الزمن: ${AR_N(ex.time)} دقيقة<br>الدرجة: ${AR_N(ex.n)}<br>${esc(opt.teacher ? 'المعلمة: ' + opt.teacher : '')}</div></div>
  ${key ? '' : `<div class="st"><span>اسم الطالبة:</span><span style="flex:.5">الفصل:</span></div><div class="ins"><b>تعليمات:</b> اقرئي كل نص بعناية قبل الإجابة. لكل سؤال إجابة صحيحة واحدة. ظلّلي إجابتك في <b>ورقة الإجابة المنفصلة</b> تظليلًا كاملًا، ولا تكتبي إجاباتك في كراسة الأسئلة.</div>`}
  ${parts}${key ? pgKeyTable(ex) : ''}<div class="ft">${key ? 'نموذج إجابة للمعلمة' : 'انتهت الأسئلة، بالتوفيق والنجاح'}</div></div>`;
}
function pgKeyTable(ex) {
  return `<table class="keyt"><tr><th>الفقرة</th><th>الإجابة</th><th>المهارة</th></tr>${ex.key.map((k, i) => `<tr><td>${AR_N(i + 1)}</td><td><b>${PG_LET[k]}</b></td><td class="r">${esc(ex.skills?.[i] || '')}</td></tr>`).join('')}</table>`;
}
function pgOpenPrint(html) {
  const w = window.open('', '_blank'); if (!w) return toast('اسمح بفتح النوافذ المنبثقة ثم أعد المحاولة');
  w.document.open(); w.document.write(html); w.document.close();
  setTimeout(() => { try { w.focus(); w.print(); } catch { } }, 1200);
}
/* ---------- exams list: built-in Nafs sets + custom keys ---------- */
const pgExams = () => [...Object.values(PG_SETS), ...(S.pgKeys || []).map(k => ({ ...k, n: k.key.length, short: k.title }))];
const pgExam = id => pgExams().find(e => e.id === id);
const pgResOf = id => (S.pgRes || []).filter(r => r.exam === id).sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name, 'ar'));
async function pgLoad() {
  if (S.pgLoading) return; S.pgLoading = true;
  try {
    const f = isAdmin() ? [] : [['by', '==', S.user.uid]];
    const [r, k] = await Promise.all([DB.query('paperRes', f), DB.query('paperKeys', f)]);
    S.pgRes = r; S.pgKeys = k; S.pgLoaded = true;
  } catch (e) { S.pgRes ||= []; S.pgKeys ||= []; S.pgLoaded = true; S.pgErr = e.message; }
  S.pgLoading = false; if (S.view === 'omr') render();
}
VIEWS.omr = () => {
  if (!S.pgLoaded) { pgLoad(); return `<div class="top"><div class="t"><h1>التصحيح الورقي</h1></div></div><p class="muted">جارٍ التحميل…</p>`; }
  const k = S.p.k; if (k && pgExam(k)) return pgExamView(pgExam(k));
  const card = e => { const rs = pgResOf(e.id); const avg = rs.length ? Math.round(sum(rs.map(r => r.pct)) / rs.length) : null; return `<div class="card col" style="gap:10px"><div class="row sp"><b style="font-size:17px">${esc(e.short || e.title)}</b>${e.builtIn ? '<span class="chip br">نافس</span>' : '<span class="chip">مخصص</span>'}</div><p class="small muted">${AR_N(e.n)} فقرة اختيار من متعدد${e.builtIn ? ' · نصان قرائيان · ' + AR_N(e.time) + ' دقيقة' : ''}</p><p class="small">${rs.length ? `صُحّحت ${AR_N(rs.length)} ورقة · المتوسط ${AR_N(avg)}٪` : 'لم تُصحّح أوراق بعد'}</p><button class="btn" data-a="go" data-v="omr" data-k="${e.id}">فتح</button></div>`; };
  return `<div class="top"><div class="t"><h1>التصحيح الورقي</h1><p class="muted">اطبعي الأسئلة وورقة الإجابة، ثم صوّري ورقة كل طالبة بالجوال لتُصحّح فورًا</p></div><button class="btn ghost" data-a="pgNewKey">${ico('plus')} نموذج إجابة جديد</button></div>
  ${S.pgErr ? `<p class="small" style="color:var(--bad)">${esc(S.pgErr)}</p>` : ''}
  <h3 style="margin:6px 0 12px">اختبارات نافس المحاكية الجاهزة</h3><div class="grid g3">${Object.values(PG_SETS).map(card).join('')}</div>
  <h3 style="margin:24px 0 12px">نماذج إجابة لاختباراتك الورقية</h3>${(S.pgKeys || []).length ? `<div class="grid g3">${S.pgKeys.map(x => card({ ...x, n: x.key.length })).join('')}</div>` : '<p class="muted small">أنشئي نموذج إجابة لأي اختبار ورقي (اختيار من متعدد) لتطبعي له ورقة إجابة وتصححيه بالتصوير.</p>'}`;
};
function pgExamView(e) {
  const tab = S.p.t || 'scan', rs = pgResOf(e.id);
  const tabs = [['scan', 'تصحيح الأوراق'], ['res', `النتائج (${AR_N(rs.length)})`], ['print', 'الطباعة']];
  const body = tab === 'res' ? pgResTab(e, rs) : tab === 'print' ? pgPrintTab(e) : pgScanTab(e, rs);
  return `<div class="top"><div class="t"><button class="btn ghost sm" data-a="go" data-v="omr">${ico('back')} الاختبارات</button><h1 style="margin-top:8px">${esc(e.short || e.title)}</h1><p class="muted">${AR_N(e.n)} فقرة · مفتاح الإجابة: ${e.key.map(k => PG_LET[k]).join(' ')}</p></div>${e.builtIn ? '' : `<button class="btn danger ghost" data-a="pgDelKey" data-id="${e.id}">${ico('trash')} حذف النموذج</button>`}</div>
  <div class="tabs" style="margin-bottom:16px">${tabs.map(([t, l]) => `<button class="${tab === t ? 'on' : ''}" data-a="go" data-v="omr" data-k="${e.id}" data-t="${t}">${l}</button>`).join('')}</div>${body}`;
}
/* ---------- print tab ---------- */
function pgPrintTab(e) {
  return `<div class="grid g3">
  ${e.builtIn ? `<div class="card col" style="gap:10px"><b>كراسة الأسئلة</b><p class="small muted">النصان والفقرات الـ${AR_N(e.n)}، جاهزة للطباعة أو الحفظ PDF.</p><button class="btn" data-a="pgPrint" data-w="book">${ico('print')} طباعة / PDF</button></div>` : ''}
  <div class="card col" style="gap:10px"><b>ورقة الإجابة (للتصحيح بالتصوير)</b><p class="small muted">ورقة واحدة لكل طالبة. حدّدي عدد النسخ من نافذة الطباعة.</p><button class="btn" data-a="pgPrint" data-w="sheet">${ico('print')} طباعة / PDF</button></div>
  <div class="card col" style="gap:10px"><b>نموذج الإجابة</b><p class="small muted">للمعلمة فقط${e.builtIn ? '، مع المهارة المقيسة لكل فقرة' : ''}.</p><button class="btn ghost" data-a="pgPrint" data-w="key">${ico('print')} طباعة / PDF</button></div></div>
  <div class="card" style="margin-top:16px"><b>نصائح لتصحيح دقيق</b><ul class="small" style="line-height:2;margin:8px 0 0;padding-right:18px"><li>اطبعي ورقة الإجابة بمقاسها الطبيعي (A4، بدون تصغير «ملاءمة الصفحة» إن أمكن).</li><li>صوّري الورقة كاملة على سطح مستوٍ وإضاءة جيدة، بحيث تظهر المربعات السوداء الأربعة.</li><li>تقبل المنصة الصورة المائلة أو المقلوبة، وتصحح الاتجاه تلقائيًا.</li></ul></div>`;
}
A.pgPrint = el => {
  const e = pgExam(S.p.k), w = el.dataset.w, o = { school: S.settings?.schoolName || '', teacher: S.settings?.teacherName || S.me?.name || '' };
  if (w === 'sheet') return pgOpenPrint(pgDocHTML(`<div class="sheet">${pgSheetSVG(e, o)}</div>`, 'ورقة الإجابة - ' + e.title, PG_FONT, '0'));
  if (w === 'book') return pgOpenPrint(pgDocHTML(pgBookBody(e, o), e.title));
  if (w === 'key') return pgOpenPrint(pgDocHTML(e.builtIn ? pgBookBody(e, { ...o, key: true }) : `<div class="pg"><h2 style="text-align:center">${esc(e.title)} · نموذج الإجابة</h2>${pgKeyTable(e)}</div>`, 'نموذج الإجابة - ' + e.title));
};
/* ---------- scan tab ---------- */
function pgScanTab(e, rs) {
  const cur = S.pgCur?.exam === e.id ? S.pgCur : null;
  const cl = pgClsCur(), stus = students().filter(u => !cl || u.classId === cl).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  const done = new Set(rs.map(r => r.uid).filter(Boolean)); const sel = S.pgStu ?? (stus.find(u => !done.has(u.id))?.id || '');
  const picker = `<div class="card col" style="gap:12px"><div class="grid g2"><label class="f">الفصل<select class="in" data-c="pgCls"><option value="">كل الفصول</option>${myClasses().map(c => `<option value="${c.id}" ${c.id === cl ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
  <label class="f">الطالبة<select class="in" id="pg-stu" data-c="pgStu"><option value="">اسم يُكتب يدويًا (غير مسجلة)</option>${stus.map(u => `<option value="${u.id}" ${u.id === sel ? 'selected' : ''}>${done.has(u.id) ? '✓ ' : ''}${esc(u.name)}</option>`).join('')}</select></label></div>
  ${sel ? '' : '<label class="f">اسم الطالبة<input class="in" id="pg-name" maxlength="80" placeholder="اكتبي الاسم"></label>'}
  <p class="small muted">${AR_N(stus.filter(u => done.has(u.id)).length)} من ${AR_N(stus.length)} صُحّحت أوراقهن في ${cl ? 'هذا الفصل' : 'كل الفصول'}</p>
  <div class="row" style="flex-wrap:wrap"><label class="btn" style="cursor:pointer">${ico('img')} صوّري ورقة الإجابة<input type="file" accept="image/*" hidden data-c="pgShot"></label><button class="btn ghost" data-a="pgManual">إدخال الإجابات يدويًا</button></div><p class="small muted" id="pg-st"></p></div>`;
  return picker + (cur ? pgCurView(e, cur) : '');
}
function pgCurView(e, cur) {
  const ans = cur.answers, score = ans.filter((a, i) => a === e.key[i]).length, pct = Math.round(score / e.n * 100);
  const warn = ans.map((a, i) => a < 0 ? i : -1).filter(i => i >= 0);
  const grid = e.key.map((k, i) => `<div class="pgr ${ans[i] === k ? 'ok' : ans[i] < 0 ? 'nil' : 'bad'}"><span class="n">${AR_N(i + 1)}</span>${[0, 1, 2, 3].map(j => `<button class="pgb ${ans[i] === j ? 'on' : ''} ${j === k ? 'key' : ''}" data-a="pgSet" data-i="${i}" data-j="${j}">${PG_LET[j]}</button>`).join('')}<span class="m">${ans[i] === k ? '✓' : ans[i] === -2 ? 'تظليل مزدوج' : ans[i] < 0 ? 'فارغة' : '✗'}</span></div>`).join('');
  return `<div class="card col" style="gap:12px;margin-top:16px"><div class="row sp" style="flex-wrap:wrap;gap:10px"><div><b style="font-size:18px">${esc(cur.name || 'طالبة')}</b><div class="small muted">${cur.method === 'omr' ? 'قُرئت الورقة آليًا' : cur.method === 'ai' ? 'قرأها الذكاء الاصطناعي' : 'إدخال يدوي'}، راجعي واضغطي على أي خيار لتعديله</div></div><div class="pgscore"><b>${AR_N(score)}</b><span>من ${AR_N(e.n)} · ${AR_N(pct)}٪</span></div></div>
  ${warn.length ? `<p class="small" style="color:var(--warn,#b7791f)">انتبهي: الفقرات ${warn.map(i => AR_N(i + 1)).join('، ')} فارغة أو مظللة أكثر من مرة، تأكدي منها من الورقة.</p>` : ''}
  ${cur.img ? `<details><summary class="small" style="cursor:pointer">عرض الصورة المقروءة</summary><img src="${cur.img}" style="max-width:100%;border-radius:12px;margin-top:8px"></details>` : ''}
  <div class="pggrid">${grid}</div>
  <div class="row" style="justify-content:flex-end;flex-wrap:wrap">${cur.method !== 'ai' && cur.raw && S.ai !== false ? `<button class="btn ghost" data-a="pgAI">${ico('wand')} اقرئيها بالذكاء الاصطناعي</button>` : ''}<button class="btn ghost" data-a="pgCancel">إلغاء</button><button class="btn" data-a="pgSave">${ico('check')} حفظ الدرجة والتالية</button></div></div>`;
}
A.pgCls = el => { S.pgCls = el.value; S.pgStu = null; render(); };
A.pgStu = el => { S.pgStu = el.value; if (S.pgCur) S.pgCur.name = el.value ? userById(el.value)?.name : ''; render(); };
const pgClsCur = () => S.pgCls ?? (myClasses()[0]?.id || '');
const pgWho = () => { const id = $('#pg-stu')?.value || ''; const u = id ? userById(id) : null; return { uid: id, name: u?.name || $('#pg-name')?.value.trim() || S.pgCur?.name || '', classId: u?.classId || pgClsCur() }; };
A.pgManual = () => { const e = pgExam(S.p.k); const w = pgWho(); S.pgCur = { exam: e.id, ...w, answers: Array(e.n).fill(-1), method: 'manual' }; render(); };
A.pgSet = el => { const i = +el.dataset.i, j = +el.dataset.j; const a = S.pgCur.answers; a[i] = a[i] === j ? -1 : j; const y = window.scrollY; render(); window.scrollTo(0, y); };
A.pgCancel = () => { S.pgCur = null; render(); };
A.pgShot = async el => {
  const f = el.files[0]; el.value = ''; if (!f) return; const e = pgExam(S.p.k), st = t => { const x = $('#pg-st'); if (x) x.textContent = t; };
  const w = pgWho(); if (!w.uid && !w.name) return toast('اختاري الطالبة أو اكتبي اسمها أولًا');
  st('جارٍ قراءة الورقة…');
  try {
    const cv = await pgLoadImg(f); const r = pgOMR(cv, e.n);
    const prev = pgOverlay(cv, r, e);
    if (!r.ok) { S.pgCur = { exam: e.id, ...w, answers: Array(e.n).fill(-1), method: 'manual', img: prev, raw: cv.toDataURL('image/jpeg', .85) }; render(); st(''); toast('لم أجد المربعات السوداء الأربعة. صوّري الورقة كاملة بإضاءة جيدة، أو استخدمي الذكاء الاصطناعي أو الإدخال اليدوي'); return; }
    S.pgCur = { exam: e.id, ...w, answers: r.answers, method: 'omr', img: prev, raw: cv.toDataURL('image/jpeg', .85) }; render();
  } catch (err) { console.error(err); st('تعذر قراءة الصورة: ' + err.message); }
};
A.pgAI = async el => {
  const e = pgExam(S.p.k), cur = S.pgCur; el.disabled = true; el.textContent = 'يقرأ الذكاء الاصطناعي…';
  try {
    const out = await gemini(`هذه صورة ورقة إجابة لاختبار فيه ${e.n} سؤالًا مرقمة من 1 إلى ${e.n}، ولكل سؤال أربع دوائر بالترتيب: أ ب ج د (من اليمين إلى اليسار). حدّد الدائرة المظللة في كل سؤال. أعد JSON فقط: {"answers":[...]} بطول ${e.n}، كل عنصر 0 لـ أ و1 لـ ب و2 لـ ج و3 لـ د، و-1 إن لم تُظلل أي دائرة، و-2 إن ظُللت أكثر من دائرة.`, cur.raw);
    const a = (out.answers || []).slice(0, e.n).map(x => [-2, -1, 0, 1, 2, 3].includes(+x) ? +x : -1); while (a.length < e.n) a.push(-1);
    cur.answers = a; cur.method = 'ai'; render();
  } catch (err) { toast(err.message); el.disabled = false; el.textContent = 'اقرئيها بالذكاء الاصطناعي'; }
};
A.pgSave = () => {
  const e = pgExam(S.p.k), cur = S.pgCur; const w = pgWho(); const name = w.name || cur.name; if (!name) return toast('اكتبي اسم الطالبة');
  const score = cur.answers.filter((a, i) => a === e.key[i]).length;
  const d = { exam: e.id, title: e.title, uid: w.uid || '', name, classId: w.classId || '', answers: cur.answers, score, n: e.n, pct: Math.round(score / e.n * 100), method: cur.method, by: S.user.uid, createdAt: now() };
  const id = e.id + '_' + (w.uid || rid(8));
  safe(async () => {
    await DB.set('paperRes', id, d); S.pgRes = [...(S.pgRes || []).filter(r => r.id !== id), { id, ...d }];
    S.pgCur = null; const cl = pgClsCur(), stus = students().filter(u => !cl || u.classId === cl).sort((a, b) => a.name.localeCompare(b.name, 'ar')); const done = new Set(pgResOf(e.id).map(r => r.uid));
    S.pgStu = stus.find(u => !done.has(u.id))?.id || ''; render();
  }, `حُفظت درجة ${name}: ${score} من ${e.n}`);
};
/* ---------- results tab ---------- */
function pgResTab(e, rs) {
  if (!rs.length) return empty('لم تُصحّح أي ورقة بعد', 'check');
  const avg = Math.round(sum(rs.map(r => r.pct)) / rs.length);
  const items = e.key.map((k, i) => { const cnt = [0, 1, 2, 3].map(j => rs.filter(r => r.answers[i] === j).length); return { i, k, ok: Math.round(cnt[k] / rs.length * 100), cnt }; });
  const skills = e.skills ? [...new Set(e.skills)].map(s => { const ix = e.skills.map((x, i) => x === s ? i : -1).filter(i => i >= 0); return { s, n: ix.length, p: Math.round(sum(ix.map(i => items[i].ok)) / ix.length) }; }).sort((a, b) => a.p - b.p) : [];
  const bar = p => `<div style="background:var(--surface2,#f3e8ee);border-radius:8px;height:10px;min-width:80px"><div style="width:${p}%;height:100%;border-radius:8px;background:${p >= 70 ? '#3aa17e' : p >= 50 ? '#e0a23b' : '#d9534f'}"></div></div>`;
  return `<div class="grid g3" style="margin-bottom:16px"><div class="card center"><div class="muted small">عدد الأوراق</div><b style="font-size:28px">${AR_N(rs.length)}</b></div><div class="card center"><div class="muted small">المتوسط</div><b style="font-size:28px">${AR_N(avg)}٪</b></div><div class="card center"><div class="muted small">الإتقان (٨٠٪ فأعلى)</div><b style="font-size:28px">${AR_N(rs.filter(r => r.pct >= 80).length)}</b></div></div>
  <div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button class="btn ghost" data-a="pgSendAll">${ico('send')} إرسال الدرجات للطالبات المسجلات</button><button class="btn ghost" data-a="pgPrintRes">${ico('print')} طباعة النتائج</button></div>
  <div class="card" style="overflow-x:auto"><table class="stack"><thead><tr><th>#</th><th>الطالبة</th><th>الفصل</th><th>الدرجة</th><th>النسبة</th><th></th></tr></thead><tbody>${rs.map((r, i) => `<tr><td>${AR_N(i + 1)}</td><td>${esc(r.name)}</td><td>${esc(r.classId ? clsName(r.classId) : '-')}</td><td><b>${AR_N(r.score)}</b> / ${AR_N(r.n)}</td><td>${AR_N(r.pct)}٪</td><td class="row" style="gap:6px"><button class="btn ghost sm" data-a="pgEdit" data-id="${r.id}">${ico('edit')}</button><button class="btn ghost sm" data-a="pgDel" data-id="${r.id}">${ico('trash')}</button></td></tr>`).join('')}</tbody></table></div>
  ${skills.length ? `<h3 style="margin:22px 0 10px">الأداء حسب المهارة</h3><div class="card col" style="gap:10px">${skills.map(s => `<div class="row sp" style="gap:12px"><span style="flex:1">${esc(s.s)} <span class="small muted">(${AR_N(s.n)} فقرات)</span></span><span style="width:40%">${bar(s.p)}</span><b>${AR_N(s.p)}٪</b></div>`).join('')}</div>` : ''}
  <h3 style="margin:22px 0 10px">تحليل الفقرات</h3><div class="card" style="overflow-x:auto"><table class="stack"><thead><tr><th>الفقرة</th><th>الصحيحة</th><th>نسبة الإجابة الصحيحة</th>${PG_LET.map(l => `<th>${l}</th>`).join('')}</tr></thead><tbody>${items.map(x => `<tr><td>${AR_N(x.i + 1)}</td><td><b>${PG_LET[x.k]}</b></td><td><div class="row" style="gap:8px">${bar(x.ok)}<b>${AR_N(x.ok)}٪</b></div></td>${x.cnt.map((c, j) => `<td style="${j === x.k ? 'font-weight:700;color:#2f8f6c' : ''}">${AR_N(c)}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="small muted" style="margin-top:8px">الفقرات ذات النسبة المنخفضة تحتاج إعادة شرح، والبديل الخاطئ الأكثر اختيارًا يكشف الفهم الخاطئ الشائع.</p></div>`;
}
A.pgEdit = el => { const r = (S.pgRes || []).find(x => x.id === el.dataset.id); if (!r) return; S.pgCls = r.classId || ''; S.pgStu = r.uid || ''; S.pgCur = { exam: r.exam, uid: r.uid, name: r.name, classId: r.classId, answers: [...r.answers], method: r.method }; go('omr', { k: r.exam, t: 'scan' }); if (!r.uid) setTimeout(() => { const x = $('#pg-name'); if (x) x.value = r.name; }, 50); };
A.pgDel = async el => { if (!await ask('حذف هذه النتيجة؟', '', 'حذف', true)) return; safe(async () => { await DB.del('paperRes', el.dataset.id); S.pgRes = S.pgRes.filter(r => r.id !== el.dataset.id); render(); }, 'تم الحذف'); };
A.pgSendAll = async () => {
  const e = pgExam(S.p.k), rs = pgResOf(e.id).filter(r => r.uid); if (!rs.length) return toast('لا توجد طالبات مسجلات في النتائج');
  if (!await ask(`إرسال الدرجة لـ ${rs.length} طالبة؟`, 'تصل كل طالبة رسالة خاصة بدرجتها فقط.', 'إرسال')) return;
  safe(async () => { for (const r of rs) await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to: r.uid, toName: r.name, kind: 'msg', subject: `نتيجة ${e.short || e.title}`, body: `عزيزتي ${r.name}، درجتك في ${e.title}: ${r.score} من ${r.n} (${r.pct}٪). ${r.pct >= 80 ? 'أحسنتِ، أداء متميز!' : r.pct >= 60 ? 'أداء جيد، واصلي التدريب.' : 'تحتاجين مزيدًا من التدريب على مهارات القراءة، وأنا معكِ.'}`, createdAt: now(), readBy: [] }); }, 'تم الإرسال');
};
A.pgPrintRes = () => {
  const e = pgExam(S.p.k), rs = pgResOf(e.id);
  pgOpenPrint(pgDocHTML(`<div class="pg"><h2 style="text-align:center;color:#8f2a59">${esc(e.title)}<br><small style="font-size:11pt;color:#666">كشف الدرجات · ${new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn')}</small></h2><table class="keyt"><tr><th>#</th><th>الطالبة</th><th>الفصل</th><th>الدرجة</th><th>النسبة</th></tr>${rs.map((r, i) => `<tr><td>${AR_N(i + 1)}</td><td class="r">${esc(r.name)}</td><td>${esc(r.classId ? clsName(r.classId) : '-')}</td><td>${AR_N(r.score)} / ${AR_N(r.n)}</td><td>${AR_N(r.pct)}٪</td></tr>`).join('')}</table></div>`, 'كشف الدرجات'));
};
/* ---------- custom answer keys ---------- */
A.pgNewKey = () => {
  const qz = S.quizzes.filter(q => (q.questions || []).some(x => x.type === 'mcq' || x.type === 'tf'));
  openModal(`<h2>نموذج إجابة جديد</h2><p class="small muted" style="margin:6px 0 12px">لأي اختبار ورقي من نوع الاختيار من متعدد (حتى ٤٠ فقرة).</p>
  <label class="f">عنوان الاختبار<input class="in" id="pk-t" maxlength="100" placeholder="مثال: اختبار الفترة الأولى - ثالث متوسط"></label>
  ${qz.length ? `<label class="f" style="margin-top:10px">أو انسخي المفتاح من اختبار في المنصة<select class="in" id="pk-q"><option value="">بدون</option>${qz.map(q => `<option value="${q.id}">${esc(q.title)}</option>`).join('')}</select></label>` : ''}
  <label class="f" style="margin-top:10px">عدد الفقرات<input class="in" id="pk-n" type="number" min="3" max="40" value="20"></label>
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn" data-a="pgKeyNext">التالي</button></div>`);
};
A.pgKeyNext = () => {
  const title = $('#pk-t').value.trim(); const qid = $('#pk-q')?.value; let key;
  if (qid) { const q = quizById(qid), k = S.keys[qid]?.answers || {}; key = (q.questions || []).filter(x => x.type === 'mcq' || x.type === 'tf').slice(0, 40).map(x => x.type === 'tf' ? (k[x.id]?.correct === 'false' ? 1 : 0) : Math.max(0, x.choices.findIndex(c => c.id === k[x.id]?.correct))); }
  else key = Array(Math.max(3, Math.min(40, +$('#pk-n').value || 20))).fill(-1);
  const t = title || (qid ? quizById(qid).title : ''); if (!t) return toast('اكتبي عنوان الاختبار');
  S.pgDraft = { title: t, key }; pgKeyModal();
};
function pgKeyModal() {
  const d = S.pgDraft;
  openModal(`<h2>${esc(d.title)}</h2><p class="small muted" style="margin:6px 0 12px">اضغطي الإجابة الصحيحة لكل فقرة</p><div class="pggrid">${d.key.map((k, i) => `<div class="pgr"><span class="n">${AR_N(i + 1)}</span>${[0, 1, 2, 3].map(j => `<button class="pgb ${k === j ? 'on' : ''}" data-a="pgKeySet" data-i="${i}" data-j="${j}">${PG_LET[j]}</button>`).join('')}</div>`).join('')}</div>
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn" data-a="pgKeySave">حفظ النموذج</button></div>`);
}
A.pgKeySet = el => { const i = +el.dataset.i, j = +el.dataset.j; S.pgDraft.key[i] = j; el.parentElement.querySelectorAll('.pgb').forEach((b, k) => b.classList.toggle('on', k === j)); };
A.pgKeySave = () => {
  const d = S.pgDraft; const miss = d.key.map((k, i) => k < 0 ? i + 1 : 0).filter(Boolean); if (miss.length) return toast('حددي إجابة الفقرات: ' + miss.join('، '));
  const id = 'k' + rid(10), doc = { title: d.title, key: d.key, by: S.user.uid, createdAt: now() };
  safe(async () => { await DB.set('paperKeys', id, doc); S.pgKeys = [...(S.pgKeys || []), { id, ...doc }]; closeModal(); go('omr', { k: id, t: 'print' }); }, 'حُفظ النموذج');
};
A.pgDelKey = async el => { if (!await ask('حذف نموذج الإجابة؟', 'تبقى النتائج المحفوظة لكن لن تظهر هنا.', 'حذف', true)) return; safe(async () => { await DB.del('paperKeys', el.dataset.id); S.pgKeys = S.pgKeys.filter(k => k.id !== el.dataset.id); go('omr'); }, 'تم الحذف'); };
/* ---------- image reading ---------- */
function pgLoadImg(f) {
  return new Promise((res, rej) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c); }; im.onerror = () => rej(new Error('صيغة الصورة غير مدعومة')); im.src = u; });
}
function pgHomog(src, dst) {
  const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  const h = b.map((v, i) => v / A[i][i]); return ([x, y]) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
}
function pgOMR(cv, n) {
  const W = cv.width, H = cv.height, px = cv.getContext('2d').getImageData(0, 0, W, H).data, g = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) g[i] = (px[i * 4] * 299 + px[i * 4 + 1] * 587 + px[i * 4 + 2] * 114) / 1000;
  /* adaptive threshold through an integral image */
  const I = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
  const R = Math.max(8, Math.round(Math.max(W, H) / 14)), bin = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1); for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1); const m = (I[y1 * (W + 1) + x1] - I[y0 * (W + 1) + x1] - I[y1 * (W + 1) + x0] + I[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0)); bin[y * W + x] = g[y * W + x] < m * .7 && g[y * W + x] < 150 ? 1 : 0; } }
  /* connected components */
  const lab = new Int32Array(W * H), comps = [], st = new Int32Array(W * H);
  for (let i = 0; i < W * H; i++) { if (!bin[i] || lab[i]) continue; let sp = 0, c = { n: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1, sx: 0, sy: 0, edge: false }; const id = comps.length + 1; st[sp++] = i; lab[i] = id;
    while (sp) { const p = st[--sp], x = p % W, y = (p - x) / W; c.n++; c.sx += x; c.sy += y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; if (x === 0 || y === 0 || x === W - 1 || y === H - 1) c.edge = true;
      if (x > 0 && bin[p - 1] && !lab[p - 1]) { lab[p - 1] = id; st[sp++] = p - 1; } if (x < W - 1 && bin[p + 1] && !lab[p + 1]) { lab[p + 1] = id; st[sp++] = p + 1; } if (y > 0 && bin[p - W] && !lab[p - W]) { lab[p - W] = id; st[sp++] = p - W; } if (y < H - 1 && bin[p + W] && !lab[p + W]) { lab[p + W] = id; st[sp++] = p + W; } }
    comps.push(c); }
  const cand = comps.filter(c => { const w = c.x1 - c.x0 + 1, h = c.y1 - c.y0 + 1, a = w / h; return !c.edge && c.n > W * H * .00012 && c.n < W * H * .02 && a > .55 && a < 1.8 && c.n / (w * h) > .8; })
    .sort((a, b) => b.n - a.n).slice(0, 8).map(c => ({ x: c.sx / c.n, y: c.sy / c.n, n: c.n }));
  if (cand.length < 4) return { ok: false };
  const order = q => { const cx = sum(q.map(p => p.x)) / 4, cy = sum(q.map(p => p.y)) / 4; const s = [...q].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)); return s; };
  const areaQ = q => Math.abs(sum(q.map((p, i) => p.x * q[(i + 1) % 4].y - q[(i + 1) % 4].x * p.y))) / 2;
  let best = null;
  for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) for (let c = b + 1; c < cand.length; c++) for (let d = c + 1; d < cand.length; d++) {
    const q = [cand[a], cand[b], cand[c], cand[d]], ns = q.map(p => p.n); if (Math.max(...ns) / Math.min(...ns) > 2.6) continue;
    const o = order(q), ar = areaQ(o); if (!best || ar > best.ar) best = { o, ar };
  }
  if (!best || best.ar < W * H * .12) return { ok: false };
  const smp = (pt, rad) => { const [x, y] = pt; let s = 0, k = 0; const r = Math.max(1, rad); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r) continue; const X = Math.round(x + dx), Y = Math.round(y + dy); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; s += g[Y * W + X]; k++; } return k ? s / k : 255; };
  /* pick the rotation whose orientation square is dark */
  let Hm = null, bestDot = 1e9;
  for (let k = 0; k < 4; k++) { const dst = [0, 1, 2, 3].map(i => [best.o[(i + k) % 4].x, best.o[(i + k) % 4].y]); const h = pgHomog(PG_MK, dst); const p0 = h(PG_DOT), p1 = h([PG_DOT[0] + 1, PG_DOT[1]]), mm = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); const v = smp(p0, mm * 1.6); if (v < bestDot) { bestDot = v; Hm = h; } }
  const G = pgGeom(n), p0 = Hm([105, 150]), p1 = Hm([106, 150]), mm = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), rad = Math.max(1, Math.round(G.r * .55 * mm));
  const marks = G.rows.map(row => row.b.map(pt => smp(Hm(pt), rad)));
  const white = [...marks.flat()].sort((a, b) => b - a)[Math.floor(marks.length * 4 * .25)] || 255;
  const answers = marks.map(m => { const bg = Math.max(...m, white * .92); const d = m.map(v => (bg - v) / bg); const ix = [0, 1, 2, 3].sort((a, b) => d[b] - d[a]); const d1 = d[ix[0]], d2 = d[ix[1]]; if (d1 < .2) return -1; if (d2 > .2 && d2 > d1 * .6) return -2; return ix[0]; });
  return { ok: true, answers, H: Hm, rad, corners: best.o };
}
function pgOverlay(cv, r, e) {
  const s = Math.min(1, 900 / Math.max(cv.width, cv.height)), c = document.createElement('canvas'); c.width = cv.width * s; c.height = cv.height * s; const x = c.getContext('2d'); x.drawImage(cv, 0, 0, c.width, c.height);
  if (r.ok) { const G = pgGeom(e.n); x.lineWidth = 3; r.corners.forEach(p => { x.strokeStyle = '#2b6cb0'; x.strokeRect(p.x * s - 10, p.y * s - 10, 20, 20); });
    G.rows.forEach((row, i) => row.b.forEach((pt, j) => { const [X, Y] = r.H(pt); const on = r.answers[i] === j, key = e.key[i] === j; if (!on && !key) return; x.strokeStyle = on ? (key ? '#2f9e6f' : '#d9534f') : '#e0a23b'; x.beginPath(); x.arc(X * s, Y * s, Math.max(5, r.rad * 1.9 * s), 0, 7); x.stroke(); })); }
  return c.toDataURL('image/jpeg', .8);
}
