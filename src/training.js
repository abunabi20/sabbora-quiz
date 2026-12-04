/* ================= التدريب: دروس تفاعلية للتعلم والتدريب (منفصلة عن الاختبارات) ================= */
const BLK = { rule: 'شرح القاعدة', parts: 'مثال تفاعلي (اضغط على الكلمة)', tabs: 'بطاقات الأنواع والأحكام', tree: 'خريطة القرار', cards: 'بطاقات إعراب (اكشف الإجابة)', note: 'تنبيه أو فائدة' };
const lid = () => S.p.id;
const lessonById = id => (S.lessons || []).find(l => l.id === id);
const myPrac = id => (S.pracs || []).find(p => p.id === id + '_' + S.user.uid);
const lessonAud = l => students().filter(u => (l.classIds || []).includes(u.classId) || (l.studentIds || []).includes(u.id));

/* ---------- sounds & voice ---------- */
let sndCtx; const sndOn = () => store.get('qz_snd', true);
function beep(kind) {
  if (!sndOn()) return; try {
    sndCtx ||= new (window.AudioContext || window.webkitAudioContext)(); const t = sndCtx.currentTime;
    const seq = kind === 'ok' ? [[660, 0, .09], [880, .09, .14]] : kind === 'bad' ? [[200, 0, .22]] : [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .25]];
    for (const [f, s, d] of seq) { const o = sndCtx.createOscillator(), g = sndCtx.createGain(); o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + s); g.gain.exponentialRampToValueAtTime(.18, t + s + .02); g.gain.exponentialRampToValueAtTime(.0001, t + s + d); o.connect(g).connect(sndCtx.destination); o.start(t + s); o.stop(t + s + d + .02); }
  } catch { }
}
A.sndToggle = () => { store.set('qz_snd', !sndOn()); render(); };
A.say = el => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(el.dataset.t); u.lang = 'ar-SA'; u.rate = .85; speechSynthesis.speak(u); } catch { toast('القراءة الصوتية غير مدعومة في هذا المتصفح'); } };
const sayBtn = t => `<button class="btn icon sm ghost" data-a="say" data-t="${esc(t)}" title="استمعي للنطق" aria-label="استمعي للنطق">${ico('vol')}</button>`;

/* ---------- block renderers (student view) ---------- */
function partsHTML(b, bi) {
  const re = /\[\[(.+?)\|(.+?)\|(.+?)\]\]/g; let html = '', last = 0, m, k = 0; const plain = b.sentence.replace(re, '$1');
  while ((m = re.exec(b.sentence))) { html += esc(b.sentence.slice(last, m.index)); html += `<button class="pw" data-a="partPick" data-b="${bi}" data-k="${k++}" data-r="${esc(m[2])}" data-x="${esc(m[3])}">${esc(m[1])}</button>`; last = re.lastIndex; }
  html += esc(b.sentence.slice(last));
  return `<div class="card lb"><h3>${esc(b.title || 'تعرّفي على الأركان')}</h3>${b.intro ? `<p class="muted">${esc(b.intro)}</p>` : ''}<div class="psent"><span>${html}</span>${sayBtn(plain)}</div><div class="pinfo" id="pi-${bi}"><b>اضغطي على أي كلمة ملوّنة</b><span>لتعرفي دورها في الجملة</span></div></div>`;
}
A.partPick = el => { $$(`.pw[data-b="${el.dataset.b}"]`).forEach(x => x.classList.toggle('on', x === el)); const box = $('#pi-' + el.dataset.b); box.innerHTML = `<b>${esc(el.dataset.r)}</b><span>${esc(el.dataset.x)}</span>`; box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); beep('ok'); };
function tabsHTML(b, bi) {
  const cur = S.ltab?.[bi] || 0; const it = b.items[cur] || {}; const tones = ['br', 'ok', 'acc', 'gold'];
  return `<div class="card lb"><h3>${esc(b.title || 'الأنواع والأحكام')}</h3><div class="ltabs" role="tablist">${b.items.map((x, i) => `<button role="tab" class="${i === cur ? 'on' : ''}" data-a="lTab" data-b="${bi}" data-i="${i}">${esc(x.name)}</button>`).join('')}</div>
  <div class="grid g2 ltp"><div class="col" style="gap:8px">${it.badge ? `<span class="chip ${tones[cur % 4]}" style="align-self:flex-start">${esc(it.badge)}</span>` : ''}<h3 style="margin:0">${esc(it.name || '')}</h3><p style="white-space:pre-wrap;line-height:1.9">${esc(it.rule || '')}</p></div>
  <div class="lex"><span class="small muted">مثال مُعرَب</span><div class="row" style="flex-wrap:nowrap"><b class="disp" style="font-size:22px">${esc(it.example || '')}</b>${it.example ? sayBtn(it.example) : ''}</div><p class="small">${esc(it.irab || '')}</p></div></div></div>`;
}
A.lTab = el => { S.ltab ||= {}; S.ltab[el.dataset.b] = +el.dataset.i; const y = scrollY; render(); scrollTo(0, y); };
function treeNode(n, path, bi) {
  if (!n) return '';
  if (n.result != null) { const on = S.ltree?.[bi] === path; return `<button class="tres ${on ? 'on' : ''}" data-a="treePick" data-b="${bi}" data-p="${path}"><b>${esc(n.result)}</b><span>${esc(n.rule || '')}</span></button>`; }
  return `<div class="tnode"><div class="tq">${ico('spark', 'style="width:16px"')} ${esc(n.q)}</div><div class="tkids"><div class="tbr"><span class="tlab yes">${esc(n.yesLabel || 'نعم')}</span>${treeNode(n.yes, path + 'y', bi)}</div><div class="tbr"><span class="tlab no">${esc(n.noLabel || 'لا')}</span>${treeNode(n.no, path + 'n', bi)}</div></div></div>`;
}
const treeAt = (root, path) => [...path].reduce((n, c) => n?.[c === 'y' ? 'yes' : 'no'], root);
function treeHTML(b, bi) {
  const sel = S.ltree?.[bi] ? treeAt(b.root, S.ltree[bi]) : null;
  return `<div class="card lb"><h3>${esc(b.title || 'خريطة القرار')}</h3>${b.intro ? `<p class="muted">${esc(b.intro)}</p>` : ''}<div class="tree">${treeNode(b.root, '', bi)}</div>
  <div class="tout">${sel ? `<b class="disp" style="font-size:21px">${esc(sel.example || '')}</b>${sel.example ? sayBtn(sel.example) : ''}<span>${esc(sel.rule || '')}</span>` : '<span class="muted">اتبعي الأسئلة ثم اضغطي على الحكم لتشاهدي مثاله</span>'}</div></div>`;
}
A.treePick = el => { S.ltree ||= {}; S.ltree[el.dataset.b] = el.dataset.p; beep('ok'); const y = scrollY; render(); scrollTo(0, y); };
function cardsHTML(b, bi) {
  return `<div class="card lb"><h3>${esc(b.title || 'تدرّبي على الإعراب')}</h3><p class="muted">${esc(b.intro || 'حاولي إعراب الكلمة المميّزة في ذهنك، ثم اقلبي البطاقة للتحقق.')}</p><div class="flips">${b.items.map((c, i) => { const s = esc(c.sentence).replace(esc(c.word), `<mark>${esc(c.word)}</mark>`); return `<button class="flip" data-a="flip" aria-label="اقلبي البطاقة"><span class="f1"><span>${s}</span><small>اضغطي لكشف الإعراب</small></span><span class="f2"><b>${esc(c.word)}</b>${esc(c.answer)}</span></button>`; }).join('')}</div></div>`;
}
A.flip = el => { el.classList.toggle('on'); if (el.classList.contains('on')) beep('ok'); };
const ruleHTML = b => `<div class="card lb"><h3>${esc(b.title)}</h3><p style="white-space:pre-wrap;line-height:1.95">${esc(b.text)}</p></div>`;
const noteHTML = b => `<div class="lnote"><b>${ico('spark', 'style="width:18px;vertical-align:middle"')} ${esc(b.title || 'فائدة')}</b><p style="white-space:pre-wrap">${esc(b.text)}</p></div>`;
const blockHTML = (b, i) => ({ rule: ruleHTML, parts: partsHTML, tabs: tabsHTML, tree: treeHTML, cards: cardsHTML, note: noteHTML }[b.type] || (() => ''))(b, i);

/* ---------- student: list & lesson page ---------- */
VIEWS.tlist = () => {
  const list = (S.lessons || []).filter(l => l.status === 'published');
  return `<div class="top"><div class="t"><h1>التدريب</h1><p class="muted">دروس تفاعلية تتعلمين منها وتتدربين بلا حدود، بعيدًا عن درجات الاختبارات</p></div></div>
  ${list.length ? `<div class="grid g2">${list.map(l => { const p = myPrac(l.id); return `<article class="qcard" style="--c:${colorOf(l.id)}"><span class="chip br" style="align-self:flex-start">${esc(l.grade || 'لغتي')}</span><h3>${esc(l.title)}</h3><p class="muted small">${esc(l.subtitle || '')}</p><div class="row small muted"><span>${(l.practice || []).length} سؤال تدريبي</span>${p ? `<span class="chip ${p.best >= (l.passPct || 80) ? 'ok' : 'warn'}">أفضل نتيجة ${p.best}%</span>` : ''}</div><button class="btn" style="align-self:flex-start;margin-top:auto" data-a="go" data-v="lesson" data-id="${l.id}" data-from="tlist">${p ? 'تابعي التدريب' : 'ابدئي الدرس'}</button></article>`; }).join('')}</div>` : empty('لا توجد دروس تدريبية بعد', 'spark')}`;
};
VIEWS.lesson = () => {
  const l = lessonById(lid()); if (!l) return VIEWS.tlist(); const p = myPrac(l.id); const staff = isStaff();
  const seen = store.get('qz_lseen_' + l.id, {}); seen.lesson = 1; store.set('qz_lseen_' + l.id, seen);
  const hasTree = l.blocks.some(b => b.type === 'tree' || b.type === 'tabs');
  const steps = [['افهمي القاعدة', 'اقرئي الشرح واضغطي على الأمثلة', 'lsec-1', 1], ...(hasTree ? [['استكشفي الخريطة', 'حدّدي النوع والحكم بخطوات', 'lsec-map', seen.map]] : []), ['اختبري فهمكِ', `${(l.practice || []).length} سؤالًا مع التفسير وشهادة إتمام`, 'lsec-prac', p && p.best >= (l.passPct || 80)]];
  return `<div class="top noprint"><button class="btn ghost" data-a="nav" data-v="${l.id === '__preview' ? 'lessonEd' : staff ? 'lessons' : 'tlist'}">${ico('back')} رجوع</button><button class="btn ghost sm" data-a="sndToggle">${ico('vol')} ${sndOn() ? 'الصوت مفعّل' : 'الصوت مقفل'}</button></div>
  <div class="col" style="gap:20px;max-width:980px;margin-inline:auto">
  <section class="lhero"><div class="col" style="gap:10px"><span class="chip" style="align-self:flex-start;background:rgba(255,255,255,.18);color:#fff;border:0">${esc(l.grade || 'درس تفاعلي')}</span><h1 class="ltitle">${esc(l.title)}</h1><p>${esc(l.subtitle || '')}</p><div class="row"><button class="btn gold" data-a="lJump" data-t="lsec-1">ابدئي الدرس</button><button class="btn" style="background:rgba(255,255,255,.16)" data-a="lJump" data-t="lsec-prac">${ico('quiz')} جرّبي التدريب</button></div></div><div class="lbig">${esc(l.badgeWord || l.title.replace(/^ال/, '').slice(0, 6))}</div></section>
  <section><h2 style="margin-bottom:12px">رحلة التعلّم</h2><div class="grid g3">${steps.map(([t, d, a, done], i) => `<button class="lstep ${done ? 'done' : ''}" data-a="lJump" data-t="${a}"><span class="n">${done ? ico('check', 'style="width:20px"') : i + 1}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></section>
  <div id="lsec-1" class="col" style="gap:16px">${l.blocks.map((b, i) => `<div ${b.type === 'tree' ? 'id="lsec-map"' : ''}>${blockHTML(b, i)}</div>`).join('')}</div>
  <section id="lsec-prac">${pracHTML(l)}</section>
  ${l.leaderboard !== false ? `<section>${boardHTML(l)}</section>` : ''}</div>`;
};
A.lJump = el => { const t = $('#' + el.dataset.t); t?.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (el.dataset.t === 'lsec-map') { const s = store.get('qz_lseen_' + lid(), {}); s.map = 1; store.set('qz_lseen_' + lid(), s); } };

/* ---------- practice engine ---------- */
function pracHTML(l) {
  const P = S.pr?.lid === l.id ? S.pr : null; const qs = l.practice || [];
  if (!qs.length) return '';
  const head = `<div class="row sp" style="margin-bottom:12px"><div><h2>اختبري فهمكِ</h2><p class="muted small">اختاري الإجابة واقرئي التفسير بعد كل سؤال. التدريب لا يُحسب في درجاتك ويمكنك تكراره.</p></div></div>`;
  if (!P) { const p = myPrac(l.id); return head + `<div class="card lstart"><div class="row" style="flex-wrap:nowrap">${ico('quiz', 'style="width:46px;height:46px;color:var(--brand);flex:none"')}<div class="grow"><h3 style="margin:0">تدريب ${esc(l.title)}</h3><p class="small muted">${qs.length} سؤالًا${p ? ` · محاولاتك ${p.attempts} · أفضل نتيجة ${p.best}%` : ''}</p></div><button class="btn" data-a="prStart">${p ? 'تدرّبي مجددًا' : 'ابدئي الآن'}</button>${p?.wrong?.length ? `<button class="btn ghost" data-a="prStart" data-w="1">راجعي أخطاءك (${p.wrong.length})</button>` : ''}</div></div>`; }
  if (P.phase === 'end') {
    const sc = pct(P.correct, P.order.length), stars = sc >= 90 ? 3 : sc >= 70 ? 2 : sc >= 50 ? 1 : 0, pass = sc >= (l.passPct || 80);
    return head + `<div class="card center col" style="align-items:center;gap:12px"><div class="ring" style="width:170px">${ringSVG(sc)}<div class="v"><b style="color:${pctColor(sc)};font-size:40px">${sc}%</b><span class="small muted">${P.correct} من ${P.order.length}</span></div></div><div class="stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div><h2>${sc === 100 ? 'ممتازة! إجاباتك كلها صحيحة' : pass ? 'أحسنتِ، أتقنتِ الدرس' : 'تحتاجين قليلًا من المراجعة، حاولي مرة أخرى'}</h2>
    <div class="row" style="justify-content:center">${P.wrongIds.length ? `<button class="btn" data-a="prStart" data-w="1">راجعي أخطاءك (${P.wrongIds.length})</button>` : ''}<button class="btn ghost" data-a="prStart">أعيدي التدريب</button>${pass && l.certificate !== false ? `<button class="btn gold" data-a="prCert">${ico('cert')} شهادة الإتمام</button>` : ''}</div></div>`;
  }
  const q = qs[P.order[P.i]]; const fb = P.phase === 'fb'; const chosen = P.pick;
  const opts = q.type === 'tf' ? [{ id: 'true', t: 'صحيحة' }, { id: 'false', t: 'خاطئة' }] : q.choices;
  return head + `<div class="card"><div class="row sp small"><span class="chip br">${esc(q.tag || l.title)}</span><span class="muted">السؤال ${P.i + 1} من ${P.order.length}</span></div><div class="bar" style="margin:10px 0 16px"><i style="width:${pct(P.i + (fb ? 1 : 0), P.order.length)}%"></i></div>
  <h3 style="font-size:19px">${esc(q.text)}</h3>${q.example ? `<div class="row" style="flex-wrap:nowrap;margin-top:6px"><b class="disp" style="font-size:24px;color:var(--brand)">${esc(q.example)}</b>${sayBtn(q.example)}</div>` : ''}
  <div class="opts">${opts.map(c => { const cls = fb ? (c.id === q.correct ? 'right' : c.id === chosen ? 'wrong' : '') : c.id === chosen ? 'sel' : ''; return `<button class="opt ${cls}" data-a="prPick" data-v="${c.id}" ${fb ? 'disabled' : ''}><span class="k">${fb && c.id === q.correct ? ico('check', 'style="width:18px"') : fb && c.id === chosen ? ico('x', 'style="width:18px"') : ''}</span><span>${esc(c.t)}</span></button>`; }).join('')}</div>
  ${fb ? `<div class="alert ${chosen === q.correct ? 'br' : 'acc'}" style="margin-top:14px;align-items:flex-start">${ico(chosen === q.correct ? 'check' : 'spark', 'style="width:22px;flex:none"')}<span><b>${chosen === q.correct ? 'إجابة صحيحة!' : 'ليست الإجابة الصحيحة.'}</b> ${esc(q.explain || '')}</span></div>` : ''}
  <div class="row" style="margin-top:16px;justify-content:flex-end">${fb ? `<button class="btn" data-a="prNext">${P.i < P.order.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}</button>` : `<button class="btn" data-a="prCheck" ${chosen ? '' : 'disabled'}>تحقّقي من الإجابة</button>`}</div></div>`;
}
const prR = () => { const y = scrollY; render(); scrollTo(0, y); };
A.prStart = el => { const l = lessonById(lid()); const p = myPrac(l.id); let order = l.practice.map((_, i) => i); if (el.dataset.w && p?.wrong?.length) order = order.filter(i => p.wrong.includes(l.practice[i].id)); if (el.dataset.w && S.pr?.wrongIds?.length) order = l.practice.map((_, i) => i).filter(i => S.pr.wrongIds.includes(l.practice[i].id)); S.pr = { lid: l.id, order: l.shuffle ? shuffle(order) : order, i: 0, phase: 'q', pick: null, correct: 0, wrongIds: [], review: !!el.dataset.w }; prR(); setTimeout(() => $('#lsec-prac')?.scrollIntoView({ behavior: 'smooth' }), 50); };
A.prPick = el => { S.pr.pick = el.dataset.v; prR(); };
A.prCheck = () => { const P = S.pr, l = lessonById(P.lid), q = l.practice[P.order[P.i]]; P.phase = 'fb'; if (P.pick === q.correct) { P.correct++; beep('ok'); } else { P.wrongIds.push(q.id); beep('bad'); } prR(); };
A.prNext = async () => {
  const P = S.pr, l = lessonById(P.lid); if (P.i < P.order.length - 1) { P.i++; P.phase = 'q'; P.pick = null; return prR(); }
  P.phase = 'end'; const sc = pct(P.correct, P.order.length); beep('end'); if (sc >= 80) setTimeout(confetti, 200); prR();
  if (isStaff() || P.review) { if (P.review && !isStaff()) { const p = myPrac(l.id); if (p) { const d = { wrong: (p.wrong || []).filter(id => P.wrongIds.includes(id)), updatedAt: now() }; DB.update('practice', p.id, d).catch(() => { }); Object.assign(p, d); } } return; }
  const pid = l.id + '_' + S.user.uid, p = myPrac(l.id);
  const d = { lessonId: l.id, uid: S.user.uid, name: S.me.name, classId: S.me.classId || '', best: Math.max(p?.best || 0, sc), last: sc, attempts: (p?.attempts || 0) + 1, firstScore: p?.firstScore ?? sc, wrong: P.wrongIds, missed: [...new Set([...(p?.missed || []), ...P.wrongIds])], updatedAt: now(), doneAt: sc >= (l.passPct || 80) ? (p?.doneAt || now()) : (p?.doneAt || 0) };
  try { await DB.set('practice', pid, d); S.pracs = [...(S.pracs || []).filter(x => x.id !== pid), { id: pid, ...d }]; S.board = null; prR(); } catch (e) { console.warn(e); }
};
A.prCert = () => { const l = lessonById(S.pr.lid); const sc = pct(S.pr.correct, S.pr.order.length); openModal(`<div class="cert-print">${certHTML({ theme: 'garden', emblem: 'medal', heading: 'شهادة إتمام', body: `أتمّت بنجاح تدريب درس «${l.title}»\nوحصلت على ${sc}% من الإجابات الصحيحة`, name: S.me.name, teacher: S.settings.teacherName || '', school: S.settings.schoolName || '', date: fmtDate(now()) }, true)}</div><div class="row noprint" style="justify-content:center;margin-top:16px"><button class="btn gold" data-a="printCert">${ico('print')} طباعة الشهادة</button><button class="btn ghost" data-a="close">إغلاق</button></div>`, true); confetti(); };

/* ---------- leaderboard ---------- */
function boardHTML(l) {
  if (!S.board || S.board.lid !== l.id) { S.board = { lid: l.id, rows: null }; DB.query('practice', [['lessonId', '==', l.id]]).then(r => { S.board = { lid: l.id, rows: r }; if (S.view === 'lesson') prR(); }).catch(() => { S.board.rows = []; }); }
  const rows = (S.board.rows || []).filter(r => !S.me.classId || isStaff() || r.classId === S.me.classId).sort((a, b) => b.best - a.best || (a.doneAt || 9e15) - (b.doneAt || 9e15)).slice(0, 30);
  const medal = i => ['#e0a22a', '#9aa7b0', '#c47a45'][i];
  return `<div class="row sp" style="margin-bottom:12px"><div><h2>لوحة الشرف</h2><p class="muted small">أفضل نتيجة لكل طالبة${isStaff() ? '' : ' في فصلك'}</p></div><button class="btn ghost sm" data-a="boardRefresh">${ico('refresh')} تحديث</button></div>
  ${S.board.rows == null ? '<p class="muted">جارٍ التحميل…</p>' : rows.length ? `<div class="card" style="padding:0;overflow:hidden"><table><thead><tr><th>الترتيب</th><th>الطالبة</th><th class="num">أفضل نتيجة</th><th class="num">المحاولات</th></tr></thead><tbody>${rows.map((r, i) => `<tr ${r.uid === S.user.uid ? 'style="background:var(--brandSoft)"' : ''}><td>${i < 3 ? `<b style="color:${medal(i)};font-size:18px">★</b>` : i + 1}</td><td><b>${esc(r.name)}</b>${isStaff() ? `<div class="small muted">${esc(clsName(r.classId))}</div>` : ''}</td><td class="num"><span class="chip ${r.best >= (l.passPct || 80) ? 'ok' : 'warn'}">${r.best}%</span></td><td class="num">${r.attempts}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card flat center muted">كوني أول من يُكمل التدريب!</div>'}`;
}
A.boardRefresh = () => { S.board = null; prR(); };

/* ================= teacher: lessons list, editor, stats ================= */
VIEWS.lessons = () => {
  const list = [...(S.lessons || [])].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return `<div class="top"><div class="t"><h1>التدريب</h1><p class="muted">دروس تفاعلية للتعلّم والتدريب الحر، منفصلة عن الاختبارات ودرجاتها</p></div>${isAdmin() ? `<div class="row"><button class="btn" data-a="lessonNew">${ico('plus')} درس جديد</button><button class="btn soft" data-a="lessonTplPick">${ico('spark')} دروس جاهزة</button><button class="btn acc" data-a="lessonAIOpen">${ico('wand')} توليد درس بالذكاء</button></div>` : ''}</div>
  ${list.length ? `<div class="grid g2">${list.map(l => { const ps = (S.pracs || []).filter(p => p.lessonId === l.id), aud = lessonAud(l); return `<article class="qcard" style="--c:${colorOf(l.id)}"><div class="row sp"><h3>${esc(l.title)}</h3>${l.status === 'published' ? '<span class="chip ok">منشور</span>' : '<span class="chip">مسودة</span>'}</div><p class="small muted">${esc(l.subtitle || '')}</p>
  <div class="row small muted"><span>${l.blocks.length} أقسام</span><span>${(l.practice || []).length} سؤال</span>${(l.classIds || []).map(c => `<span class="chip br">${esc(clsName(c))}</span>`).join('')}</div>
  <div><div class="row sp small"><span>تدرّبت ${ps.length} من ${aud.length}</span><b>${r1(avg(ps.map(p => p.best)))}%</b></div><div class="bar" style="margin-top:6px"><i style="width:${pct(ps.length, aud.length)}%"></i></div></div>
  <div class="row" style="margin-top:auto"><button class="btn sm" data-a="go" data-v="lesson" data-id="${l.id}" data-from="lessons">${ico('eye')} عرض</button><button class="btn sm ghost" data-a="lessonStats" data-id="${l.id}">${ico('chart')} المتابعة</button>${isAdmin() ? `<button class="btn sm soft" data-a="lessonEdit" data-id="${l.id}">${ico('edit')} تعديل</button><button class="btn icon sm danger" data-a="lessonDel" data-id="${l.id}">${ico('trash')}</button>` : ''}</div></article>`; }).join('')}</div>` : empty('أنشئ أول درس تفاعلي، أو أضف الدرس الجاهز وعدّل عليه', 'spark')}`;
};
const newLesson = () => ({ title: '', subtitle: '', grade: '', badgeWord: '', classIds: myClasses().length === 1 ? [myClasses()[0].id] : [], studentIds: [], blocks: [], practice: [], passPct: 80, leaderboard: true, certificate: true, shuffle: false, status: 'draft' });
A.lessonNew = () => { S.le = newLesson(); go('lessonEd'); };
A.lessonEdit = el => { S.le = clone(lessonById(el.dataset.id)); go('lessonEd'); };
A.lessonDel = async el => { const l = lessonById(el.dataset.id); if (await ask('حذف الدرس؟', esc(l.title), 'حذف', true)) safe(async () => { await DB.del('lessons', l.id); await reload(); }, 'تم الحذف'); };
A.lessonTplPick = () => openModal(`<h2>${ico('spark', 'style="width:24px;vertical-align:middle"')} دروس جاهزة</h2><p class="muted small" style="margin:8px 0 14px">اختاري الدرس، ثم راجعيه في المحرر وحددي الفصول وانشريه</p><div class="col" style="gap:10px">${Object.entries(LESSON_TPLS).map(([k, t]) => `<button class="item" style="cursor:pointer;text-align:start" data-a="lessonTpl" data-k="${k}"><span class="qnum" style="background:${colorOf(k)}">${esc(t.badgeWord)}</span><div class="grow"><b>${esc(t.title)}</b><div class="small muted">${esc(t.subtitle)} · ${t.practice.length} سؤال</div></div></button>`).join('')}</div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" data-a="close">إغلاق</button></div>`, true);
A.lessonTpl = el => { closeModal(); S.le = { ...newLesson(), ...clone(LESSON_TPLS[el.dataset.k || 'istithna']) }; go('lessonEd'); toast('هذا درس جاهز، راجعيه واختاري الفصول ثم انشريه'); };
A.lessonStats = el => {
  const l = lessonById(el.dataset.id), ps = (S.pracs || []).filter(p => p.lessonId === l.id), aud = lessonAud(l);
  const miss = l.practice.map(q => ({ q, n: ps.filter(p => (p.missed || []).includes(q.id)).length })).sort((a, b) => b.n - a.n).filter(x => x.n);
  const not = aud.filter(u => !ps.some(p => p.uid === u.id));
  openModal(`<div class="row sp"><h2>متابعة: ${esc(l.title)}</h2><button class="btn ghost sm" data-a="close">إغلاق</button></div>
  <div class="grid g3" style="margin:14px 0">${stat(`${ps.length}/${aud.length}`, 'تدرّبن')}${stat(ps.filter(p => p.best >= (l.passPct || 80)).length, 'أتقنّ الدرس', 'var(--ok)')}${stat(r1(avg(ps.map(p => p.firstScore ?? p.best))) + '% ← ' + r1(avg(ps.map(p => p.best))) + '%', 'أول محاولة ← أفضل نتيجة', 'var(--accent)')}</div>
  ${miss.length ? `<div class="card flat"><h3>الأسئلة الأكثر خطأً</h3>${hbars(miss.slice(0, 6).map(x => ({ l: x.q.text, v: pct(x.n, ps.length), c: 'var(--bad)' })))}<p class="small muted">نسبة من أخطأن فيها مرة واحدة على الأقل، تفيدك في إعادة شرح نقطة بعينها</p></div>` : ''}
  ${ps.length ? `<table style="margin-top:12px"><thead><tr><th>الطالبة</th><th class="num">أول محاولة</th><th class="num">الأفضل</th><th class="num">المحاولات</th></tr></thead><tbody>${ps.sort((a, b) => b.best - a.best).map(p => `<tr><td>${esc(p.name)}</td><td class="num">${p.firstScore ?? '-'}%</td><td class="num">${p.best}%</td><td class="num">${p.attempts}</td></tr>`).join('')}</tbody></table>` : ''}
  ${not.length ? `<p class="small" style="margin-top:12px"><b>لم يتدرّبن بعد:</b> ${not.map(u => esc(u.name)).join('، ')}</p>` : ''}`, true);
};

/* ---------- editor ---------- */
VIEWS.lessonEd = () => {
  const L = S.le; if (!L) return VIEWS.lessons();
  return `<div class="top"><div class="t"><h1>${L.id ? 'تعديل الدرس' : 'درس تدريبي جديد'}</h1><p class="muted">${L.blocks.length} أقسام · ${L.practice.length} سؤال تدريبي</p></div><div class="row"><button class="btn ghost" data-a="nav" data-v="lessons">${ico('back')} رجوع</button><button class="btn ghost" data-a="lessonPreview">${ico('eye')} معاينة</button></div></div>
  <div class="col" style="gap:16px">
  <section class="card"><div class="grid g2"><label class="f">عنوان الدرس<input class="in" data-l="title" value="${esc(L.title)}" placeholder="مثال: المستثنى"></label><label class="f">الصف أو الوحدة<input class="in" data-l="grade" value="${esc(L.grade)}" placeholder="الصف الثالث المتوسط"></label><label class="f">سؤال تمهيدي أو وصف<input class="in" data-l="subtitle" value="${esc(L.subtitle)}" placeholder="كيف نُخرج اسمًا من حكمٍ شمل مجموعة؟"></label><label class="f">كلمة الغلاف الكبيرة (اختياري)<input class="in" data-l="badgeWord" value="${esc(L.badgeWord || '')}" placeholder="إلّا"></label></div>
  <div class="f" style="margin-top:12px"><span class="small">لمن؟</span><div class="pick">${myClasses().map(c => `<label><input type="checkbox" data-c="leCls" value="${c.id}" ${L.classIds.includes(c.id) ? 'checked' : ''}><span>${esc(c.name)}</span></label>`).join('')}</div></div>
  <div class="grid g4" style="margin-top:12px"><label class="f">درجة الإتقان %<input class="in" type="number" min="40" max="100" data-l="passPct" value="${L.passPct}"></label><label class="sw"><input type="checkbox" data-l="leaderboard" ${L.leaderboard ? 'checked' : ''}> لوحة الشرف</label><label class="sw"><input type="checkbox" data-l="certificate" ${L.certificate ? 'checked' : ''}> شهادة إتمام</label><label class="sw"><input type="checkbox" data-l="shuffle" ${L.shuffle ? 'checked' : ''}> خلط أسئلة التدريب</label></div></section>
  <h2>أقسام الدرس</h2>
  <div class="col" style="gap:12px">${L.blocks.map(blockEditor).join('') || '<div class="card flat center muted">أضيفي أقسام الدرس من الأزرار بالأسفل</div>'}</div>
  <div class="types">${Object.entries(BLK).map(([k, n]) => `<button class="type" data-a="leAddB" data-t="${k}">${ico(k === 'tree' ? 'class' : k === 'cards' ? 'copy' : k === 'tabs' ? 'mcq' : k === 'parts' ? 'edit' : k === 'note' ? 'spark' : 'passage')}<b>${n}</b></button>`).join('')}</div>
  <h2>أسئلة التدريب</h2><p class="muted small" style="margin-top:-8px">أسئلة اختيار أو صح وخطأ، لكل سؤال تفسير يظهر للطالبة بعد الإجابة</p>
  <div class="col" style="gap:12px">${L.practice.map(pqEditor).join('')}</div>
  <div class="row"><button class="btn soft" data-a="leAddQ" data-t="mcq">${ico('plus')} سؤال اختيار</button><button class="btn soft" data-a="leAddQ" data-t="tf">${ico('plus')} صح أو خطأ</button><button class="btn ghost" data-a="leBulk">${ico('copy')} لصق سريع لعدة أسئلة</button></div>
  <div class="card row sp savebar"><span class="muted small">${L.status === 'published' ? 'منشور للطالبات' : 'مسودة'}</span><div class="row"><button class="btn ghost" data-a="leSave" data-s="draft">حفظ كمسودة</button><button class="btn" data-a="leSave" data-s="published">${ico('send')} ${L.status === 'published' ? 'حفظ التعديلات' : 'نشر للطالبات'}</button></div></div></div>`;
};
const X = (a, i, j = '') => `data-a="${a}" data-i="${i}" data-j="${j}"`;
function blockEditor(b, i) {
  const f = (k, label, ta, ph = '') => `<label class="f">${label}${ta ? `<textarea class="in" data-lb="${i}:${k}" placeholder="${esc(ph)}">${esc(b[k] || '')}</textarea>` : `<input class="in" data-lb="${i}:${k}" value="${esc(b[k] || '')}" placeholder="${esc(ph)}">`}</label>`;
  let body = '';
  if (b.type === 'rule' || b.type === 'note') body = f('title', 'العنوان') + f('text', 'النص', 1);
  if (b.type === 'parts') body = f('title', 'العنوان') + f('intro', 'تمهيد (اختياري)') + f('sentence', 'الجملة: ضعي كل جزء تفاعلي هكذا [[الكلمة|دورها|شرحه]]', 1, 'حضرَ [[الطلابُ|المستثنى منه|المجموعة التي شملها الحكم]] [[إلّا|أداة الاستثناء|تُخرج ما بعدها من الحكم]] [[طالبًا|المستثنى|الاسم المُخرَج من الحكم]].');
  if (b.type === 'tabs') body = f('title', 'العنوان') + b.items.map((it, j) => `<div class="card flat col" style="gap:8px"><div class="row sp"><b>بطاقة ${j + 1}</b><button class="btn icon sm danger" ${X('leDelItem', i, j)}>${ico('x')}</button></div><div class="grid g2">${[['name', 'اسم النوع'], ['badge', 'شارة الحكم'], ['example', 'مثال'], ['irab', 'إعراب المثال']].map(([k, l]) => `<label class="f small">${l}<input class="in" data-li="${i}:${j}:${k}" value="${esc(it[k] || '')}"></label>`).join('')}</div><label class="f small">القاعدة<textarea class="in" style="min-height:60px" data-li="${i}:${j}:rule">${esc(it.rule || '')}</textarea></label></div>`).join('') + `<button class="btn sm ghost" style="align-self:flex-start" ${X('leAddItem', i)}>${ico('plus')} بطاقة</button>`;
  if (b.type === 'cards') body = f('title', 'العنوان') + f('intro', 'تعليمات (اختياري)') + b.items.map((it, j) => `<div class="row" style="flex-wrap:nowrap;align-items:flex-end"><label class="f small grow">الجملة<input class="in" data-li="${i}:${j}:sentence" value="${esc(it.sentence || '')}"></label><label class="f small" style="width:140px">الكلمة المميّزة<input class="in" data-li="${i}:${j}:word" value="${esc(it.word || '')}"></label><label class="f small grow">الإعراب<input class="in" data-li="${i}:${j}:answer" value="${esc(it.answer || '')}"></label><button class="btn icon sm danger" ${X('leDelItem', i, j)}>${ico('x')}</button></div>`).join('') + `<button class="btn sm ghost" style="align-self:flex-start" ${X('leAddItem', i)}>${ico('plus')} بطاقة</button>`;
  if (b.type === 'tree') body = f('title', 'العنوان') + f('intro', 'تمهيد (اختياري)') + `<div class="tedit">${treeEditor(b.root, i, '')}</div>`;
  return `<article class="qed"><div class="hd"><span class="qnum">${i + 1}</span><span class="chip br">${BLK[b.type]}</span><span class="grow"></span><button class="btn icon sm ghost" ${X('leMvB', i)} data-d="-1">${ico('up')}</button><button class="btn icon sm ghost" ${X('leMvB', i)} data-d="1">${ico('down')}</button><button class="btn icon sm danger" ${X('leDelB', i)}>${ico('trash')}</button></div>${body}</article>`;
}
function treeEditor(n, i, p) {
  if (n.result != null) return `<div class="tE res"><div class="grid g3"><label class="f small">الحكم/النوع<input class="in" data-lt="${i}:${p}:result" value="${esc(n.result)}"></label><label class="f small">القاعدة<input class="in" data-lt="${i}:${p}:rule" value="${esc(n.rule || '')}"></label><label class="f small">مثال<input class="in" data-lt="${i}:${p}:example" value="${esc(n.example || '')}"></label></div>${p.length < 3 ? `<button class="btn sm ghost" ${X('leTreeQ', i, p)}>حوّليها إلى سؤال يتفرع</button>` : ''}</div>`;
  return `<div class="tE"><label class="f small">سؤال<input class="in" data-lt="${i}:${p}:q" value="${esc(n.q)}"></label><div class="grid g2"><div><span class="chip ok">${esc(n.yesLabel || 'نعم')}</span>${treeEditor(n.yes, i, p + 'y')}</div><div><span class="chip bad">${esc(n.noLabel || 'لا')}</span>${treeEditor(n.no, i, p + 'n')}</div></div>${p ? `<button class="btn sm ghost" ${X('leTreeR', i, p)}>حوّليه إلى نتيجة</button>` : ''}</div>`;
}
function pqEditor(q, i) {
  return `<article class="qed"><div class="hd"><span class="qnum">${i + 1}</span><span class="chip br">${q.type === 'tf' ? 'صح أو خطأ' : 'اختيار'}</span><input class="in" style="width:160px;min-height:38px" data-lq="${i}:tag" value="${esc(q.tag || '')}" placeholder="المهارة"><span class="grow"></span><button class="btn icon sm danger" ${X('leDelQ', i)}>${ico('trash')}</button></div>
  <label class="f">السؤال<input class="in" data-lq="${i}:text" value="${esc(q.text)}"></label><label class="f small">جملة المثال (اختياري، تظهر بخط كبير مع زر نطق)<input class="in" data-lq="${i}:example" value="${esc(q.example || '')}"></label>
  ${q.type === 'tf' ? `<div class="pick">${[['true', 'العبارة صحيحة'], ['false', 'العبارة خاطئة']].map(([v, l]) => `<label><input type="radio" name="pq${q.id}" value="${v}" ${q.correct === v ? 'checked' : ''} data-c="leTF" data-i="${i}"><span>${l}</span></label>`).join('')}</div>` : `<div class="col" style="gap:8px">${q.choices.map((c, j) => `<div class="optrow"><button class="mark ${q.correct === c.id ? 'on' : ''}" ${X('leMark', i, j)}>${ico('check')}</button><input class="in" data-lc="${i}:${j}" value="${esc(c.t)}" placeholder="الخيار ${j + 1}"><button class="btn icon sm ghost" ${X('leDelCh', i, j)}>${ico('x')}</button></div>`).join('')}<button class="btn sm ghost" style="align-self:flex-start" ${X('leAddCh', i)}>${ico('plus')} خيار</button></div>`}
  <label class="f small">التفسير الذي يظهر بعد الإجابة<textarea class="in" style="min-height:60px" data-lq="${i}:explain">${esc(q.explain || '')}</textarea></label></article>`;
}
document.addEventListener('input', e => {
  const el = e.target, L = S.le; if (!L || S.view !== 'lessonEd') return; const v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.dataset.l) { const k = el.dataset.l; L[k] = k === 'passPct' ? +v || 80 : v; }
  else if (el.dataset.lb) { const [i, k] = el.dataset.lb.split(':'); L.blocks[+i][k] = v; }
  else if (el.dataset.li) { const [i, j, k] = el.dataset.li.split(':'); L.blocks[+i].items[+j][k] = v; }
  else if (el.dataset.lt) { const [i, p, k] = el.dataset.lt.split(':'); const n = p ? treeAt(L.blocks[+i].root, p) : L.blocks[+i].root; n[k] = v; }
  else if (el.dataset.lq) { const [i, k] = el.dataset.lq.split(':'); L.practice[+i][k] = v; }
  else if (el.dataset.lc) { const [i, j] = el.dataset.lc.split(':'); L.practice[+i].choices[+j].t = v; }
});
document.addEventListener('change', e => { const el = e.target; if (S.view === 'lessonEd' && el.dataset.l && el.type === 'checkbox') S.le[el.dataset.l] = el.checked; });
const leR = () => { const y = scrollY; render(); scrollTo(0, y); };
const LB = el => S.le.blocks[+el.dataset.i];
A.leCls = () => { S.le.classIds = $$('[data-c=leCls]:checked').map(x => x.value); };
A.leAddB = el => { const t = el.dataset.t; const b = { type: t, title: '', text: '', intro: '' }; if (t === 'tabs') b.items = [{ name: '', badge: '', rule: '', example: '', irab: '' }]; if (t === 'cards') b.items = [{ sentence: '', word: '', answer: '' }]; if (t === 'parts') b.sentence = ''; if (t === 'tree') b.root = { q: '', yes: { result: '', rule: '', example: '' }, no: { result: '', rule: '', example: '' } }; S.le.blocks.push(b); leR(); };
A.leDelB = async el => { if (await ask('حذف هذا القسم؟', '', 'حذف', true)) { S.le.blocks.splice(+el.dataset.i, 1); leR(); } };
A.leMvB = el => { const a = S.le.blocks, i = +el.dataset.i, j = i + +el.dataset.d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; leR(); };
A.leAddItem = el => { const b = LB(el); b.items.push(b.type === 'tabs' ? { name: '', badge: '', rule: '', example: '', irab: '' } : { sentence: '', word: '', answer: '' }); leR(); };
A.leDelItem = el => { const b = LB(el); if (b.items.length > 1) { b.items.splice(+el.dataset.j, 1); leR(); } };
A.leTreeQ = el => { const b = LB(el), p = el.dataset.j; const par = p.length ? treeAt(b.root, p.slice(0, -1)) : null; const node = { q: '', yes: { result: '', rule: '', example: '' }, no: { result: '', rule: '', example: '' } }; if (!par) b.root = node; else par[p.slice(-1) === 'y' ? 'yes' : 'no'] = node; leR(); };
A.leTreeR = el => { const b = LB(el), p = el.dataset.j; const par = treeAt(b.root, p.slice(0, -1)); par[p.slice(-1) === 'y' ? 'yes' : 'no'] = { result: '', rule: '', example: '' }; leR(); };
const newPQ = t => ({ id: rid(6), type: t, text: '', example: '', tag: '', explain: '', correct: t === 'tf' ? 'true' : '', choices: t === 'tf' ? [] : [0, 1, 2].map(() => ({ id: rid(4), t: '' })) });
A.leAddQ = el => { S.le.practice.push(newPQ(el.dataset.t)); leR(); };
A.leDelQ = el => { S.le.practice.splice(+el.dataset.i, 1); leR(); };
A.leMark = el => { const q = S.le.practice[+el.dataset.i]; q.correct = q.choices[+el.dataset.j].id; leR(); };
A.leAddCh = el => { S.le.practice[+el.dataset.i].choices.push({ id: rid(4), t: '' }); leR(); };
A.leDelCh = el => { const q = S.le.practice[+el.dataset.i]; if (q.choices.length > 2) { q.choices.splice(+el.dataset.j, 1); leR(); } };
A.leTF = el => { S.le.practice[+el.dataset.i].correct = el.value; };
A.leBulk = () => openModal(`<h2>لصق سريع لأسئلة التدريب</h2><p class="muted small" style="margin:8px 0">افصلي بين الأسئلة بسطر فارغ. ضعي * قبل الخيار الصحيح، و«ج: صح» أو «ج: خطأ» لأسئلة الصح والخطأ، وسطر «التفسير:» لشرح الإجابة.</p><textarea class="in" id="lbulk" style="min-height:220px" placeholder="ما نوع الاستثناء في: نجح الطلاب إلا طالبًا؟&#10;* تام مثبت&#10;- تام منفي&#10;- ناقص منفي&#10;التفسير: ذُكر المستثنى منه والجملة مثبتة"></textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn" data-a="leBulkAdd">إضافة</button></div>`, true);
A.leBulkAdd = () => {
  const blocks = $('#lbulk').value.replace(/\r/g, '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean); let n = 0;
  for (const b of blocks) { const ex = (b.match(/^التفسير\s*[:：]\s*(.+)$/m) || [])[1] || ''; const qs = parseBulk(b.replace(/^التفسير.*$/m, '')); const q0 = qs[0]; if (!q0) continue;
    if (q0.type === 'tf') S.le.practice.push({ ...newPQ('tf'), text: q0.text, correct: q0.correct, explain: ex });
    else if (q0.choices) S.le.practice.push({ ...newPQ('mcq'), text: q0.text, choices: q0.choices.map(c => ({ id: c.id, t: c.t })), correct: q0.choices.find(c => c.ok)?.id || '', explain: ex });
    else continue; n++; }
  closeModal(); leR(); toast(`أُضيف ${n} سؤال`);
};
A.lessonPreview = () => { S.p = { id: '__preview' }; S.lessons = [...(S.lessons || []).filter(l => l.id !== '__preview'), { ...clone(S.le), id: '__preview', status: 'published' }]; S.view = 'lesson'; render(); scrollTo(0, 0); toast('هذه معاينة، زر «رجوع» يعيدك للمحرر'); };
A.leSave = async el => {
  const L = S.le, st = el.dataset.s;
  if (!L.title.trim()) return toast('اكتبي عنوان الدرس'); if (st === 'published' && !L.classIds.length) return toast('اختاري فصلًا واحدًا على الأقل');
  for (const [i, q] of L.practice.entries()) if (!q.text.trim() || (q.type !== 'tf' && !q.correct)) return toast(`أكملي سؤال التدريب ${i + 1} وحددي إجابته`);
  const d = clone(L); delete d.id; delete d._prev; d.status = st; d.audience = [...d.classIds.map(c => 'c:' + c), ...(d.studentIds || []).map(u => 'u:' + u)]; d.updatedAt = now();
  if (JSON.stringify(d).length > 900000) return toast('الدرس كبير جدًا');
  await safe(async () => { const isNew = !L.id; const id = L.id || rid(16); await DB.set('lessons', id, { ...d, createdBy: S.user.uid, createdAt: L.createdAt || now() });
    if (st === 'published' && (isNew || lessonById(id)?.status !== 'published')) for (const c of d.classIds) await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to: 'class:' + c, toName: clsName(c), kind: 'msg', subject: 'درس تدريبي جديد', body: `أضافت معلمتك درس «${d.title}» في قسم التدريب. تعلّمي وتدرّبي واحصلي على شهادة الإتمام!`, createdAt: now(), readBy: [] });
    S.le = null; await reload(); go('lessons'); }, st === 'published' ? 'تم نشر الدرس' : 'تم الحفظ');
};

/* ---------- AI lesson generation ---------- */
A.lessonAIOpen = () => openModal(`<h2>${ico('wand', 'style="width:26px;vertical-align:middle"')} توليد درس تفاعلي بالذكاء الاصطناعي</h2><p class="muted small" style="margin:8px 0">اكتبي موضوع الدرس والصف، أو الصقي نص الدرس من الكتاب، وسأبني درسًا كاملًا: شرح، ومثال تفاعلي، وبطاقات الأنواع، وخريطة قرار، وبطاقات إعراب، و12 سؤالًا تدريبيًا مع التفسير. راجعيه قبل النشر.</p><label class="f">الموضوع<input class="in" id="lai-t" placeholder="مثال: الحال، الصف الثالث المتوسط"></label><label class="f" style="margin-top:10px">نص الدرس (اختياري)<textarea class="in" id="lai-x" style="min-height:120px"></textarea></label><p class="small muted" id="lai-st" style="margin-top:8px"></p><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn acc" data-a="lessonAI">${ico('spark')} ولّدي الدرس</button></div>`, true);
A.lessonAI = async el => {
  const t = $('#lai-t').value.trim(); if (t.length < 3) return toast('اكتبي الموضوع'); el.disabled = true; $('#lai-st').textContent = 'جارٍ بناء الدرس، قد يستغرق دقيقة…';
  try {
    const o = await gemini(`أنت معلمة لغة عربية خبيرة في تصميم دروس تفاعلية لطالبات المرحلة المتوسطة في السعودية. ابنِ درسًا تفاعليًا أصيلًا بلغة سليمة ومضبوطة بالشكل في الأمثلة عن: ${t}.\n${$('#lai-x').value.trim() ? 'اعتمدي على هذا النص:\n' + $('#lai-x').value.trim() : ''}
أعيدي JSON فقط بهذا الشكل:
{"title":"","subtitle":"سؤال تمهيدي جذاب","grade":"","badgeWord":"كلمة واحدة تمثل الدرس","blocks":[{"type":"rule","title":"","text":""},{"type":"parts","title":"","intro":"","sentence":"جملة فيها [[كلمة|دورها|شرح مختصر]] لكل ركن"},{"type":"tabs","title":"","items":[{"name":"","badge":"الحكم باختصار","rule":"","example":"","irab":""}]},{"type":"note","title":"","text":""},{"type":"tree","title":"","intro":"","root":{"q":"سؤال نعم/لا","yes":{"q":"...","yes":{"result":"","rule":"","example":""},"no":{"result":"","rule":"","example":""}},"no":{"result":"","rule":"","example":""}}},{"type":"cards","title":"تدرّبي على الإعراب","items":[{"sentence":"","word":"","answer":""}]}],"practice":[{"type":"mcq","tag":"","text":"","example":"","choices":["","","",""],"correct":0,"explain":""},{"type":"tf","text":"","correct":"true","explain":""}]}
اجعلي بطاقات الإعراب 6 على الأقل، وأسئلة التدريب 12 متنوعة بين الأركان والأنواع والأحكام والإعراب، مع تفسير واضح لكل سؤال.`);
    const L = { ...newLesson(), title: o.title || t, subtitle: o.subtitle || '', grade: o.grade || '', badgeWord: o.badgeWord || '', blocks: (o.blocks || []).filter(b => BLK[b.type]) };
    L.practice = (o.practice || []).map(x => { if (x.type === 'tf') return { ...newPQ('tf'), text: x.text, example: x.example || '', tag: x.tag || '', correct: String(x.correct) === 'false' ? 'false' : 'true', explain: x.explain || '' }; const q = newPQ('mcq'); q.text = x.text; q.example = x.example || ''; q.tag = x.tag || ''; q.choices = (x.choices || []).map(c => ({ id: rid(4), t: String(c.t ?? c) })); q.correct = q.choices[+x.correct || 0]?.id || ''; q.explain = x.explain || ''; return q; });
    closeModal(); S.le = L; go('lessonEd'); toast('تم توليد الدرس، راجعيه ثم انشريه');
  } catch (e) { $('#lai-st').textContent = e.message; el.disabled = false; }
};

/* ---------- ready-made original lesson: المستثنى ---------- */
const TPL_ISTITHNA = {
  title: 'المستثنى', subtitle: 'كيف نُخرج اسمًا من حكمٍ شملَ مجموعته؟', grade: 'لغتي، الصف الثالث المتوسط', badgeWord: 'إلّا', passPct: 80,
  blocks: [
    { type: 'rule', title: 'ما الاستثناء؟', text: 'الاستثناء أسلوب نُخرِج به اسمًا مما قبله، فلا يشمله الحكم الذي شمل غيره.\nويقوم على ثلاثة أركان: المستثنى منه، وأداة الاستثناء، والمستثنى.' },
    { type: 'parts', title: 'تعرّفي على الأركان', intro: 'اضغطي على كل كلمة ملوّنة لتعرفي دورها.', sentence: 'نجحَ [[المتسابقونَ|المستثنى منه|الجماعة التي وقع عليها حكم النجاح.]] [[إلّا|أداة الاستثناء|حرف يُخرج ما بعده من حكم ما قبله.]] [[متسابقًا|المستثنى|الاسم الذي أُخرج من حكم النجاح، وهو هنا منصوب.]].' },
    { type: 'tabs', title: 'أنواع الاستثناء بـ«إلّا» وأحكامه', items: [
      { name: 'التامّ المثبت', badge: 'النصب واجب', rule: 'يُذكر المستثنى منه، والجملة خالية من النفي، فيجب نصب المستثنى.', example: 'قرأتُ الكتبَ إلّا كتابًا.', irab: 'كتابًا: مستثنى منصوب وعلامة نصبه الفتحة الظاهرة.' },
      { name: 'التامّ المنفي', badge: 'النصب أو البدل', rule: 'يُذكر المستثنى منه، والجملة منفية، فيجوز نصب المستثنى أو إعرابه بدلًا يتبع المستثنى منه.', example: 'ما غابَ اللاعبونَ إلّا لاعبًا / لاعبٌ.', irab: 'لاعبًا: مستثنى منصوب، أو لاعبٌ: بدل من «اللاعبون» مرفوع مثله.' },
      { name: 'الناقص المنفي (المفرّغ)', badge: 'حسب موقعه', rule: 'يُحذف المستثنى منه، والجملة منفية، فيُعرب ما بعد «إلّا» حسب موقعه في الجملة، وتكون «إلّا» أداة حصر.', example: 'ما نجحَ إلّا المجتهدُ.', irab: 'المجتهدُ: فاعل مرفوع وعلامة رفعه الضمة، وإلّا: أداة حصر.' }] },
    { type: 'note', title: 'الاستثناء بـ«غير» و«سوى»', text: '«غير» و«سوى» اسمان يأخذان إعراب الاسم الواقع بعد «إلّا» حسب نوع الاستثناء، والاسم بعدهما مضاف إليه مجرور دائمًا.\nوتُقدَّر الحركات على ألف «سوى» للتعذّر، مثل: ما حضرَ سوى خالدٍ (سوى: فاعل مرفوع بضمة مقدّرة).' },
    { type: 'tree', title: 'خريطة تحديد النوع والحكم', intro: 'أجيبي عن الأسئلة بالترتيب لتصلي إلى الحكم.', root: { q: 'هل ذُكر المستثنى منه في الجملة؟', yesLabel: 'نعم، الاستثناء تامّ', noLabel: 'لا، الاستثناء ناقص', yes: { q: 'هل الجملة منفية؟', yes: { result: 'تامّ منفي', rule: 'يجوز النصب على الاستثناء أو الإتباع على البدلية', example: 'لم يتأخرِ الضيوفُ إلّا ضيفًا / ضيفٌ.' }, no: { result: 'تامّ مثبت', rule: 'يجب نصب المستثنى', example: 'زرتُ المدنَ إلّا مدينةً.' } }, no: { result: 'ناقص منفي (مفرّغ)', rule: 'يُعرب الاسم حسب موقعه في الجملة', example: 'ما رأيتُ إلّا القمرَ.' } } },
    { type: 'cards', title: 'تدرّبي على الإعراب', items: [
      { sentence: 'أزهرتِ الحدائقُ إلّا حديقةً.', word: 'حديقةً', answer: 'مستثنى منصوب وعلامة نصبه الفتحة (تامّ مثبت).' },
      { sentence: 'ما حضرَ الأعضاءُ إلّا عضوًا / عضوٌ.', word: 'عضوًا / عضوٌ', answer: 'عضوًا: مستثنى منصوب، أو عضوٌ: بدل مرفوع (تامّ منفي).' },
      { sentence: 'لا يفوزُ إلّا المثابرُ.', word: 'المثابرُ', answer: 'فاعل مرفوع وعلامة رفعه الضمة، وإلّا أداة حصر (مفرّغ).' },
      { sentence: 'ما كتبتُ إلّا رسالةً.', word: 'رسالةً', answer: 'مفعول به منصوب وعلامة نصبه الفتحة (مفرّغ).' },
      { sentence: 'ما مررتُ إلّا بصديقةٍ.', word: 'صديقةٍ', answer: 'اسم مجرور بالباء وعلامة جره الكسرة (مفرّغ).' },
      { sentence: 'عادَ المسافرونَ غيرَ مسافرٍ.', word: 'غيرَ', answer: 'مستثنى منصوب، ومسافرٍ: مضاف إليه مجرور.' },
      { sentence: 'ما فهمَ الدرسَ سوى طالبةٍ.', word: 'سوى', answer: 'فاعل مرفوع بضمة مقدّرة على الألف، وطالبةٍ: مضاف إليه مجرور.' }] }],
  practice: [
    { id: 'p1', type: 'mcq', tag: 'الأركان', text: 'ما المستثنى منه في الجملة الآتية؟', example: 'شربتُ الكؤوسَ إلّا كأسًا.', choices: [{ id: 'a', t: 'كأسًا' }, { id: 'b', t: 'الكؤوسَ' }, { id: 'c', t: 'إلّا' }], correct: 'b', explain: 'المستثنى منه هو الجماعة التي شملها الحكم قبل الأداة، وهي «الكؤوس».' },
    { id: 'p2', type: 'mcq', tag: 'الأنواع', text: 'نوع الاستثناء في الجملة:', example: 'سافرَ الأصدقاءُ إلّا صديقًا.', choices: [{ id: 'a', t: 'تامّ مثبت' }, { id: 'b', t: 'تامّ منفي' }, { id: 'c', t: 'ناقص منفي' }], correct: 'a', explain: 'ذُكر المستثنى منه «الأصدقاء»، والجملة خالية من النفي، فهو تامّ مثبت.' },
    { id: 'p3', type: 'mcq', tag: 'الإعراب', text: 'إعراب «صديقًا» في الجملة السابقة:', choices: [{ id: 'a', t: 'مفعول به منصوب' }, { id: 'b', t: 'مستثنى منصوب' }, { id: 'c', t: 'بدل مرفوع' }], correct: 'b', explain: 'في التامّ المثبت يجب نصب المستثنى، فـ«صديقًا» مستثنى منصوب.' },
    { id: 'p4', type: 'tf', tag: 'الأحكام', text: 'في الاستثناء التامّ المنفي يجوز نصب المستثنى أو إعرابه بدلًا.', correct: 'true', explain: 'صحيح، لأن المستثنى منه مذكور والجملة منفية، فيجوز الوجهان.' },
    { id: 'p5', type: 'mcq', tag: 'الإعراب', text: 'إعراب «المعلمةُ» في الجملة:', example: 'ما حضرَ إلّا المعلمةُ.', choices: [{ id: 'a', t: 'فاعل مرفوع' }, { id: 'b', t: 'مستثنى منصوب' }, { id: 'c', t: 'بدل مرفوع' }], correct: 'a', explain: 'الاستثناء مفرّغ لحذف المستثنى منه، فيُعرب الاسم حسب موقعه، وهو هنا فاعل.' },
    { id: 'p6', type: 'mcq', tag: 'الأنواع', text: 'نوع الاستثناء في الجملة:', example: 'لم ينجحْ إلّا المجتهدُ.', choices: [{ id: 'a', t: 'تامّ مثبت' }, { id: 'b', t: 'تامّ منفي' }, { id: 'c', t: 'ناقص منفي (مفرّغ)' }], correct: 'c', explain: 'لم يُذكر المستثنى منه، والجملة منفية بـ«لم»، فهو ناقص منفي.' },
    { id: 'p7', type: 'tf', tag: 'غير وسوى', text: 'الاسم الواقع بعد «غير» و«سوى» يُعرب مضافًا إليه مجرورًا دائمًا.', correct: 'true', explain: 'صحيح، فـ«غير» و«سوى» تُضافان دائمًا إلى ما بعدهما.' },
    { id: 'p8', type: 'mcq', tag: 'الضبط', text: 'اختاري الضبط الصحيح: تفتّحتِ الورودُ إلّا ...', choices: [{ id: 'a', t: 'وردةٌ' }, { id: 'b', t: 'وردةً' }, { id: 'c', t: 'وردةٍ' }], correct: 'b', explain: 'الاستثناء تامّ مثبت، فيجب نصب المستثنى: «وردةً».' },
    { id: 'p9', type: 'mcq', tag: 'الإعراب', text: 'إعراب «كتابًا» في الجملة:', example: 'ما قرأتُ إلّا كتابًا.', choices: [{ id: 'a', t: 'مستثنى منصوب' }, { id: 'b', t: 'مفعول به منصوب' }, { id: 'c', t: 'تمييز منصوب' }], correct: 'b', explain: 'الاستثناء مفرّغ، و«كتابًا» وقع عليه فعل القراءة، فهو مفعول به.' },
    { id: 'p10', type: 'mcq', tag: 'غير وسوى', text: 'إعراب «غيرَ» في الجملة:', example: 'حضرَ الطلابُ غيرَ طالبٍ.', choices: [{ id: 'a', t: 'مستثنى منصوب' }, { id: 'b', t: 'حال منصوبة' }, { id: 'c', t: 'مضاف إليه' }], correct: 'a', explain: '«غير» تأخذ حكم ما بعد «إلّا»، والاستثناء تامّ مثبت، فهي مستثنى منصوب.' },
    { id: 'p11', type: 'tf', tag: 'الأنواع', text: 'في الاستثناء المفرّغ تكون الجملة مثبتة.', correct: 'false', explain: 'خطأ، الاستثناء المفرّغ لا يكون إلا في جملة منفية.' },
    { id: 'p12', type: 'mcq', tag: 'غير وسوى', text: 'إعراب «سوى» في الجملة:', example: 'ما جاءَ سوى خالدٍ.', choices: [{ id: 'a', t: 'مستثنى منصوب' }, { id: 'b', t: 'فاعل مرفوع بضمة مقدّرة' }, { id: 'c', t: 'حرف استثناء' }], correct: 'b', explain: 'الاستثناء مفرّغ، و«سوى» في موقع الفاعل، فهي مرفوعة بضمة مقدّرة على الألف للتعذّر.' }]
};

/* ---------- ready-made original lesson: النواسخ ---------- */
const TPL_NAWASIKH = {
  title: 'النواسخ', subtitle: 'كيف تُغيّر كلمةٌ واحدةٌ إعرابَ الجملة الاسمية؟', grade: 'لغتي، الصف الثالث المتوسط', badgeWord: 'إنّ', passPct: 80,
  blocks: [
    { type: 'rule', title: 'ما النواسخ؟', text: 'النواسخ كلمات تدخل على الجملة الاسمية (المبتدأ والخبر) فتنسخ حكمها، أي تُغيّر إعرابها.\nوهي ثلاث مجموعات: كان وأخواتها، وإنّ وأخواتها، وظنّ وأخواتها.' },
    { type: 'parts', title: 'تعرّفي على أركان الجملة المنسوخة', intro: 'الجملة الأصلية: الجوُّ جميلٌ. اضغطي على كل كلمة ملوّنة بعد دخول الناسخ.', sentence: '[[كانَ|الفعل الناسخ|فعل ماضٍ ناقص من أخوات كان، يرفع المبتدأ وينصب الخبر.]] [[الجوُّ|اسم كان|مرفوع وعلامة رفعه الضمة، وكان في الأصل مبتدأ.]] [[جميلًا|خبر كان|منصوب وعلامة نصبه الفتحة، وكان في الأصل خبرًا مرفوعًا.]].' },
    { type: 'tabs', title: 'مجموعات النواسخ وعملها', items: [
      { name: 'كان وأخواتها', badge: 'ترفع الاسم وتنصب الخبر', rule: 'أفعال ناقصة ترفع المبتدأ ويُسمّى اسمها، وتنصب الخبر ويُسمّى خبرها.\nأخواتها: أصبح، أضحى، أمسى، ظلّ، بات، صار، ليس، ما زال، ما برح، ما فتئ، ما انفكّ، ما دام.', example: 'أصبحَ الطقسُ باردًا.', irab: 'الطقسُ: اسم أصبح مرفوع وعلامة رفعه الضمة. باردًا: خبر أصبح منصوب وعلامة نصبه الفتحة.' },
      { name: 'إنّ وأخواتها', badge: 'تنصب الاسم وترفع الخبر', rule: 'حروف تنصب المبتدأ ويُسمّى اسمها، وترفع الخبر ويُسمّى خبرها.\nوهي: إنّ، أنّ، كأنّ، لكنّ، ليت، لعلّ.', example: 'إنّ العلمَ نورٌ.', irab: 'العلمَ: اسم إنّ منصوب وعلامة نصبه الفتحة. نورٌ: خبر إنّ مرفوع وعلامة رفعه الضمة.' },
      { name: 'ظنّ وأخواتها', badge: 'تنصب الاثنين مفعولين', rule: 'أفعال تدخل على المبتدأ والخبر فتنصبهما، ويُسمّى الأول مفعولًا به أول والثاني مفعولًا به ثانيًا.\nمنها: ظنّ، حسب، خال، زعم، علم، رأى، وجد، جعل، صيّر.', example: 'حسبتُ الامتحانَ سهلًا.', irab: 'الامتحانَ: مفعول به أول منصوب. سهلًا: مفعول به ثانٍ منصوب وعلامة نصبه الفتحة.' }] },
    { type: 'note', title: 'معاني إنّ وأخواتها', text: 'إنّ وأنّ: للتوكيد، مثل: إنّ الصبرَ مفتاحُ الفرج.\nكأنّ: للتشبيه، مثل: كأنّ القمرَ مصباحٌ.\nلكنّ: للاستدراك، مثل: الطريقُ طويلٌ لكنّ الرفقةَ ممتعةٌ.\nليت: للتمني (غالبًا لما يصعب حصوله)، مثل: ليتَ الأيامَ تعودُ.\nلعلّ: للترجي (لما يُرجى حصوله)، مثل: لعلّ الفرجَ قريبٌ.' },
    { type: 'tree', title: 'خريطة تحديد الناسخ وعمله', intro: 'أجيبي عن الأسئلة بالترتيب لتعرفي إعراب الاسمين.', root: { q: 'هل الناسخ حرف؟', yesLabel: 'نعم، حرف ناسخ', noLabel: 'لا، فعل ناسخ', yes: { result: 'إنّ وأخواتها', rule: 'تنصب الاسم وترفع الخبر', example: 'لعلّ النجاحَ قريبٌ.' }, no: { q: 'هل ينصب الاسمين كليهما؟', yes: { result: 'ظنّ وأخواتها', rule: 'تنصبهما مفعولين: أول وثانٍ', example: 'وجدتُ الكتابَ مفيدًا.' }, no: { result: 'كان وأخواتها', rule: 'ترفع الاسم وتنصب الخبر', example: 'ظلّ الجوُّ معتدلًا.' } } } },
    { type: 'cards', title: 'تدرّبي على الإعراب', items: [
      { sentence: 'صارَ الماءُ ثلجًا.', word: 'ثلجًا', answer: 'خبر صار منصوب وعلامة نصبه الفتحة الظاهرة.' },
      { sentence: 'ليتَ الشبابَ يعودُ.', word: 'الشبابَ', answer: 'اسم ليت منصوب وعلامة نصبه الفتحة، وجملة «يعود» في محل رفع خبر ليت.' },
      { sentence: 'إنّ الصدقَ منجاةٌ.', word: 'منجاةٌ', answer: 'خبر إنّ مرفوع وعلامة رفعه الضمة الظاهرة.' },
      { sentence: 'كانَ المعلمونَ حاضرينَ.', word: 'حاضرينَ', answer: 'خبر كان منصوب وعلامة نصبه الياء لأنه جمع مذكر سالم.' },
      { sentence: 'لعلّ المسافرَينِ قادمانِ.', word: 'المسافرَينِ', answer: 'اسم لعلّ منصوب وعلامة نصبه الياء لأنه مثنى.' },
      { sentence: 'ما زالَ المطرُ منهمرًا.', word: 'المطرُ', answer: 'اسم ما زال مرفوع وعلامة رفعه الضمة الظاهرة.' },
      { sentence: 'ظننتُ الصديقةَ مسافرةً.', word: 'مسافرةً', answer: 'مفعول به ثانٍ منصوب وعلامة نصبه الفتحة.' },
      { sentence: 'كأنّ النجومَ قناديلُ.', word: 'قناديلُ', answer: 'خبر كأنّ مرفوع وعلامة رفعه الضمة الظاهرة.' }] }],
  practice: [
    { id: 'n1', type: 'mcq', tag: 'الأنواع', text: 'ما نوع «كان» في الجملة الآتية؟', example: 'كانَ الجوُّ صحوًا.', choices: [{ id: 'a', t: 'فعل ناسخ' }, { id: 'b', t: 'حرف ناسخ' }, { id: 'c', t: 'فعل متعدٍّ' }], correct: 'a', explain: '«كان» فعل ماضٍ ناقص ناسخ، رفع المبتدأ «الجوّ» ونصب الخبر «صحوًا».' },
    { id: 'n2', type: 'mcq', tag: 'الإعراب', text: 'إعراب «الصدقَ» في الجملة:', example: 'إنّ الصدقَ فضيلةٌ.', choices: [{ id: 'a', t: 'مبتدأ مرفوع' }, { id: 'b', t: 'اسم إنّ منصوب' }, { id: 'c', t: 'مفعول به منصوب' }], correct: 'b', explain: '«إنّ» تنصب المبتدأ ويُسمّى اسمها، فـ«الصدقَ» اسم إنّ منصوب.' },
    { id: 'n3', type: 'mcq', tag: 'الضبط', text: 'اختاري الضبط الصحيح: صارَ الماءُ ...', choices: [{ id: 'a', t: 'بخارٌ' }, { id: 'b', t: 'بخارًا' }, { id: 'c', t: 'بخارٍ' }], correct: 'b', explain: '«صار» من أخوات كان تنصب الخبر، فنقول: بخارًا.' },
    { id: 'n4', type: 'tf', tag: 'العمل', text: 'كان وأخواتها ترفع المبتدأ وتنصب الخبر.', correct: 'true', explain: 'صحيح، ويُسمّى المرفوع اسمها والمنصوب خبرها.' },
    { id: 'n5', type: 'mcq', tag: 'الإعراب', text: 'إعراب «مجتهدانِ» في الجملة:', example: 'لعلّ الطالبينِ مجتهدانِ.', choices: [{ id: 'a', t: 'خبر لعلّ مرفوع وعلامة رفعه الألف' }, { id: 'b', t: 'اسم لعلّ منصوب وعلامة نصبه الياء' }, { id: 'c', t: 'خبر لعلّ منصوب وعلامة نصبه الياء' }], correct: 'a', explain: 'خبر «لعلّ» مرفوع، وهو مثنى فعلامة رفعه الألف.' },
    { id: 'n6', type: 'mcq', tag: 'الأنواع', text: 'أيّ الكلمات الآتية من أخوات «إنّ»؟', choices: [{ id: 'a', t: 'أمسى' }, { id: 'b', t: 'لكنّ' }, { id: 'c', t: 'ظلّ' }], correct: 'b', explain: '«لكنّ» حرف ناسخ من أخوات إنّ، أما «أمسى» و«ظلّ» فمن أخوات كان.' },
    { id: 'n7', type: 'tf', tag: 'العمل', text: 'ظنّ وأخواتها تنصب المبتدأ والخبر على أنهما مفعولان.', correct: 'true', explain: 'صحيح، الأول مفعول به أول والثاني مفعول به ثانٍ.' },
    { id: 'n8', type: 'mcq', tag: 'الإعراب', text: 'إعراب «المسافرونَ» في الجملة:', example: 'باتَ المسافرونَ متعبينَ.', choices: [{ id: 'a', t: 'اسم بات مرفوع وعلامة رفعه الواو' }, { id: 'b', t: 'فاعل مرفوع وعلامة رفعه الضمة' }, { id: 'c', t: 'خبر بات منصوب وعلامة نصبه الياء' }], correct: 'a', explain: '«بات» من أخوات كان ترفع اسمها، وهو جمع مذكر سالم فيُرفع بالواو.' },
    { id: 'n9', type: 'mcq', tag: 'الضبط', text: 'اختاري الضبط الصحيح: إنّ ... متعاونون.', choices: [{ id: 'a', t: 'المؤمنونَ' }, { id: 'b', t: 'المؤمنينَ' }, { id: 'c', t: 'المؤمنانِ' }], correct: 'b', explain: 'اسم إنّ منصوب، وجمع المذكر السالم يُنصب بالياء: المؤمنينَ.' },
    { id: 'n10', type: 'mcq', tag: 'المعاني', text: 'ما معنى «ليت» في: ليتَ الأيامَ تعودُ؟', choices: [{ id: 'a', t: 'التمني' }, { id: 'b', t: 'الترجي' }, { id: 'c', t: 'التشبيه' }], correct: 'a', explain: '«ليت» للتمني، وغالبًا تكون لما يصعب أو يستحيل حصوله.' },
    { id: 'n11', type: 'tf', tag: 'العمل', text: 'خبر «إنّ» يكون منصوبًا دائمًا.', correct: 'false', explain: 'خطأ، «إنّ» تنصب الاسم وترفع الخبر، فخبرها مرفوع.' },
    { id: 'n12', type: 'mcq', tag: 'الإعراب', text: 'إعراب «الشمسَ» في الجملة:', example: 'حسبتُ الشمسَ قريبةً.', choices: [{ id: 'a', t: 'اسم حسب منصوب' }, { id: 'b', t: 'مفعول به أول منصوب' }, { id: 'c', t: 'مبتدأ مرفوع' }], correct: 'b', explain: '«حسب» من أخوات ظنّ تنصب مفعولين، و«الشمسَ» مفعول به أول.' }]
};
const LESSON_TPLS = { istithna: TPL_ISTITHNA, nawasikh: TPL_NAWASIKH };
