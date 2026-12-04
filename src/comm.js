/* ---------------- messages ---------------- */
const toLabel = m => m.to === 'all' ? 'كل الطلاب' : m.to === 'admin' ? 'المعلم' : m.to?.startsWith('class:') ? 'فصل ' + clsName(m.to.slice(6)) : (m.toName || userById(m.to)?.name || '');
const isUnread = m => m.from !== S.user.uid && !(m.readBy || []).includes(S.user.uid);
const msgRow = m => `<button class="msg ${isUnread(m) ? 'unread' : ''}" data-a="openMsg" data-id="${m.id}">${m.kind === 'cert' ? `<span class="av" style="background:var(--gold)">${ico('cert', 'style="width:22px"')}</span>` : avatar(m.from === S.user.uid ? toLabel(m) : m.fromName, 42)}<div class="grow"><div class="row sp" style="gap:6px"><b>${m.from === S.user.uid ? 'إلى: ' + esc(toLabel(m)) : esc(m.fromName)}</b><span class="small muted">${ago(m.createdAt)}</span></div><div style="font-weight:600;font-size:15px">${esc(m.subject || (m.kind === 'cert' ? 'شهادة تقدير' : ''))}</div><p class="small muted">${esc(m.kind === 'cert' ? 'لديك شهادة تقدير جديدة، افتحها' : m.body)}</p></div>${m.to === 'all' || m.to?.startsWith('class:') ? '<span class="chip br">عامة</span>' : ''}</button>`;
VIEWS.msgs = () => {
  const f = S.p.f || 'in'; const st = S.me.role === 'student';
  let list = S.msgs.filter(m => f === 'out' ? m.from === S.user.uid : f === 'cert' ? m.kind === 'cert' : m.from !== S.user.uid && (!isAdmin() || m.to === 'admin' || m.to === S.user.uid));
  return `<div class="top"><div class="t"><h1>الرسائل</h1><p class="muted">${unreadCount()} غير مقروءة</p></div><button class="btn" data-a="compose">${ico('send')} رسالة جديدة</button></div>
  <div class="tabs" style="margin-bottom:16px">${[['in', 'الواردة'], ['out', 'المرسلة'], ...(st ? [] : [['cert', 'الشهادات المرسلة']])].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-a="go" data-v="msgs" data-f="${k}">${l}</button>`).join('')}</div>
  ${list.length ? `<div class="list">${list.map(msgRow).join('')}</div>` : empty('لا توجد رسائل', 'msg')}`;
};
A.openMsg = async el => {
  const m = S.msgs.find(x => x.id === el.dataset.id); if (!m) return;
  if (isUnread(m)) { m.readBy = [...(m.readBy || []), S.user.uid]; DB.update('messages', m.id, { readBy: m.readBy }).catch(() => { }); }
  if (m.kind === 'cert') return A.openCert({ dataset: { id: m.id } });
  const canReply = m.from !== S.user.uid;
  openModal(`<div class="row">${avatar(m.fromName)}<div class="grow"><b>${esc(m.fromName)}</b><div class="small muted">إلى ${esc(toLabel(m))} · ${fmtDT(m.createdAt)}</div></div></div><h2 style="margin-top:16px">${esc(m.subject)}</h2><p style="white-space:pre-wrap;margin-top:10px;line-height:1.9">${esc(m.body)}</p><div class="row" style="justify-content:flex-end;margin-top:20px">${isAdmin() || m.from === S.user.uid ? `<button class="btn danger" data-a="delMsg" data-id="${m.id}">${ico('trash')} حذف</button>` : ''}${canReply ? `<button class="btn" data-a="compose" data-to="${S.me.role === 'student' ? 'admin' : m.from}" data-sub="رد: ${esc(m.subject)}">${ico('send')} رد</button>` : ''}<button class="btn ghost" data-a="close">إغلاق</button></div>`);
  softRender();
};
A.delMsg = async el => { closeModal(); if (await ask('حذف الرسالة؟', '', 'حذف', true)) safe(async () => { await DB.del('messages', el.dataset.id); }, 'تم الحذف'); };
A.msgTo = el => A.compose({ dataset: { to: el.dataset.id } });
A.compose = el => {
  const st = S.me.role === 'student'; const to = el.dataset?.to || (st ? 'admin' : 'all');
  const opts = st ? `<option value="admin">المعلم</option>` : `${isAdmin() ? '<option value="all">رسالة عامة لكل الطلاب</option>' : ''}${myClasses().map(c => `<option value="class:${c.id}">فصل ${esc(c.name)} (عامة)</option>`).join('')}<optgroup label="رسالة خاصة لطالب">${students().map(u => `<option value="${u.id}">${esc(u.name)} · ${esc(clsName(u.classId))}</option>`).join('')}</optgroup>${isDelegate() ? '<option value="admin">المدير العام</option>' : ''}${isAdmin() ? `<optgroup label="المفوضون">${S.users.filter(u => u.role === 'delegate').map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join('')}</optgroup>` : ''}`;
  openModal(`<h2>رسالة جديدة</h2><form class="col" data-f="sendMsg" style="margin-top:14px"><label class="f">إلى<select class="in" id="m-to">${opts}</select></label><label class="f">العنوان<input class="in" id="m-sub" required maxlength="120" value="${esc(el.dataset?.sub || '')}"></label><label class="f">نص الرسالة<textarea class="in" id="m-body" required maxlength="4000" style="min-height:150px"></textarea></label><div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" data-a="close">إلغاء</button><button class="btn" type="submit">${ico('send')} إرسال</button></div></form>`);
  const s = $('#m-to'); if ([...s.options].some(o => o.value === to)) s.value = to; $('#m-sub').focus();
};
FORMS.sendMsg = () => { const to = $('#m-to').value; const toName = to === 'all' ? 'كل الطلاب' : to === 'admin' ? 'المعلم' : to.startsWith('class:') ? clsName(to.slice(6)) : (userById(to)?.name || ''); safe(async () => { await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to, toName, kind: 'msg', subject: $('#m-sub').value.trim(), body: $('#m-body').value.trim(), createdAt: now(), readBy: [] }); closeModal(); }, 'تم الإرسال'); };

/* ---------------- certificates ---------------- */
const EMB = {
  star: '<path d="M50 14l10.6 21.5 23.7 3.4-17.2 16.8 4.1 23.6L50 68.2 28.8 79.3l4.1-23.6L15.7 38.9l23.7-3.4z"/>',
  flower: '<g>' + [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="50" cy="28" rx="11" ry="18" transform="rotate(${a} 50 50)"/>`).join('') + '<circle cx="50" cy="50" r="11" fill="#fff" opacity=".8"/></g>',
  medal: '<circle cx="50" cy="50" r="30"/><path d="M50 30l5.9 12 13.2 1.9-9.5 9.3 2.2 13.1L50 60.1l-11.8 6.2 2.2-13.1-9.5-9.3 13.2-1.9z" fill="#fff" opacity=".85"/>'
};
function certHTML(c, anim) {
  if (!c) return ''; const T = CERT_THEMES[c.theme] || CERT_THEMES.royal;
  const corner = r => `<svg class="orn" viewBox="0 0 100 100" style="width:18%;${r}"><path d="M4 4c30 0 52 6 64 22M4 4c0 30 6 52 22 64M14 14c18 4 28 12 34 26M14 14c4 18 12 28 26 34" fill="none" stroke="${T.cf}" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="5" fill="${T.cf}"/><circle cx="40" cy="20" r="2.5" fill="${T.cf}" opacity=".6"/><circle cx="20" cy="40" r="2.5" fill="${T.cf}" opacity=".6"/></svg>`;
  const sp = anim ? Array.from({ length: 14 }, (_, i) => `<i class="spark" style="background:${i % 2 ? T.cf : T.cn};top:${(i * 37) % 90 + 4}%;left:${(i * 53) % 92 + 3}%;animation-delay:${(i * .31) % 2.4}s"></i>`).join('') : '';
  return `<div class="cert ${anim ? 'anim' : ''}" style="background:${T.bg};--cf:${T.cf};--ct:${T.ct};--cn:${T.cn}">${sp}<div class="frame"></div>${corner('top:2%;right:2%')}${corner('top:2%;left:2%;transform:scaleX(-1)')}${corner('bottom:2%;right:2%;transform:scaleY(-1)')}${corner('bottom:2%;left:2%;transform:scale(-1)')}
  <svg class="seal" viewBox="0 0 100 100" fill="${T.cf}">${EMB[c.emblem] || EMB.star}</svg><div class="ttl">${esc(c.heading)}</div><div class="sub">تُمنح بكل فخر إلى</div><div class="nm">${esc(c.name)}</div><div class="bd">${esc(c.body)}</div>
  <div class="ft"><div><span>المعلم</span><b>${esc(c.teacher || '')}</b></div><div><span>${esc(c.school || '')}</span><b>${esc(c.date || '')}</b></div></div></div>`;
}
const fillVars = (t, v) => String(t || '').replace(/\{(الاسم|الفصل|الاختبار|الدرجة|التاريخ)\}/g, (_, k) => v[k] ?? '');
function certFor(tpl, u, extra = {}) { const v = { 'الاسم': u.name, 'الفصل': clsName(u.classId), 'التاريخ': fmtDate(now()), 'الاختبار': extra.quiz || '', 'الدرجة': extra.score || '' }; return { theme: tpl.theme, emblem: tpl.emblem, heading: fillVars(tpl.heading, v), body: fillVars(tpl.body, v).trim(), name: u.name, className: clsName(u.classId), teacher: S.settings.teacherName || S.me.name, school: S.settings.schoolName || '', date: fmtDate(now()) }; }
A.openCert = el => { const m = S.msgs.find(x => x.id === el.dataset.id); openModal(`<div class="cert-print">${certHTML(m.cert, true)}</div><div class="row noprint" style="justify-content:center;margin-top:16px"><button class="btn gold" data-a="printCert">${ico('print')} طباعة الشهادة</button><button class="btn ghost" data-a="close">إغلاق</button></div>`, true); setTimeout(confetti, 300); };
A.printCert = () => doPrint(true);
VIEWS.certs = () => {
  const sent = S.msgs.filter(m => m.kind === 'cert');
  return `<div class="top"><div class="t"><h1>شهادات الشكر والتقدير</h1><p class="muted">صمّم قوالبك وأرسلها لطالب أو لمجموعة بلمسة واحدة. استخدم {الاسم} {الفصل} {الاختبار} {الدرجة} {التاريخ}</p></div><div class="row"><button class="btn ghost" data-a="tplEdit">${ico('plus')} قالب جديد</button><button class="btn gold" data-a="certTo">${ico('send')} إرسال شهادة</button></div></div>
  <div class="grid g2">${S.templates.map(t => `<div class="card col"><div>${certHTML(certFor(t, { name: 'اسم الطالب', classId: S.classes[0]?.id }, { quiz: 'اختبار الوحدة', score: '100%' }))}</div><div class="row sp"><b>${esc(t.title)}</b><div class="row"><button class="btn sm soft" data-a="tplEdit" data-id="${t.id}">${ico('edit')} تعديل</button><button class="btn sm gold" data-a="certTo" data-t="${t.id}">${ico('send')} إرسال</button><button class="btn icon sm danger" data-a="tplDel" data-id="${t.id}">${ico('trash')}</button></div></div></div>`).join('')}</div>
  <h2 style="margin:26px 0 12px">المرسلة (${sent.length})</h2>${sent.length ? `<div class="list">${sent.slice(0, 40).map(m => `<div class="item">${avatar(m.cert?.name || '')}<div class="grow"><b>${esc(m.cert?.name)}</b><div class="small muted">${esc(m.cert?.heading)} · ${ago(m.createdAt)}</div></div>${(m.readBy || []).includes(m.to) ? '<span class="chip ok">شاهدها</span>' : '<span class="chip">لم تُفتح بعد</span>'}</div>`).join('')}</div>` : empty('لم ترسل شهادات بعد', 'cert')}`;
};
A.tplEdit = el => {
  const t = S.templates.find(x => x.id === el.dataset?.id) || { title: 'قالب جديد', theme: 'royal', emblem: 'star', heading: 'شهادة تقدير', body: 'تقديرًا لتميزك في {الاختبار}' };
  S.tpl = clone(t);
  openModal(`<h2>${t.id ? 'تعديل القالب' : 'قالب جديد'}</h2><div class="grid g2" style="margin-top:14px;align-items:start"><div class="col"><label class="f">اسم القالب<input class="in" data-b="cert:title" value="${esc(t.title)}"></label><label class="f">العنوان الكبير<input class="in" data-b="cert:heading" value="${esc(t.heading)}"></label><label class="f">نص الشهادة<textarea class="in" data-b="cert:body" style="min-height:120px">${esc(t.body)}</textarea></label><div class="f"><span class="small">التصميم</span><div class="pick">${Object.entries(CERT_THEMES).map(([k, v]) => `<label><input type="radio" name="ct" ${t.theme === k ? 'checked' : ''} data-c="tplTheme" value="${k}"><span>${v.n}</span></label>`).join('')}</div></div><div class="f"><span class="small">الشعار</span><div class="pick">${[['star', 'نجمة'], ['flower', 'زهرة'], ['medal', 'وسام']].map(([k, l]) => `<label><input type="radio" name="ce" ${t.emblem === k ? 'checked' : ''} data-c="tplEmb" value="${k}"><span>${l}</span></label>`).join('')}</div></div></div><div id="tpl-prev">${certHTML(certFor(t, { name: 'اسم الطالب', classId: S.classes[0]?.id }, { quiz: 'اختبار الوحدة', score: '100%' }))}</div></div><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn" data-a="tplSave">حفظ القالب</button></div>`, true);
};
const tplPrev = () => { const p = $('#tpl-prev'); if (p) p.innerHTML = certHTML(certFor(S.tpl, { name: 'اسم الطالب', classId: S.classes[0]?.id }, { quiz: 'اختبار الوحدة', score: '100%' })); };
BINDX = el => { const [k, f] = el.dataset.b.split(':'); if (k === 'cert' && S.tpl) { S.tpl[f] = el.value; tplPrev(); } };
A.tplTheme = el => { S.tpl.theme = el.value; tplPrev(); };
A.tplEmb = el => { S.tpl.emblem = el.value; tplPrev(); };
A.tplSave = () => { const t = S.tpl; safe(async () => { const d = { title: t.title, theme: t.theme, emblem: t.emblem, heading: t.heading, body: t.body, updatedAt: now() }; if (t.id) await DB.update('templates', t.id, d); else await DB.add('templates', { ...d, createdAt: now() }); closeModal(); S.templates = await DB.query('templates'); render(); }, 'تم حفظ القالب'); };
A.tplDel = async el => { if (await ask('حذف القالب؟', '', 'حذف', true)) safe(async () => { await DB.del('templates', el.dataset.id); S.templates = await DB.query('templates'); render(); }, 'تم الحذف'); };
A.certTo = el => {
  if (!isAdmin()) return toast('إرسال الشهادات متاح للمدير');
  if (!S.templates.length) return toast('أنشئ قالبًا أولًا');
  const pre = el.dataset?.id ? [el.dataset.id] : (el.dataset?.ids || '').split(',').filter(Boolean); const qz = el.dataset?.quiz || '';
  openModal(`<h2>${ico('cert', 'style="width:26px;vertical-align:middle"')} إرسال شهادة تقدير</h2><div class="col" style="margin-top:14px"><label class="f">القالب<select class="in" id="ct-t" data-c="ctPrev">${S.templates.map(t => `<option value="${t.id}" ${t.id === el.dataset?.t ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label><label class="f">مرتبطة باختبار (لتعبئة {الاختبار} و{الدرجة})<select class="in" id="ct-q" data-c="ctPrev"><option value="">بدون</option>${S.quizzes.filter(q => ['published', 'closed'].includes(q.status)).map(q => `<option value="${q.id}" ${q.id === qz ? 'selected' : ''}>${esc(q.title)}</option>`).join('')}</select></label>
  <div class="f"><div class="row sp"><span class="small">الطلاب <b id="ct-n" class="chip br">0 مختار</b></span><div class="row" style="gap:6px"><button type="button" class="btn sm ghost" data-a="ctNone">إلغاء التحديد</button></div></div>
  <input class="in" id="ct-s" placeholder="ابحث باسم الطالبة…" oninput="(()=>{const v=this.value.trim();document.querySelectorAll('.ct-row').forEach(l=>l.style.display=!v||l.dataset.n.includes(v)?'':'none');document.querySelectorAll('.ct-grp').forEach(g=>g.style.display=[...g.querySelectorAll('.ct-row')].some(l=>l.style.display!=='none')?'':'none')})()">
  <div class="ct-box">${ctGroups(ctPool(pre)).map(([cid, list]) => `<div class="ct-grp"><div class="row sp" style="margin:6px 0"><b class="small">${esc(clsName(cid) || 'بدون فصل')} (${list.length})</b><button type="button" class="btn sm ghost" data-a="ctCls" data-c="${cid}">تحديد الفصل كله</button></div><div class="pick">${list.map(u => `<label class="ct-row" data-n="${esc(u.name)}"><input type="checkbox" class="ct-u" data-cl="${cid}" value="${u.id}" ${pre.includes(u.id) ? 'checked' : ''}><span>${esc(u.name)}</span></label>`).join('')}</div></div>`).join('')}</div></div><div id="ct-prev"></div></div><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn gold" data-a="certSend">${ico('send')} إرسال</button></div>`, true);
  A.ctPrev(); ctCount(); setTimeout(() => $('.ct-u:checked')?.closest('label')?.scrollIntoView({ block: 'center' }), 60);
};
function ctPool(pre = []) {
  const m = new Map(students().map(u => [u.id, u]));
  for (const x of S.subs || []) if (x.uid && !m.has(x.uid) && (isAdmin() || (S.me.delegateClasses || []).includes(x.classId))) m.set(x.uid, { id: x.uid, name: x.name || 'طالبة', classId: x.classId || '', role: 'student' });
  for (const id of pre) if (!m.has(id)) { const u = userById(id); if (u) m.set(id, u); }
  return [...m.values()];
}
function ctGroups(list) { const g = {}; list.forEach(u => (g[u.classId || ''] ||= []).push(u)); const ord = myClasses().map(c => c.id); return Object.entries(g).sort((a, b) => (ord.indexOf(a[0]) + 1 || 999) - (ord.indexOf(b[0]) + 1 || 999)).map(([k, v]) => [k, v.sort((a, b) => a.name.localeCompare(b.name, 'ar'))]); }
const ctUser = id => userById(id) || ctPool().find(u => u.id === id);
const ctCount = () => { const n = $$('.ct-u:checked').length; if ($('#ct-n')) $('#ct-n').textContent = n + ' مختار'; };
document.addEventListener('change', e => { if (e.target.classList?.contains('ct-u')) { ctCount(); A.ctPrev(); } });
A.ctNone = () => { $$('.ct-u').forEach(x => x.checked = false); ctCount(); A.ctPrev(); };
A.ctCls = el => { const b = $$('.ct-u').filter(x => x.dataset.cl === el.dataset.c); const all = b.every(x => x.checked); b.forEach(x => x.checked = !all); ctCount(); A.ctPrev(); };
const ctExtra = (u, qid) => { if (!qid) return {}; const q = quizById(qid); const s = S.subs.find(x => x.quizId === qid && x.uid === u.id); const ev = s ? evalSub(q, S.keys[qid], s, S.reviews[s.id]) : null; return { quiz: q.title, score: ev ? `${ev.total} من ${ev.max}` : '' }; };
A.ctPrev = () => { const t = S.templates.find(x => x.id === $('#ct-t').value); const u = ctUser($$('.ct-u:checked')[0]?.value) || { name: 'اسم الطالب', classId: S.classes[0]?.id }; $('#ct-prev').innerHTML = certHTML(certFor(t, u, ctExtra(u, $('#ct-q').value))); };
A.certSend = () => {
  const t = S.templates.find(x => x.id === $('#ct-t').value), qid = $('#ct-q').value; const ids = $$('.ct-u:checked').map(x => x.value); if (!ids.length) return toast('اختر طالبًا واحدًا على الأقل');
  safe(async () => { for (const id of ids) { const u = ctUser(id); await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to: id, toName: u.name, kind: 'cert', subject: t.heading, body: '', cert: certFor(t, u, ctExtra(u, qid)), createdAt: now(), readBy: [] }); } closeModal(); }, `أُرسلت ${ids.length} شهادة`);
};

/* ---------------- reports ---------------- */
const tagAgg = items => { const m = {}; items.forEach(i => { if (i.status === 'review') return; const t = i.q.tag || QT[i.q.type].n; (m[t] ||= [0, 0]); m[t][0] += i.score; m[t][1] += i.max; }); return m; };
const backBtn = () => `<button class="btn ghost" data-a="nav" data-v="${S.p.from || 'reports'}">${ico('back')} رجوع</button>`;
const prBtn = `<button class="btn ghost" data-a="print">${ico('print')} طباعة</button>`;
VIEWS.reports = () => {
  const pubs = S.quizzes.filter(q => ['published', 'closed'].includes(q.status));
  const cards = [['treport', 'spark', 'تقرير التدريب الشامل', 'من تدرّبت ومن لم تتدرب، وإتقان المهارات'], ['honor', 'cert', 'لوحة الشرف والمتابعة', 'الأوائل، الأكثر تحسنًا، ومن يحتاج دعمًا'], ['skills', 'spark', 'خريطة المهارات', 'إتقان كل طالب لكل مهارة أو درس'], ['particip', 'users', 'المشاركة والغياب', 'من سلّم ومن لم يسلّم في كل اختبار'], ['compare', 'chart', 'مقارنة الفصول', 'متوسطات الفصول في كل اختبار']];
  return `<div class="top"><div class="t"><h1>التقارير</h1><p class="muted">كل تقرير قابل للطباعة</p></div></div><div class="col" style="gap:22px">
  <div class="grid g4">${cards.map(([v, i, t, d]) => `<button class="type" data-a="go" data-v="${v}">${ico(i)}<b>${t}</b><small>${d}</small></button>`).join('')}</div>
  <section><h2 style="margin-bottom:12px">تقارير الاختبارات</h2>${pubs.length ? `<div class="list">${pubs.map(q => { const r = quizResults(q.id); return `<button class="item" style="cursor:pointer;text-align:start" data-a="go" data-v="qreport" data-id="${q.id}" data-from="reports"><span class="qnum" style="background:${colorOf(q.id)}">${ico('quiz', 'style="width:20px"')}</span><div class="grow"><b>${esc(q.title)}</b><div class="small muted">${(q.classIds || []).map(clsName).join('، ')} · ${r.length} تسليم</div></div><b>${r1(avg(r.map(x => x.ev.pct)))}%</b></button>`; }).join('')}</div>` : empty('انشر اختبارًا لتظهر تقاريره')}</section>
  <section class="grid g2"><div class="card"><h3>تقرير طالب</h3><select class="in" data-c="pickRep" data-v="sreport"><option value="">اختر الطالب</option>${students().map(u => `<option value="${u.id}">${esc(u.name)} · ${esc(clsName(u.classId))}</option>`).join('')}</select></div><div class="card"><h3>تقرير فصل</h3><select class="in" data-c="pickRep" data-v="creport"><option value="">اختر الفصل</option>${myClasses().map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div></section></div>`;
};
A.pickRep = el => el.value && go(el.dataset.v, { id: el.value, from: 'reports' });

VIEWS.qreport = () => {
  const q = quizById(S.p.id); if (!q) return VIEWS.reports(); const k = S.keys[q.id]; const res = quizResults(q.id); const P = res.map(r => r.ev.pct); const aud = quizAudience(q); const missing = aud.filter(u => !res.some(r => r.sub.uid === u.id));
  const n = res.length, g = Math.max(1, Math.round(n * .27)); const up = res.slice(0, g), lo = res.slice(-g);
  const items = q.questions.filter(x => x.type !== 'passage').map((x, i) => { const sc = it => !it || it.status === 'review' ? null : it.score / (it.max || 1); const all = res.map(r => sc(r.ev.items.find(y => y.qid === x.id))).filter(v => v != null); const pU = avg(up.map(r => sc(r.ev.items.find(y => y.qid === x.id))).filter(v => v != null)), pL = avg(lo.map(r => sc(r.ev.items.find(y => y.qid === x.id))).filter(v => v != null)); const p = avg(all) * 100; const D = n >= 4 ? pU - pL : null; let dist = ''; if (x.type === 'mcq' && n) { const c = {}; res.forEach(r => { const a = r.sub.answers?.[x.id]; if (a) c[a] = (c[a] || 0) + 1; }); dist = x.choices.map(ch => `<span class="chip ${ch.id === k?.answers?.[x.id]?.correct ? 'ok' : ''}" title="${esc(ch.t)}">${esc(ch.t.slice(0, 18))}: ${pct(c[ch.id] || 0, n)}%</span>`).join(' '); } const flag = !n ? '' : p >= 90 ? '<span class="chip">سهل جدًا</span>' : p < 30 ? '<span class="chip bad">صعب جدًا</span>' : D != null && D < .15 ? '<span class="chip warn">تمييز ضعيف</span>' : '<span class="chip ok">جيد</span>'; return { x, i, p, D, dist, flag }; });
  return `<div class="top noprint">${backBtn()}<div class="row">${prBtn}<button class="btn ghost" data-a="exportQuiz" data-id="${q.id}">${ico('dl')} Excel</button>${isAdmin() ? `<button class="btn gold" data-a="certTo" data-ids="${res.filter(r => r.ev.pct >= 90).map(r => r.sub.uid).join(',')}" data-quiz="${q.id}">${ico('cert')} شهادات للمتفوقين</button>` : ''}</div></div>${printHead('تقرير اختبار: ' + q.title)}
  <div class="col" style="gap:18px"><div><h1>${esc(q.title)}</h1><p class="muted">${(q.classIds || []).map(clsName).join('، ')} · ${q.totalPoints} درجة · ${fmtDate(q.publishedAt || q.createdAt)}</p></div>
  <div class="grid g4">${stat(`${n}/${aud.length}`, 'المشاركة')}${stat(r1(avg(P)) + '%', 'المتوسط', 'var(--brand)')}${stat(r1(median(P)) + '%', 'الوسيط', 'var(--accent)')}${stat(pct(P.filter(p => p >= 50).length, n) + '%', 'نسبة النجاح', 'var(--ok)')}${stat((n ? Math.max(...P) : 0) + '%', 'أعلى درجة', 'var(--gold)')}${stat((n ? Math.min(...P) : 0) + '%', 'أقل درجة', 'var(--bad)')}${stat(r1(stdev(P)), 'الانحراف المعياري', 'var(--muted)')}${stat(n ? fmtLeft(avg(res.map(r => (r.sub.timeSpent || 0) * 1000))) : '-', 'متوسط وقت الحل', 'var(--brand)')}</div>
  <div class="card"><h3>توزيع الدرجات</h3>${n ? histSVG(P) : '<p class="muted">لا توجد تسليمات</p>'}</div>
  <div class="card"><h3>تحليل الأسئلة</h3><p class="small muted" style="margin-bottom:10px">نسبة الإجابة الصحيحة، ومعامل التمييز بين أعلى 27% وأدنى 27% من الطلاب. سؤال بتمييز ضعيف يستحق المراجعة</p><div class="scroll"><table><thead><tr><th>#</th><th>السؤال</th><th>النوع</th><th style="min-width:140px">نسبة الصحة</th><th class="num">التمييز</th><th>الحكم</th></tr></thead><tbody>${items.map(r => `<tr><td>${r.i + 1}</td><td>${esc(r.x.text.slice(0, 90))}${r.dist ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${r.dist}</div>` : ''}</td><td class="small">${QT[r.x.type].n}</td><td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="bar grow"><i style="width:${r.p}%;background:${pctColor(r.p)}"></i></div><b class="small">${Math.round(r.p)}%</b></div></td><td class="num">${r.D == null ? '-' : r.D.toFixed(2)}</td><td>${r.flag}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>ترتيب الطلاب</h3>${n ? `<table class="stack"><thead><tr><th>#</th><th>الطالب</th><th>الفصل</th><th class="num">الدرجة</th><th>التقدير</th><th></th></tr></thead><tbody>${res.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.user.name)}</b></td><td>${esc(clsName(r.sub.classId))}</td><td class="num">${r.ev.total}/${r.ev.max} (${r.ev.pct}%)</td><td><span class="chip ${grade5(r.ev.pct)[1]}">${grade5(r.ev.pct)[0]}</span>${r.ev.pending ? ' <span class="chip warn">مراجعة</span>' : ''}</td><td class="noprint"><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm ghost" data-a="subDetail" data-id="${r.sub.id}">التفاصيل</button>${isAdmin() ? `<button class="btn icon sm soft" title="السماح بإعادة المحاولة" aria-label="السماح بإعادة المحاولة" data-a="retakeOpen" data-q="${q.id}" data-u="${r.sub.uid}">${ico('refresh')}</button><button class="btn icon sm gold" title="إرسال شهادة تقدير" aria-label="إرسال شهادة تقدير" data-a="certTo" data-id="${r.sub.uid}" data-quiz="${q.id}">${ico('cert')}</button>` : ''}</div></td></tr>`).join('')}</tbody></table>` : '<p class="muted">—</p>'}</div>
  ${integrityCard(q, res)}
  ${missing.length ? `<div class="card"><div class="row sp"><h3 style="margin:0">لم يسلّموا (${missing.length})</h3><button class="btn sm soft noprint" data-a="remind" data-id="${q.id}">${ico('send')} تذكيرهم</button></div><div class="row" style="margin-top:10px;gap:6px">${missing.map(u => isAdmin() ? `<button class="chip" style="cursor:pointer;border:0" title="السماح بمحاولة / تمديد الوقت" data-a="retakeOpen" data-q="${q.id}" data-u="${u.id}">${esc(u.name)} ${ico('refresh', 'style="width:13px;vertical-align:middle"')}</button>` : `<span class="chip">${esc(u.name)}</span>`).join('')}${isAdmin() ? '<p class="small muted" style="width:100%;margin-top:6px">اضغطي على اسم الطالبة لتمديد الوقت لها إذا انتهى الاختبار</p>' : ''}</div></div>` : ''}</div>`;
};
A.remind = el => { const q = quizById(el.dataset.id); const res = quizResults(q.id); const miss = quizAudience(q).filter(u => !res.some(r => r.sub.uid === u.id)); safe(async () => { for (const u of miss) await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to: u.id, toName: u.name, kind: 'msg', subject: 'تذكير باختبار', body: `لم تسلّم اختبار «${q.title}» بعد${q.dueAt ? `، وآخر موعد ${fmtDT(q.dueAt)}` : ''}. بالتوفيق!`, createdAt: now(), readBy: [] }); }, `أُرسل التذكير إلى ${miss.length}`); };
A.exportQuiz = el => { const q = quizById(el.dataset.id); const qs = q.questions.filter(x => x.type !== 'passage'); const rows = [['الترتيب', 'الاسم', 'الفصل', 'الدرجة', 'من', 'النسبة', ...qs.map((x, i) => 'س' + (i + 1))]]; quizResults(q.id).forEach((r, i) => rows.push([i + 1, r.user.name, clsName(r.sub.classId), r.ev.total, r.ev.max, r.ev.pct, ...qs.map(x => { const it = r.ev.items.find(y => y.qid === x.id); return it?.status === 'review' ? 'مراجعة' : it?.score; })])); downloadCSV(q.title, rows); };

VIEWS.sreport = () => {
  const u = userById(S.p.id); if (!u) return VIEWS.reports(); const E = studentEvals(u.id); const P = E.map(e => e.ev.pct); const a = avg(P);
  const mates = classStudents(u.classId).map(m => ({ id: m.id, a: avg(studentEvals(m.id).map(e => e.ev.pct)), n: studentEvals(m.id).length })).filter(m => m.n).sort((x, y) => y.a - x.a); const rank = mates.findIndex(m => m.id === u.id) + 1;
  const tags = Object.entries(tagAgg(E.flatMap(e => e.ev.items))).map(([l, [s, m]]) => ({ l, v: pct(s, m) })).sort((x, y) => y.v - x.v);
  const types = {}; E.flatMap(e => e.ev.items).forEach(i => { if (i.status === 'review') return; const t = QT[i.q.type].n; (types[t] ||= [0, 0]); types[t][0] += i.score; types[t][1] += i.max; });
  const missed = S.quizzes.filter(q => ['published', 'closed'].includes(q.status) && q.classIds.includes(u.classId) && !E.some(e => e.q.id === q.id));
  const strong = tags.filter(t => t.v >= 80).slice(0, 3).map(t => t.l), weak = tags.filter(t => t.v < 60).slice(-3).map(t => t.l);
  const trend = P.length >= 2 ? P[P.length - 1] - P[0] : 0;
  const rec = [strong.length ? `يتميز في: ${strong.join('، ')}.` : '', weak.length ? `يحتاج دعمًا وتمارين إضافية في: ${weak.join('، ')}.` : '', P.length >= 2 ? (trend > 5 ? `مستواه في تحسن بمقدار ${r1(trend)} نقطة منذ أول اختبار.` : trend < -5 ? `تراجع مستواه ${r1(-trend)} نقطة منذ أول اختبار، يُنصح بمتابعته.` : 'مستواه ثابت عبر الاختبارات.') : '', missed.length ? `لم يؤدِّ ${missed.length} اختبار.` : ''].filter(Boolean);
  return `<div class="top noprint">${backBtn()}<div class="row">${prBtn}<button class="btn ghost" data-a="msgTo" data-id="${u.id}">${ico('msg')} رسالة</button>${isAdmin() ? `<button class="btn gold" data-a="certTo" data-id="${u.id}">${ico('cert')} شهادة</button>` : ''}</div></div>${printHead('تقرير الطالب')}
  <div class="col" style="gap:18px"><div class="row">${avatar(u.name, 64)}<div><h1>${esc(u.name)}</h1><p class="muted">${esc(clsName(u.classId))}${u.studentNo ? ' · ' + esc(u.studentNo) : ''}</p></div></div>
  <div class="grid g4">${stat(r1(a) + '%', 'المتوسط العام', pctColor(a))}${stat(E.length, 'اختبارات منجزة')}${stat(rank ? `${rank} / ${mates.length}` : '-', 'الترتيب في الفصل', 'var(--gold)')}${stat(grade5(a)[0], 'التقدير العام', 'var(--accent)')}</div>
  ${rec.length ? `<div class="card" style="background:var(--brandSoft);border-color:transparent"><h3>${ico('spark', 'style="width:20px;vertical-align:middle"')} قراءة ذكية لأداء الطالب</h3><ul style="margin:0;padding-inline-start:20px;line-height:2">${rec.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : ''}
  <div class="card"><h3>منحنى التقدم</h3>${lineSVG(E.map(e => ({ l: e.q.title, v: e.ev.pct })))}</div>
  <div class="grid g2"><div class="card"><h3>المهارات والدروس</h3>${hbars(tags)}</div><div class="card"><h3>الأداء حسب نوع السؤال</h3>${hbars(Object.entries(types).map(([l, [s, m]]) => ({ l, v: pct(s, m) })))}</div></div>
  <div class="card"><h3>سجل الاختبارات</h3>${E.length ? `<table class="stack"><thead><tr><th>الاختبار</th><th>التاريخ</th><th class="num">الدرجة</th><th>التقدير</th><th></th></tr></thead><tbody>${[...E].reverse().map(e => `<tr><td><b>${esc(e.q.title)}</b></td><td>${fmtDate(e.s.submittedAt)}</td><td class="num">${e.ev.total}/${e.ev.max} (${e.ev.pct}%)</td><td><span class="chip ${grade5(e.ev.pct)[1]}">${grade5(e.ev.pct)[0]}</span></td><td class="noprint"><button class="btn sm ghost" data-a="subDetail" data-id="${e.s.id}">التفاصيل</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted">لم يختبر بعد</p>'}${missed.length ? `<p class="small" style="margin-top:12px;color:var(--bad)">لم يؤدِّ: ${missed.map(q => esc(q.title)).join('، ')}</p>` : ''}</div></div>`;
};

VIEWS.creport = () => {
  const c = cls(S.p.id); if (!c) return VIEWS.reports(); const st = classStudents(c.id); const qs = S.quizzes.filter(q => q.classIds?.includes(c.id) && ['published', 'closed'].includes(q.status));
  const rows = st.map(u => { const E = studentEvals(u.id); return { u, n: E.length, a: avg(E.map(e => e.ev.pct)) }; }).sort((x, y) => y.a - x.a); const act = rows.filter(r => r.n);
  return `<div class="top noprint">${backBtn()}<div class="row">${prBtn}<button class="btn ghost" data-a="msgClass" data-id="${c.id}">${ico('msg')} رسالة للفصل</button></div></div>${printHead('تقرير فصل: ' + c.name)}
  <div class="col" style="gap:18px"><h1>${esc(c.name)}</h1><div class="grid g4">${stat(st.length, 'طالب')}${stat(qs.length, 'اختبار', 'var(--accent)')}${stat(r1(avg(act.map(r => r.a))) + '%', 'متوسط الفصل', 'var(--ok)')}${stat(act.filter(r => r.a < 60).length, 'يحتاجون دعمًا', 'var(--bad)')}</div>
  <div class="grid g2"><div class="card"><h3>متوسط كل اختبار</h3>${hbars(qs.map(q => { const r = quizResults(q.id).filter(x => x.sub.classId === c.id); return { l: q.title, v: avg(r.map(x => x.ev.pct)) }; }))}</div><div class="card"><h3>توزيع الطلاب</h3>${act.length ? histSVG(act.map(r => r.a)) : '<p class="muted">—</p>'}</div></div>
  <div class="card"><h3>ترتيب الطلاب</h3>${rows.length ? `<table class="stack"><thead><tr><th>#</th><th>الطالب</th><th class="num">الاختبارات</th><th>المتوسط</th><th>التقدير</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r.n ? i + 1 : '-'}</td><td><button class="btn sm ghost" style="padding:4px 8px" data-a="go" data-v="sreport" data-id="${r.u.id}" data-from="reports">${esc(r.u.name)}</button></td><td class="num">${r.n}/${qs.length}</td><td>${r.n ? `<div class="row" style="gap:8px;flex-wrap:nowrap"><div class="bar grow"><i style="width:${r.a}%;background:${pctColor(r.a)}"></i></div><b class="small">${r1(r.a)}%</b></div>` : '-'}</td><td>${r.n ? `<span class="chip ${grade5(r.a)[1]}">${grade5(r.a)[0]}</span>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">لا يوجد طلاب</p>'}</div></div>`;
};
A.msgClass = el => A.compose({ dataset: { to: 'class:' + el.dataset.id } });

VIEWS.skills = () => {
  const c = S.p.c || myClasses()[0]?.id; const st = c ? classStudents(c) : []; const data = st.map(u => ({ u, t: tagAgg(studentEvals(u.id).flatMap(e => e.ev.items)) })); const tags = [...new Set(data.flatMap(d => Object.keys(d.t)))];
  const cell = v => v == null ? '<td style="background:var(--surface2)">-</td>' : `<td style="background:color-mix(in srgb,${pctColor(v)} ${25 + v * .55}%,var(--surface));color:${v > 55 ? '#fff' : 'var(--ink)'}">${v}%</td>`;
  return `<div class="top noprint">${backBtn()}<div class="row"><select class="in" style="width:auto" data-c="skCls">${myClasses().map(x => `<option value="${x.id}" ${x.id === c ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>${prBtn}</div></div>${printHead('خريطة المهارات: ' + clsName(c))}
  <h1 style="margin-bottom:6px">خريطة المهارات</h1><p class="muted" style="margin-bottom:16px">تُبنى من خانة «المهارة أو الدرس» في كل سؤال. الألوان الحمراء تكشف الفجوات بسرعة</p>
  ${tags.length ? `<div class="card scroll" style="padding:12px"><table class="heat"><thead><tr><th style="text-align:start">الطالب</th>${tags.map(t => `<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${data.map(d => `<tr><td style="text-align:start;font-weight:500">${esc(d.u.name)}</td>${tags.map(t => cell(d.t[t] ? pct(...d.t[t]) : null)).join('')}</tr>`).join('')}<tr><td style="text-align:start"><b>متوسط الفصل</b></td>${tags.map(t => { const v = data.map(d => d.t[t]).filter(Boolean); return cell(v.length ? Math.round(avg(v.map(x => pct(...x)))) : null); }).join('')}</tr></tbody></table></div>` : empty('أضف «المهارة أو الدرس» للأسئلة لتظهر الخريطة', 'spark')}`;
};
A.skCls = el => go('skills', { c: el.value });

VIEWS.honor = () => {
  const all = students().map(u => { const E = studentEvals(u.id); const P = E.map(e => e.ev.pct); return { u, n: E.length, a: avg(P), imp: P.length >= 2 ? P[P.length - 1] - P[0] : null }; }).filter(r => r.n);
  const top = [...all].sort((x, y) => y.a - x.a).slice(0, 10), imp = all.filter(r => r.imp > 0).sort((x, y) => y.imp - x.imp).slice(0, 8), weak = all.filter(r => r.a < 60).sort((x, y) => x.a - y.a);
  const medal = i => ['#e0a22a', '#9aa7b0', '#c47a45'][i] || 'var(--brand)';
  return `<div class="top noprint">${backBtn()}<div class="row">${prBtn}${isAdmin() && top.length ? `<button class="btn gold" data-a="certTo" data-ids="${top.slice(0, 3).map(r => r.u.id).join(',')}">${ico('cert')} شهادات للأوائل</button>` : ''}</div></div>${printHead('لوحة الشرف والمتابعة')}
  <div class="col" style="gap:18px"><h1>لوحة الشرف</h1>${top.length ? `<div class="grid g3">${top.slice(0, 3).map((r, i) => `<div class="card center" style="border-top:6px solid ${medal(i)}"><svg viewBox="0 0 100 100" style="width:54px;fill:${medal(i)}">${EMB.medal}</svg><h2 style="margin-top:6px">${esc(r.u.name)}</h2><p class="muted small">${esc(clsName(r.u.classId))}</p><b class="disp" style="font-size:30px;color:${medal(i)}">${r1(r.a)}%</b></div>`).join('')}</div>` : empty('لا توجد نتائج بعد', 'cert')}
  ${top.length > 3 ? `<div class="card"><h3>بقية العشرة الأوائل</h3>${hbars(top.slice(3).map(r => ({ l: r.u.name, v: r.a })))}</div>` : ''}
  <div class="grid g2"><div class="card"><h3>الأكثر تحسنًا</h3>${imp.length ? `<div class="list">${imp.map(r => `<div class="item">${avatar(r.u.name, 36)}<div class="grow"><b>${esc(r.u.name)}</b><div class="small muted">${esc(clsName(r.u.classId))}</div></div><span class="chip ok">+${r1(r.imp)}</span></div>`).join('')}</div>` : '<p class="muted small">يحتاج اختبارين على الأقل لكل طالب</p>'}</div>
  <div class="card"><h3>يحتاجون متابعة ودعمًا</h3>${weak.length ? `<div class="list">${weak.map(r => `<div class="item">${avatar(r.u.name, 36)}<div class="grow"><b>${esc(r.u.name)}</b><div class="small muted">${esc(clsName(r.u.classId))}</div></div><span class="chip bad">${r1(r.a)}%</span><button class="btn icon sm ghost noprint" data-a="go" data-v="sreport" data-id="${r.u.id}" data-from="honor">${ico('chart')}</button></div>`).join('')}</div>` : '<p class="muted small">لا أحد تحت 60%، رائع!</p>'}</div></div></div>`;
};
VIEWS.particip = () => {
  const qs = S.quizzes.filter(q => ['published', 'closed'].includes(q.status));
  return `<div class="top noprint">${backBtn()}${prBtn}</div>${printHead('تقرير المشاركة')}<h1 style="margin-bottom:16px">المشاركة والغياب</h1>${qs.length ? `<div class="list">${qs.map(q => { const aud = quizAudience(q), res = quizResults(q.id); const miss = aud.filter(u => !res.some(r => r.sub.uid === u.id)); return `<div class="card"><div class="row sp"><b>${esc(q.title)}</b><span class="chip ${miss.length ? 'warn' : 'ok'}">${res.length}/${aud.length}</span></div><div class="bar" style="margin:10px 0"><i style="width:${pct(res.length, aud.length)}%"></i></div>${miss.length ? `<p class="small muted">لم يسلّم: ${miss.map(u => esc(u.name)).join('، ')}</p><button class="btn sm soft noprint" style="margin-top:8px" data-a="remind" data-id="${q.id}">${ico('send')} تذكير</button>` : '<p class="small" style="color:var(--ok)">سلّم الجميع</p>'}</div>`; }).join('')}</div>` : empty('لا توجد اختبارات منشورة')}`;
};
VIEWS.compare = () => {
  const qs = S.quizzes.filter(q => ['published', 'closed'].includes(q.status));
  return `<div class="top noprint">${backBtn()}${prBtn}</div>${printHead('مقارنة الفصول')}<h1 style="margin-bottom:16px">مقارنة الفصول</h1>${qs.length ? `<div class="grid g2">${qs.map(q => `<div class="card"><h3>${esc(q.title)}</h3>${hbars(q.classIds.map(c => { const r = quizResults(q.id).filter(x => x.sub.classId === c); return { l: clsName(c), v: avg(r.map(x => x.ev.pct)), c: colorOf(c) }; }))}</div>`).join('')}</div>` : empty('لا توجد بيانات')}`;
};

/* ---------- integrity report: leaving the page, pasting, and similar answers ---------- */
function similarPairs(q, res) {
  const out = [], txt = q.questions.filter(x => ['essay', 'short'].includes(x.type)), obj = q.questions.filter(x => ['mcq', 'tf', 'multi'].includes(x.type));
  for (let i = 0; i < res.length; i++) for (let j = i + 1; j < res.length; j++) {
    const A = res[i], B = res[j], why = [];
    for (const x of txt) { const a = String(A.sub.answers?.[x.id] || ''), b = String(B.sub.answers?.[x.id] || ''); if (normAr(a).length < 20 || normAr(b).length < 20) continue; const s = Math.max(tokenF1(a, b), levR(normAr(a), normAr(b))); if (s >= .85) why.push(`إجابة متطابقة تقريبًا (${Math.round(s * 100)}%) في: ${x.text.slice(0, 40)}`); }
    let same = 0, wa = 0, wb = 0;
    for (const x of obj) { const ia = A.ev.items.find(y => y.qid === x.id), ib = B.ev.items.find(y => y.qid === x.id); if (!ia || !ib) continue; const ea = ia.status !== 'correct', eb = ib.status !== 'correct'; if (ea) wa++; if (eb) wb++; if (ea && eb && JSON.stringify(ia.ans) === JSON.stringify(ib.ans) && ia.ans != null) same++; }
    if (same >= 3 && same / Math.max(1, Math.max(wa, wb)) >= .6) why.push(`نفس الإجابات الخاطئة في ${same} أسئلة`);
    if (why.length) out.push({ A, B, why });
  }
  return out;
}
function integrityCard(q, res) {
  const g = q.integrity || {}; const sus = res.filter(r => r.sub.integrity && (r.sub.integrity.leaves || r.sub.integrity.pastes || r.sub.integrity.pasteSus || r.sub.auto));
  const pairs = g.similarity === false || res.length < 2 ? [] : similarPairs(q, res);
  if (!sus.length && !pairs.length) return res.length && (g.trackFocus || g.noCopy || g.similarity) ? `<div class="card"><h3>${ico('shield', 'style="width:20px;vertical-align:middle"')} تقرير النزاهة</h3><p class="small" style="color:var(--ok)">لم يُرصد خروج من الاختبار ولا لصق ولا تشابه لافت.</p></div>` : '';
  return `<div class="card"><h3>${ico('shield', 'style="width:20px;vertical-align:middle"')} تقرير النزاهة</h3><p class="small muted" style="margin-bottom:10px">مؤشرات تستحق الانتباه وليست دليل غش بالضرورة. راجعها، ويمكنك سؤال الطالب شفهيًا.</p>
  ${pairs.length ? `<h3 style="font-size:16px">تشابه بين الطلاب (${pairs.length})</h3><div class="list" style="margin-bottom:14px">${pairs.map(p => `<div class="item"><div class="grow"><b>${esc(p.A.user.name)} و ${esc(p.B.user.name)}</b><div class="small muted">${p.why.map(esc).join(' · ')}</div></div><button class="btn sm ghost noprint" data-a="subDetail" data-id="${p.A.sub.id}">${esc(p.A.user.name.split(' ')[0])}</button><button class="btn sm ghost noprint" data-a="subDetail" data-id="${p.B.sub.id}">${esc(p.B.user.name.split(' ')[0])}</button></div>`).join('')}</div>` : ''}
  ${sus.length ? `<table class="stack"><thead><tr><th>الطالب</th><th class="num">مرات الخروج</th><th class="num">مدة الخروج</th><th class="num">محاولات لصق</th><th class="num">نص دفعة واحدة</th><th>تسليم تلقائي</th></tr></thead><tbody>${sus.sort((a, b) => (b.sub.integrity?.leaves || 0) - (a.sub.integrity?.leaves || 0)).map(r => { const s = r.sub.integrity || {}; return `<tr><td><b>${esc(r.user.name)}</b></td><td class="num">${s.leaves || 0}</td><td class="num">${fmtLeft((s.awayMs || 0))}</td><td class="num">${s.pastes || 0}</td><td class="num">${s.pasteSus || 0}</td><td>${r.sub.auto ? '<span class="chip warn">نعم</span>' : ''}</td></tr>`; }).join('')}</tbody></table>` : ''}</div>`;
}

/* ---------- إعادة المحاولة وتمديد الوقت لطالبة واحدة ---------- */
A.retakeOpen = el => {
  const q = quizById(el.dataset.q), uid = el.dataset.u, u = userById(uid) || { name: (S.subs.find(x => x.uid === uid) || {}).name || 'الطالبة' };
  const sub = S.subs.find(x => x.quizId === q.id && x.uid === uid); const ev = sub ? evalSub(q, S.keys[q.id], sub, S.reviews[sub.id]) : null;
  const ended = q.dueAt && q.dueAt < now() + 30 * 6e4, prevExt = (q.ext || {})[uid] || 0, n = (q.retake || {})[uid] || 0;
  closeModal(); openModal(`<h2>${ico('refresh', 'style="width:24px;vertical-align:middle"')} ${sub ? 'إعادة المحاولة' : 'تمديد الوقت'}: ${esc(u.name)}</h2>
  <p class="muted small" style="margin:6px 0 14px">${esc(q.title)}${n ? ` · سبق السماح لها ${n} مرة` : ''}</p>
  ${sub ? `<div class="card flat"><b>محاولتها الحالية:</b> ${ev.total}/${ev.max} (${ev.pct}%) · ${fmtDT(sub.submittedAt)}${sub.integrity?.leaves ? `<div class="small" style="color:var(--bad);margin-top:4px">خرجت من الاختبار ${sub.integrity.leaves} مرة${sub.integrity.auto ? '، وسُلّم تلقائيًا' : ''}</div>` : ''}${sub.integrity?.auto || ev.items.every(i => i.ans == null || i.ans === '' || (Array.isArray(i.ans) && !i.ans.length)) ? '<div class="small muted" style="margin-top:4px">يبدو أن المحاولة سُلّمت دون إجابات أو تلقائيًا.</div>' : ''}</div>
  <p class="small" style="margin:12px 0">عند السماح تُحذف محاولتها الحالية من النتائج وتُحفظ نسخة منها في السجل، ثم تظهر لها الاختبار من جديد وتبدأ من الصفر.</p>` : '<p class="small" style="margin-bottom:12px">لم تسلّم الطالبة هذا الاختبار. يمكنك فتحه لها وحدها لوقت إضافي.</p>'}
  ${q.dueAt ? `<label class="f">${ended ? 'الاختبار منتهٍ أو قارب على الانتهاء، افتحيه لها لمدة' : 'وقت إضافي لها بعد موعد الإغلاق (اختياري)'}<select class="in" id="rt-h">${(ended ? [] : [[0, 'بدون تمديد']]).concat([[1, 'ساعة'], [3, '3 ساعات'], [24, 'يوم كامل'], [72, '3 أيام'], [168, 'أسبوع']]).map(([v, l]) => `<option value="${v}" ${v === (ended ? 24 : 0) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${prevExt > now() ? `<p class="small muted">مفتوح لها حاليًا حتى ${fmtDT(prevExt)}</p>` : ''}` : ''}
  <label class="sw" style="margin-top:12px"><input type="checkbox" id="rt-m" checked> إرسال رسالة لها بأن المحاولة متاحة</label>
  <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn" data-a="retakeRun" data-q="${q.id}" data-u="${uid}">${ico('check')} ${sub ? 'السماح بإعادة المحاولة' : 'فتح الاختبار لها'}</button></div>`, true);
};
A.retakeRun = async el => {
  const q = quizById(el.dataset.q), uid = el.dataset.u, u = userById(uid) || { name: (S.subs.find(x => x.uid === uid) || {}).name || '' };
  const sub = S.subs.find(x => x.quizId === q.id && x.uid === uid), h = +($('#rt-h')?.value || 0), msg = $('#rt-m')?.checked;
  if (sub && !await ask('تأكيد إعادة المحاولة؟', `تُحذف درجة ${esc(u.name)} الحالية من النتائج (مع حفظ نسخة في السجل) ولا يمكن استرجاعها في التقارير.`, 'نعم، أعيدي المحاولة', true)) return;
  closeModal();
  await safe(async () => {
    if (sub) { const { id, ...d } = sub; await DB.set('retakes', sub.id + '_' + now(), { ...d, subId: id, review: S.reviews[sub.id] || null, archivedAt: now(), archivedBy: S.user.uid }).catch(e => console.warn('archive', e)); await DB.del('submissions', sub.id); await DB.del('reviews', sub.id).catch(() => { }); }
    const upd = { retake: { ...(q.retake || {}), [uid]: ((q.retake || {})[uid] || 0) + (sub ? 1 : 0) } };
    if (h) upd.ext = { ...(q.ext || {}), [uid]: Math.max(now(), q.dueAt || 0) + h * 36e5 };
    await DB.update('quizzes', q.id, upd);
    if (msg) await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to: uid, toName: u.name, kind: 'msg', subject: 'محاولة جديدة متاحة', body: `عزيزتي ${u.name}، أصبح اختبار «${q.title}» متاحًا لك من جديد${h ? ` حتى ${fmtDT(upd.ext[uid])}` : ''}. ادخلي على الصفحة الرئيسية وابدئي الاختبار، وبالتوفيق!`, createdAt: now(), readBy: [] });
    await reload(); render();
  }, sub ? 'تم السماح بإعادة المحاولة' : 'تم فتح الاختبار لها');
};
