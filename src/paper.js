/* ================= printable exam paper (PDF) ================= */
const AR_N = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const LET = 'أبجدهوزحطي';
function paperQuiz(id) {
  if (id) { const q = quizById(id); return { q, key: S.keys[q.id] }; }
  const E = S.ed, parts = E.qs.map(splitQ);
  return { q: { title: E.title || 'اختبار', desc: E.desc, classIds: E.classIds, duration: E.duration, questions: parts.map(p => p.pub), totalPoints: sum(parts.map(p => p.pub.points)), integrity: E.integrity }, key: { answers: Object.fromEntries(parts.map(p => [p.pub.id, p.key])) } };
}
function paperHTML(q, key, withKey) {
  const lines = n => `<div class="pl">${'<i></i>'.repeat(n)}</div>`;
  const ans = (x, txt) => withKey && txt ? `<div class="pk">الإجابة: ${esc(txt)}</div>` : '';
  let n = 0;
  const body = (q.questions || []).map(x => {
    const k = key?.answers?.[x.id];
    if (x.type === 'passage') return `<div class="pq ppass"><div class="pt">اقرأ النص الآتي ثم أجب عن الأسئلة التي تليه:</div><p>${esc(x.text)}</p></div>`;
    n++; let inner = '';
    const head = `<div class="ph"><span class="pn">${AR_N(n)}</span><div class="ptx">${x.type === 'fill' ? (x.parts || [x.text]).map((p, i, a) => esc(p) + (i < a.length - 1 ? '<span class="blank-l">' + (withKey ? esc((k?.blanks?.[i] || [])[0] || '') : '') + '</span>' : '')).join('') : esc(x.text)}${x.type === 'tf' ? ' <span class="tfp">(' + (withKey ? (k?.correct === 'true' ? ' ✓ ' : ' ✗ ') : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;') + ')</span>' : ''}</div><span class="pp">${AR_N(x.points)} ${x.points == 1 ? 'درجة' : 'درجات'}</span></div>`;
    const img = x.img ? `<img src="${esc(x.img)}" class="pimg" alt="">` : '';
    switch (x.type) {
      case 'mcq': case 'multi': { const ok = x.type === 'mcq' ? [k?.correct] : (k?.correct || []); inner = `${x.type === 'multi' ? '<div class="phint">اختر كل الإجابات الصحيحة</div>' : ''}<div class="pch ${x.choices.some(c => c.t.length > 28) ? 'one' : ''}">${x.choices.map((c, j) => `<div class="${withKey && ok.includes(c.id) ? 'on' : ''}"><b>${LET[j]}</b>${esc(c.t)}</div>`).join('')}</div>`; break; }
      case 'tf': break;
      case 'short': inner = withKey ? ans(x, (k?.accepted || []).join(' / ')) : lines(1); break;
      case 'numeric': inner = withKey ? ans(x, `${k?.value}${k?.tol ? ' ± ' + k.tol : ''} ${x.unit || ''}`) : lines(1); break;
      case 'essay': inner = withKey ? ans(x, k?.model || (k?.keywords || []).join('، ')) : lines(Math.max(3, Math.min(7, Math.round((x.points || 3) * 1.2)))); break;
      case 'photo': inner = withKey ? ans(x, k?.model) : lines(5); break;
      case 'fill': break;
      case 'match': inner = `<div class="pmt"><div>${x.left.map((l, j) => `<div><span class="mk">(${withKey ? LET[x.right.findIndex(r => r.id === k?.pairs?.[l.id])] || '' : '&nbsp;&nbsp;&nbsp;'})</span>${AR_N(j + 1)}- ${esc(l.t)}</div>`).join('')}</div><div>${x.right.map((r, j) => `<div><b>${LET[j]}</b>${esc(r.t)}</div>`).join('')}</div></div>`; break;
      case 'order': inner = `<div class="pord">${x.items.map(it => `<div><span class="box">${withKey ? AR_N((k?.order || []).indexOf(it.id) + 1) : ''}</span>${esc(it.t)}</div>`).join('')}</div>`; break;
    }
    return `<div class="pq">${head}${img}${inner}</div>`;
  }).join('');
  const cls = (q.classIds || []).map(clsName).join('، ');
  const g = q.integrity || {};
  return `<div class="paper" id="paper">
  <header class="phd"><div class="pc1"><b>${esc(S.settings.schoolName || 'المدرسة')}</b><span>المادة: لغتي</span><span>المعلمة: ${esc(S.settings.teacherName || S.me?.name || '')}</span></div>
  <div class="pc2"><svg viewBox="0 0 60 60" width="46" height="46" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="none" stroke="#c2417a" stroke-width="1.5"/><circle cx="30" cy="30" r="22" fill="none" stroke="#e8b4c9" stroke-width="1"/><path d="M30 13l4.2 8.6 9.5 1.4-6.9 6.7 1.6 9.4L30 34.6l-8.4 4.5 1.6-9.4-6.9-6.7 9.5-1.4z" fill="#c2417a"/></svg><b class="ptitle">${esc(q.title)}</b>${withKey ? '<span class="kbadge">نموذج الإجابة</span>' : ''}</div>
  <div class="pc3"><span>الفصل: ${esc(cls || '..........')}</span><span>الزمن: ${q.duration ? AR_N(q.duration) + ' دقيقة' : '..........'}</span><span>الدرجة الكلية: ${AR_N(q.totalPoints || 0)}</span></div></header>
  ${withKey ? '' : `<div class="pst"><span>اسم الطالبة: <i></i></span><span>الفصل: <i class="s"></i></span><span class="pscore">الدرجة<b></b><em>${AR_N(q.totalPoints || 0)}</em></span></div>`}
  ${q.desc ? `<div class="pins"><b>التعليمات:</b> ${esc(q.desc)}</div>` : ''}
  ${g.drawCount ? `<div class="pins">بنك أسئلة: يُسحب لكل طالبة ${AR_N(g.drawCount)} سؤالًا عشوائيًا من ${AR_N(n)} في المنصة.</div>` : ''}
  <div class="pqs">${body}</div>
  <footer class="pft"><span>انتهت الأسئلة، مع تمنياتي لكنّ بالتوفيق</span><span>توقيع المعلمة: <i></i></span></footer></div>`;
}
A.paperOpen = el => {
  const id = el.dataset.id || ''; S.paper = { id, key: false };
  paperModal();
};
function paperModal() {
  const { q, key } = paperQuiz(S.paper.id);
  if (!(q.questions || []).length) return toast('أضف أسئلة أولًا');
  openModal(`<div class="row sp noprint"><h2>${ico('print', 'style="width:24px;vertical-align:middle"')} ورقة الاختبار</h2><button class="btn ghost sm" data-a="close">إغلاق</button></div>
  <div class="row noprint" style="margin:12px 0"><div class="tabs"><button class="${!S.paper.key ? 'on' : ''}" data-a="paperKey" data-k="0">ورقة الطالبة</button><button class="${S.paper.key ? 'on' : ''}" data-a="paperKey" data-k="1">نموذج الإجابة</button></div><span class="grow"></span><button class="btn" data-a="paperPDF">${ico('dl')} تنزيل PDF</button><button class="btn ghost" data-a="paperPrint">${ico('print')} طباعة</button></div>
  <p class="small muted noprint" id="paper-st" style="margin-bottom:8px">معاينة الورقة كما ستظهر في الملف</p>
  <div class="paperwrap">${paperHTML(q, key, S.paper.key)}</div>`, true);
  const fit = () => { const w = $('.paperwrap'), p = $('#paper'); if (w && p) { const s = Math.min(1, (w.clientWidth - 4) / 760); p.style.transform = `scale(${s})`; w.style.height = (p.offsetHeight * s + 6) + 'px'; } };
  requestAnimationFrame(fit); setTimeout(fit, 300);
}
A.paperKey = el => { S.paper.key = el.dataset.k === '1'; paperModal(); };
A.paperPrint = () => { document.body.classList.add('print-paper'); try { window.print(); } catch { toast('الطباعة غير متاحة هنا'); } setTimeout(() => document.body.classList.remove('print-paper'), 800); };
A.paperPDF = async el => {
  const st = $('#paper-st'); el.disabled = true; st.textContent = 'جارٍ تجهيز الملف…';
  try {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
    const { q } = paperQuiz(S.paper.id); const src = $('#paper');
    const clone = src.cloneNode(true); clone.style.transform = 'none'; clone.style.position = 'fixed'; clone.style.left = '-10000px'; clone.style.top = '0'; document.body.appendChild(clone);
    const name = (q.title || 'اختبار').replace(/[\\/:*?"<>|]/g, '') + (S.paper.key ? ' - نموذج الإجابة' : '') + '.pdf';
    await html2pdf().set({ margin: [16, 13, 16, 13], filename: name, image: { type: 'jpeg', quality: .96 }, html2canvas: { scale: 2.2, useCORS: true, backgroundColor: '#ffffff' }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }, pagebreak: { mode: ['css', 'legacy'], avoid: ['.pq', '.phd', '.pst', '.pft'] } }).from(clone).toPdf().get('pdf').then(pdf => {
      const N = pdf.internal.getNumberOfPages(), W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight();
      for (let i = 1; i <= N; i++) {
        pdf.setPage(i); pdf.setDrawColor(194, 65, 122); pdf.setLineWidth(.6); pdf.roundedRect(7, 7, W - 14, H - 14, 4, 4);
        pdf.setDrawColor(236, 190, 210); pdf.setLineWidth(.25); pdf.roundedRect(9, 9, W - 18, H - 18, 3, 3);
        pdf.setFillColor(194, 65, 122); [[7, 7], [W - 7, 7], [7, H - 7], [W - 7, H - 7]].forEach(([x, y]) => pdf.circle(x, y, 1.1, 'F'));
        pdf.setFontSize(9); pdf.setTextColor(160, 90, 120); pdf.text(`${i} / ${N}`, W / 2, H - 10.5, { align: 'center' });
      }
    }).save();
    clone.remove(); st.textContent = 'تم تنزيل الملف';
  } catch (e) { console.error(e); st.textContent = 'تعذر إنشاء الملف، استخدم زر الطباعة ثم اختر «حفظ كـ PDF»'; }
  el.disabled = false;
};
