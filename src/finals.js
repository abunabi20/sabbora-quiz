/* ================= final exams (teacher only): ready models + AI generator + Word export ================= */
/* items: c = choices with the correct answer FIRST; the order is mixed deterministically when the model is built */
const FE_RAW = {
  g1t1: {
    title: 'اختبار نهاية الفصل الدراسي الأول', subject: 'لغتي الخالدة', grade: 1, gradeName: 'الأول المتوسط', term: 'الأول', year: '١٤٤٨هـ', time: 'ساعتان', diff: 'متوسط',
    passage: { title: 'الأخوّة الصادقة', text: 'الأخوّة رباطٌ متين جمع الله به القلوب، فالأخ سندٌ لأخيه في الشدة، وشريكه في الفرح، ومرآته التي يرى فيها عيوبه فيُصلحها. وقد آخى النبي صلى الله عليه وسلم بين المهاجرين والأنصار، فتقاسموا البيوت والأموال، وضربوا أروع الأمثلة في الإيثار. والأخوّة الصادقة لا تقوم على المصالح، بل على المحبة والتسامح والنصيحة الخالصة؛ فالأخ الصادق يفرح لنجاح أخيه كما يفرح لنجاحه، ويستر زلّته، ويدعو له بظهر الغيب. وما أجمل أن تسود الأخوّة في البيت والمدرسة والمجتمع، فتتلاشى الأحقاد، ويعمّ الأمن والسلام، ويصبح الناس كالبنيان المرصوص يشدّ بعضه بعضًا.' },
    open: [{ q: 'اذكري موقفًا من النص يدل على الأخوّة الصادقة.', a: 'مؤاخاة النبي صلى الله عليه وسلم بين المهاجرين والأنصار وتقاسمهم البيوت والأموال (أو: فرح الأخ لنجاح أخيه وستره زلّته).', marks: 2 }],
    sections: [
      { key: 'read', title: 'فهم المقروء', items: [
        { q: 'شبّه الكاتب الأخ لأخيه بـ', c: ['المرآة', 'الظل', 'الشمس', 'الكتاب'] },
        { q: 'آخى النبي صلى الله عليه وسلم بين', c: ['المهاجرين والأنصار', 'الأغنياء والفقراء', 'العرب والعجم', 'الآباء والأبناء'] },
        { q: 'معنى كلمة «الإيثار»', c: ['تقديم الغير على النفس', 'حب النفس وتفضيلها', 'الصبر على الأذى', 'جمع المال وادخاره'] },
        { q: 'تقوم الأخوّة الصادقة على', c: ['المحبة والتسامح والنصيحة', 'المصالح والمنافع', 'المال والجاه', 'الشهرة والمكانة'] },
        { q: 'ضد كلمة «متين»', c: ['ضعيف', 'قوي', 'ثابت', 'صلب'] },
        { q: 'من صفات الأخ الصادق', c: ['يستر زلّة أخيه', 'ينشر عيوب أخيه', 'يحسد أخاه على نجاحه', 'يتخلى عن أخيه في الشدة'] },
        { q: 'مفرد كلمة «الأحقاد»', c: ['الحِقد', 'الحاقد', 'المحقود', 'الحقيدة'] },
        { q: 'معنى «تتلاشى» في قوله: «فتتلاشى الأحقاد»', c: ['تزول وتختفي', 'تزداد وتكثر', 'تظهر وتنتشر', 'تتجمع وتتراكم'] },
        { q: 'المقصود بقوله: «يصبح الناس كالبنيان المرصوص»', c: ['تماسكهم وتعاونهم', 'كثرة بيوتهم', 'ارتفاع مبانيهم', 'تفرقهم واختلافهم'] },
        { q: 'الفكرة العامة للنص', c: ['فضل الأخوّة الصادقة وأثرها في المجتمع', 'تاريخ الهجرة النبوية', 'طريقة بناء البيوت', 'التجارة بين الناس'] }
      ] },
      { key: 'sinf', title: 'الصنف اللغوي', items: [
        { q: 'الاسم المؤنث تأنيثًا معنويًا فيما يأتي', c: ['زينب', 'فاطمة', 'شجرة', 'حمزة'] },
        { q: 'نوع التأنيث في الاسم «حمزة»', c: ['مؤنث لفظي', 'مؤنث معنوي', 'مؤنث لفظي ومعنوي', 'مذكر لفظًا ومعنى'] },
        { q: 'هذا الطالبُ مجتهد. نوع المعرفة في كلمة «هذا»', c: ['اسم إشارة', 'ضمير', 'علم', 'معرّف بأل'] },
        { q: 'الاسم النكرة فيما يأتي', c: ['قلمٌ', 'محمد', 'هو', 'المدرسة'] },
        { q: 'نجحت ......... في الاختبار. (المثنى المناسب)', c: ['المعلمتان', 'المعلمتين', 'المعلمات', 'المعلمان'] },
        { q: 'كافأت المديرةُ الطالبتين. علامة نصب «الطالبتين»', c: ['الياء', 'الألف', 'الفتحة', 'الكسرة'] },
        { q: 'مفرد كلمة «المتسابقَين» في جملة: «فاز المتسابقان»', c: ['المتسابق', 'المتسابقون', 'السباق', 'المسابقة'] }
      ] },
      { key: 'naho', title: 'الوظيفة النحوية', items: [
        { q: 'العلمُ نورٌ. المبتدأ في الجملة', c: ['العلم', 'نور', 'الجملة كلها', 'لا يوجد مبتدأ'] },
        { q: 'الطالبةُ تقرأُ القصة. نوع الخبر', c: ['جملة فعلية', 'مفرد', 'جملة اسمية', 'شبه جملة'] },
        { q: 'الكتابُ على المكتب. نوع الخبر', c: ['شبه جملة', 'مفرد', 'جملة فعلية', 'جملة اسمية'] },
        { q: 'الحديقةُ ......... (الخبر المناسب)', c: ['جميلةٌ', 'جميلةً', 'جميلةٍ', 'جميلتين'] },
        { q: 'كان الجوُّ جميلًا. إعراب كلمة «جميلًا»', c: ['خبر كان منصوب', 'اسم كان مرفوع', 'مفعول به منصوب', 'نعت منصوب'] },
        { q: 'أصبح الطقسُ ......... (الكلمة المناسبة)', c: ['باردًا', 'باردٌ', 'باردٍ', 'بارِدان'] },
        { q: 'تدخل «كان» وأخواتها على المبتدأ والخبر', c: ['فترفع المبتدأ وتنصب الخبر', 'فتنصب المبتدأ وترفع الخبر', 'فترفعهما معًا', 'فتنصبهما معًا'] },
        { q: 'ليس الكسلُ مفيدًا. الفعل الناسخ «ليس» يفيد', c: ['النفي', 'التحوّل', 'الاستمرار', 'التوقيت في الصباح'] },
        { q: 'صار الطفلُ شابًّا. اسم «صار»', c: ['الطفل', 'شابًّا', 'ضمير مستتر', 'لا اسم لها'] }
      ] },
      { key: 'uslub', title: 'الأسلوب اللغوي', items: [
        { q: 'فعل الأمر من الفعل «كتب»', c: ['اكتبْ', 'يكتبُ', 'كاتب', 'مكتوب'] },
        { q: 'اكتبوا الدرس. فعل الأمر «اكتبوا» مبني على', c: ['حذف النون', 'السكون', 'الفتح', 'حذف حرف العلة'] },
        { q: 'أداة الاستفهام التي يُسأل بها عن المكان', c: ['أين', 'متى', 'كيف', 'كم'] },
        { q: 'الجملة الاستفهامية فيما يأتي', c: ['هل أنجزتِ واجبكِ؟', 'ما أجملَ السماء!', 'اجتهدي في دروسك.', 'لا تهملي واجبك.'] }
      ] },
      { key: 'imla', title: 'الرسم الإملائي', items: [
        { q: 'الكلمة المبدوءة بهمزة قطع', c: ['أحمد', 'ابن', 'استمع', 'اسم'] },
        { q: 'الكلمة المبدوءة بهمزة وصل', c: ['استغفار', 'إكرام', 'أخذ', 'أُمّ'] },
        { q: '......... الله مع الصابرين. (الرسم الصحيح)', c: ['إنّ', 'انّ', 'أنْ', 'آن'] },
        { q: 'مصدر الفعل «انطلق»', c: ['انطلاق', 'إنطلاق', 'أنطلاق', 'آنطلاق'] },
        { q: 'الرسم الصحيح للفعل الماضي من «يدعو»', c: ['دعا', 'دعى', 'دعء', 'دعآ'] }
      ] }
    ],
    hand: 'الأخوّة رباطٌ متين، والأخ سندٌ لأخيه في الشدة.',
    marks: { read: 12, sinf: 7, naho: 9, uslub: 4, imla: 5, hand: 3 }
  }
};
const FE_SEC = { read: 'فهم المقروء', sinf: 'الصنف اللغوي', naho: 'الوظيفة النحوية', uslub: 'الأسلوب اللغوي', imla: 'الرسم الإملائي', hand: 'الرسم الكتابي' };
const FE_ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
const FE_LET = ['أ', 'ب', 'ج', 'د'];
const AR_D = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function feHash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
/* normalise a raw model (built-in or AI) into {sections:[{items:[{q,ch,a}]}]} with the correct answer placed by a stable hash */
function feNorm(r, id) {
  let n = 0;
  const sections = (r.sections || []).map(s => ({ ...s, title: s.title || FE_SEC[s.key] || '', items: (s.items || []).filter(it => it && it.q && (it.c || it.ch)).map(it => {
    n++; if (it.ch) return { q: it.q, ch: it.ch.slice(0, 4), a: +it.a || 0 };
    const c = it.c.slice(0, 4).map(String); const k = (feHash(it.q + n) + n) % c.length; const rest = c.slice(1); return { q: it.q, ch: [...rest.slice(0, k), c[0], ...rest.slice(k)], a: k };
  }) })).filter(s => s.items.length);
  const all = sections.flatMap(s => s.items);
  return { ...r, id, sections, n: all.length, key: all.map(x => x.a) };
}
const FE_BUILT = Object.fromEntries(Object.entries(FE_RAW).map(([id, r]) => [id, { ...feNorm(r, id), builtIn: true }]));

/* ---------- Word builder: pure, takes the docx library namespace D (browser global or node require) ---------- */
function feDocx(D, ex, opt = {}) {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, VerticalAlign, PageBreak } = D;
  const key = !!opt.key, F = 'Arial', W = 10466; /* A4 width minus 0.5in margins on each side, in DXA */
  const run = (t, o = {}) => new TextRun({ text: t, font: { ascii: F, cs: F, hAnsi: F }, rightToLeft: true, size: o.size || 26, sizeComplexScript: o.size || 26, bold: !!o.b, boldComplexScript: !!o.b, color: o.color, highlight: o.hl });
  const para = (parts, o = {}) => new Paragraph({ bidirectional: true, alignment: o.align || AlignmentType.RIGHT, spacing: { before: o.before ?? 0, after: o.after ?? 80, line: o.line || 300 }, keepNext: !!o.keepNext, keepLines: true, shading: o.shade ? { type: ShadingType.CLEAR, color: 'auto', fill: o.shade } : undefined, border: o.border, children: (Array.isArray(parts) ? parts : [parts]).map(p => typeof p === 'string' ? run(p, o) : p) });
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, noB = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
  const line = { style: BorderStyle.SINGLE, size: 6, color: '7A7A7A' }, allB = { top: line, bottom: line, left: line, right: line, insideHorizontal: line, insideVertical: line };
  const cell = (children, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: o.va || VerticalAlign.CENTER, shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined, margins: { top: 60, bottom: 60, left: 100, right: 100 }, columnSpan: o.span, children: Array.isArray(children) ? children : [children] });
  const table = (rows, widths, borders = allB) => new Table({ visuallyRightToLeft: true, width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, borders, rows });
  const out = [];
  /* header */
  const hs = { size: 22, b: true, after: 20, line: 260 };
  out.push(table([new TableRow({ children: [
    cell([para('المملكة العربية السعودية', hs), para('وزارة التعليم', hs), para('إدارة التعليم بـ ................', hs), para('مدرسة: ................', hs)], 3700),
    cell([para('بسم الله الرحمن الرحيم', { ...hs, align: AlignmentType.CENTER }), para(`${ex.title} (الدور الأول)`, { ...hs, size: 24, align: AlignmentType.CENTER }), para(`للعام الدراسي ${ex.year || '١٤٤٨هـ'}`, { ...hs, align: AlignmentType.CENTER }), ...(key ? [para('نموذج الإجابة', { ...hs, size: 24, color: 'B02A5B', align: AlignmentType.CENTER })] : [])], 3366),
    cell([para(`المادة: ${ex.subject || 'لغتي الخالدة'}`, hs), para(`الصف: ${ex.gradeName}`, hs), para(`الزمن: ${ex.time || 'ساعتان'}`, hs), para(`الفصل الدراسي: ${ex.term || 'الأول'}`, hs)], 3400)
  ] })], [3700, 3366, 3400], noB));
  out.push(para('', { after: 60, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: 'B02A5B', space: 1 } } }));
  out.push(para([run('اسم الطالبة: ', { b: true }), run('.........................................................................     '), run('الفصل: ', { b: true }), run('(        )')], { before: 120, after: 120 }));
  /* marks table */
  const mk = ex.marks || {}; const secKeys = [...ex.sections.map(s => s.key), 'hand'].filter((k, i, a) => a.indexOf(k) === i && (k !== 'hand' || ex.hand));
  const total = secKeys.reduce((a, k) => a + (+mk[k] || 0), 0);
  const cw = [800, 2300, 900, 1300, 1800, 1122, 1122, 1122]; const hd = ['السؤال', 'المهارة', 'الدرجة', 'الدرجة بالأرقام', 'الدرجة بالحروف', 'المصححة', 'المراجعة', 'المدققة'];
  const sc = (t, w, o = {}) => cell(para(t, { size: 20, b: o.b, align: AlignmentType.CENTER, after: 0 }), w, o);
  out.push(table([new TableRow({ tableHeader: true, children: hd.map((h, i) => sc(h, cw[i], { b: true, fill: 'F6E3EC' })) }),
    ...secKeys.map((k, i) => new TableRow({ children: [sc(AR_D(i + 1), cw[0]), sc(FE_SEC[k] || k, cw[1]), sc(mk[k] ? AR_D(mk[k]) : '', cw[2]), ...cw.slice(3).map(w => sc('', w))] })),
    new TableRow({ children: [sc('المجموع', cw[0] + cw[1], { b: true, fill: 'F6E3EC', span: 2 }), sc(total ? AR_D(total) : '', cw[2], { b: true }), ...cw.slice(3).map(w => sc('', w))] })
  ], cw));
  out.push(para('تعليمات: اقرئي الأسئلة بعناية، واختاري إجابة واحدة صحيحة لكل فقرة، وأجيبي بخط واضح.', { size: 22, before: 160, after: 120, color: '555555' }));
  /* sections */
  let n = 0;
  const head = (i, s, extra) => para([run(`السؤال ${FE_ORD[i]}: ${s}`, { b: true, size: 26 }), ...(extra ? [run(`   (${extra})`, { size: 22, color: '666666' })] : [])], { shade: 'F6E3EC', before: 240, after: 120, keepNext: true });
  const mcq = it => {
    n++; const short = it.ch.every(c => c.length <= 16); const cols = short ? 4 : 2; const w = Math.floor(W / cols);
    const opt_ = j => cell(para([run(`${FE_LET[j]}) `, { b: true, color: 'B02A5B' }), run(it.ch[j], { b: key && j === it.a, hl: key && j === it.a ? 'yellow' : undefined })], { after: 0 }), w);
    const rows = short ? [new TableRow({ cantSplit: true, children: [0, 1, 2, 3].map(opt_) })] : [new TableRow({ cantSplit: true, children: [opt_(0), opt_(1)] }), new TableRow({ cantSplit: true, children: [opt_(2), opt_(3)] })];
    return [para([run(`${AR_D(n)}- `, { b: true }), run(it.q, { b: true })], { before: 100, after: 40, keepNext: true }), table(rows, Array(cols).fill(w), noB)];
  };
  ex.sections.forEach((s, si) => {
    out.push(head(si, s.title, mk[s.key] ? `${AR_D(mk[s.key])} درجات` : ''));
    if (s.key === 'read' && ex.passage) {
      out.push(para('اقرئي النص الآتي، ثم أجيبي عن الأسئلة التي تليه:', { b: true, after: 80, keepNext: true }));
      out.push(table([new TableRow({ children: [cell([para(ex.passage.title, { b: true, align: AlignmentType.CENTER, after: 60 }), para(ex.passage.text, { size: 26, line: 360, align: AlignmentType.JUSTIFIED, after: 0 })], W, { fill: 'FBF5F8' })] })], [W]));
      (ex.open || []).forEach((o, oi) => {
        out.push(para(`أ- ${o.q}`, { b: true, before: 160, after: 60, keepNext: true }));
        out.push(key ? para(`الإجابة: ${o.a || ''}`, { color: '1E7B4E', after: 120 }) : para('........................................................................................................................................', { after: 60 }));
        if (!key) out.push(para('........................................................................................................................................', { after: 120 }));
      });
      out.push(para('ب- اختاري الإجابة الصحيحة فيما يأتي:', { b: true, before: 80, after: 40, keepNext: true }));
    } else out.push(para('اختاري الإجابة الصحيحة فيما يأتي:', { b: true, after: 40, keepNext: true }));
    s.items.forEach(it => out.push(...mcq(it)));
  });
  if (ex.hand) {
    out.push(head(ex.sections.length, 'الرسم الكتابي', mk.hand ? `${AR_D(mk.hand)} درجات` : ''));
    out.push(para('اكتبي العبارة الآتية بخط الرقعة:', { b: true, after: 80, keepNext: true }));
    out.push(para(ex.hand, { size: 32, b: true, align: AlignmentType.CENTER, after: 160, keepNext: true }));
    out.push(para('........................................................................................................................................', { after: 200 }));
  }
  out.push(para('انتهت الأسئلة، مع أطيب الأمنيات لكُنّ بالتوفيق والنجاح', { b: true, align: AlignmentType.CENTER, before: 280, after: 80 }));
  out.push(para(`معلمة المادة: ${opt.teacher || '........................'}`, { align: AlignmentType.LEFT, after: 0 }));
  if (key) {
    out.push(new Paragraph({ children: [new PageBreak()] }));
    out.push(para('جدول الإجابات', { b: true, size: 28, align: AlignmentType.CENTER, after: 160 }));
    const all = ex.sections.flatMap(s => s.items); const per = 7; const rows = [];
    for (let r = 0; r < Math.ceil(all.length / per); r++) {
      const sl = all.slice(r * per, r * per + per);
      rows.push(new TableRow({ children: Array.from({ length: per }, (_, j) => sl[j] ? sc(`${AR_D(r * per + j + 1)}: ${FE_LET[sl[j].a]}`, Math.floor(W / per), { b: true }) : sc('', Math.floor(W / per))) }));
    }
    out.push(table(rows, Array(per).fill(Math.floor(W / per))));
  }
  return new Document({
    creator: 'منصة لغتي', title: ex.title, styles: { default: { document: { run: { font: F, size: 26, rightToLeft: true } } } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 720, bottom: 720, left: 720, right: 720 } }, bidi: true }, children: out }]
  });
}
/* ---------- UI (inside the الاختبارات view, teacher only) ---------- */
async function feLoad() {
  if (S.feLoading) return; S.feLoading = true;
  try { S.feList = await DB.query('finalExams', []); } catch (e) { S.feList = []; S.feErr = e.message; }
  S.feLoaded = true; S.feLoading = false; if (S.view === 'quizzes') render();
}
const feAll = () => [...Object.values(FE_BUILT), ...(S.feList || []).map(x => ({ ...feNorm(x, x.id), mine: true }))];
const feById = id => feAll().find(x => x.id === id);
function feView() {
  if (!S.feLoaded) { feLoad(); return '<p class="muted">جارٍ التحميل…</p>'; }
  const card = e => `<div class="card col" style="gap:10px"><div class="row sp"><b style="font-size:16px">${esc(e.subject || 'لغتي الخالدة')} · ${esc(e.gradeName)}</b>${e.builtIn ? '<span class="chip br">نموذج جاهز</span>' : '<span class="chip">مولَّد</span>'}</div>
  <p class="small muted">${esc(e.title)} · الفصل ${esc(e.term || '')} · ${AR_D(e.n)} فقرة اختيار${e.open?.length ? ' + سؤال مقالي' : ''}${e.hand ? ' + خط الرقعة' : ''} · صعوبة ${esc(e.diff || 'متوسطة')}</p>
  <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn sm" data-a="feWord" data-id="${e.id}">${ico('dl')} Word للطالبات</button><button class="btn ghost sm" data-a="feWord" data-id="${e.id}" data-k="1">Word بالإجابات</button><button class="btn ghost sm" data-a="feView" data-id="${e.id}">${ico('eye')} معاينة</button><button class="btn ghost sm" data-a="feToOmr" data-id="${e.id}">ورقة تظليل للتصحيح بالتصوير</button>${e.mine ? `<button class="btn ghost sm" data-a="feDel" data-id="${e.id}">${ico('trash')}</button>` : ''}</div></div>`;
  return `<div class="card" style="margin-bottom:16px"><div class="row sp" style="flex-wrap:wrap;gap:10px"><div><b>الاختبارات النهائية</b><p class="small muted" style="margin-top:4px">نماذج بنفس ترتيب ورقة الاختبار النهائي: فهم المقروء، ثم الصنف اللغوي، والوظيفة النحوية، والأسلوب اللغوي، والرسم الإملائي، والرسم الكتابي. تُحمَّل ملف Word تعدّلين عليه وتطبعينه.</p></div><button class="btn" data-a="feGenOpen">${ico('wand')} إنشاء نموذج جديد بالذكاء الاصطناعي</button></div></div>
  ${S.feErr ? `<p class="small" style="color:var(--bad)">${esc(S.feErr)}</p>` : ''}<div class="grid g2">${feAll().map(card).join('')}</div>`;
}
A.feWord = async el => {
  const ex = feById(el.dataset.id), key = !!el.dataset.k; const t = el.textContent; el.disabled = true; el.textContent = 'جارٍ التجهيز…';
  try {
    if (!window.docx) await loadScript('https://cdn.jsdelivr.net/npm/docx@9.8.1/dist/index.iife.js');
    const blob = await window.docx.Packer.toBlob(feDocx(window.docx, ex, { key, teacher: S.me?.name || '' }));
    const name = `${ex.title} - ${ex.subject || 'لغتي'} - ${ex.gradeName}${key ? ' - نموذج الإجابة' : ''}.docx`;
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    toast('تم تجهيز ملف Word');
  } catch (e) { toast('تعذر إنشاء الملف: ' + e.message); }
  el.disabled = false; el.textContent = t;
};
A.feView = el => {
  const ex = feById(el.dataset.id); let n = 0;
  openModal(`<div class="row sp"><h2>${esc(ex.gradeName)} · ${esc(ex.title)}</h2><button class="btn ghost sm" data-a="close">إغلاق</button></div>
  ${ex.passage ? `<div class="card flat" style="margin-top:12px"><b>${esc(ex.passage.title)}</b><p style="line-height:2;margin-top:6px">${esc(ex.passage.text)}</p></div>` : ''}
  ${(ex.open || []).map(o => `<p style="margin-top:10px"><b>سؤال مقالي:</b> ${esc(o.q)}<br><span class="small" style="color:#2f8f6c">${esc(o.a || '')}</span></p>`).join('')}
  ${ex.sections.map(s => `<h3 style="margin:16px 0 8px">${esc(s.title)}</h3>${s.items.map(it => { n++; return `<div style="margin:8px 0"><b>${AR_D(n)}- ${esc(it.q)}</b><div class="small" style="margin-top:4px">${it.ch.map((c, j) => `<span style="margin-left:14px;${j === it.a ? 'color:#2f8f6c;font-weight:700' : ''}">${FE_LET[j]}) ${esc(c)}</span>`).join('')}</div></div>`; }).join('')}`).join('')}
  ${ex.hand ? `<h3 style="margin:16px 0 8px">الرسم الكتابي</h3><p>${esc(ex.hand)}</p>` : ''}`);
};
A.feToOmr = el => {
  const ex = feById(el.dataset.id); const kid = 'fe' + ex.id; const doc = { title: `${ex.title} - ${ex.gradeName}`, key: ex.key, by: S.user.uid, createdAt: now() };
  if ((S.pgKeys || []).some(k => k.id === kid)) return go('omr', { k: kid, t: 'print' });
  safe(async () => { await DB.set('paperKeys', kid, doc); S.pgKeys = [...(S.pgKeys || []), { id: kid, ...doc }]; S.pgLoaded = true; go('omr', { k: kid, t: 'print' }); }, 'أُضيف مفتاح الإجابة للتصحيح الورقي');
};
A.feDel = async el => { if (!await ask('حذف هذا النموذج؟', '', 'حذف', true)) return; safe(async () => { await DB.del('finalExams', el.dataset.id); S.feList = S.feList.filter(x => x.id !== el.dataset.id); render(); }, 'تم الحذف'); };
A.feGenOpen = () => openModal(`<h2>${ico('wand', 'style="width:24px;vertical-align:middle"')} نموذج اختبار نهائي جديد</h2><p class="small muted" style="margin:6px 0 14px">يُنشئ الذكاء الاصطناعي نموذجًا كاملًا بنفس ترتيب ورقة الاختبار النهائي، ثم تحمّلينه Word وتعدّلين عليه.</p>
  <div class="grid g2"><label class="f">الصف<select class="in" id="fe-g"><option value="1">الأول المتوسط</option><option value="2">الثاني المتوسط</option><option value="3">الثالث المتوسط</option></select></label>
  <label class="f">الفصل الدراسي<select class="in" id="fe-t"><option>الأول</option><option>الثاني</option><option>الثالث</option></select></label>
  <label class="f">مستوى الصعوبة<select class="in" id="fe-d"><option>سهل</option><option selected>متوسط</option><option>صعب</option></select></label>
  <label class="f">عدد فقرات الاختيار<input class="in" id="fe-n" type="number" min="15" max="50" value="35"></label></div>
  <label class="f" style="margin-top:10px">دروس الفصل المقررة (اختياري، يحسّن الدقة)<textarea class="in" id="fe-top" rows="3" placeholder="مثال: المذكر والمؤنث، النكرة والمعرفة، المبتدأ والخبر، الأفعال الناسخة، الأمر، الاستفهام، همزة الوصل والقطع"></textarea></label>
  <p class="small" id="fe-st" style="margin-top:10px;color:var(--brand);font-weight:600"></p>
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" data-a="close">إلغاء</button><button class="btn" data-a="feGen">${ico('wand')} إنشاء</button></div>`);
A.feGen = async el => {
  const g = +$('#fe-g').value, term = $('#fe-t').value, diff = $('#fe-d').value, cnt = Math.max(15, Math.min(50, +$('#fe-n').value || 35)), top = $('#fe-top').value.trim();
  const gn = ['', 'الأول المتوسط', 'الثاني المتوسط', 'الثالث المتوسط'][g]; const st = t => { const x = $('#fe-st'); if (x) x.textContent = t; };
  el.disabled = true; st('جارٍ إنشاء النموذج، قد يستغرق دقيقة…');
  try {
    S.ai ||= await aiCfg(); if (!S.ai?.key) throw new Error('أضيفي مفتاح Gemini في الإعدادات أولًا');
    const nr = Math.round(cnt * .29), rest = cnt - nr; const ns = Math.round(rest * .28), nn = Math.round(rest * .36), nu = Math.round(rest * .16), ni = rest - ns - nn - nu;
    const out = await gemini(`أنت معلمة لغة عربية خبيرة في منهج «لغتي الخالدة» في المملكة العربية السعودية. أنشئي نموذج اختبار نهائي أصيل غير منقول لمادة لغتي الخالدة، الصف ${gn}، الفصل الدراسي ${term}، مستوى الصعوبة ${diff}، للطالبات (خاطبي الطالبة بصيغة المؤنث).
${top ? 'الدروس المقررة: ' + top : 'التزمي بموضوعات الصنف اللغوي والوظيفة النحوية والأسلوب اللغوي والرسم الإملائي المقررة لهذا الصف وهذا الفصل في منهج لغتي الخالدة.'}
الترتيب المطلوب بالضبط:
1) فهم المقروء: نص أصيل من ١٠٠ إلى ١٥٠ كلمة مناسب للعمر، وسؤال مقالي قصير واحد عنه مع إجابته النموذجية، ثم ${nr} فقرة اختيار من متعدد (فهم، معاني مفردات، أضداد، مفرد وجمع، فكرة عامة، استنتاج).
2) الصنف اللغوي: ${ns} فقرة. 3) الوظيفة النحوية: ${nn} فقرة. 4) الأسلوب اللغوي: ${nu} فقرة. 5) الرسم الإملائي: ${ni} فقرة.
6) الرسم الكتابي: عبارة قصيرة تُكتب بخط الرقعة.
كل فقرة لها أربعة خيارات، الصحيحة دائمًا هي الأولى في المصفوفة، والخيارات الخاطئة معقولة. تأكدي من صحة كل إجابة لغويًا ونحويًا.
أعيدي JSON فقط بهذا الشكل:
{"passage":{"title":"...","text":"..."},"open":[{"q":"...","a":"..."}],"sections":[{"key":"read","items":[{"q":"...","c":["الصحيحة","خطأ","خطأ","خطأ"]}]},{"key":"sinf","items":[...]},{"key":"naho","items":[...]},{"key":"uslub","items":[...]},{"key":"imla","items":[...]}],"hand":"..."}`);
    const secs = (out.sections || []).map(s => ({ key: s.key, items: (s.items || []).map(it => ({ q: strs(it.q).join(' '), c: strs(it.c || it.choices).slice(0, 4) })).filter(it => it.q && it.c.length === 4) })).filter(s => FE_SEC[s.key] && s.items.length);
    if (!secs.length || !out.passage?.text) throw new Error('لم يكتمل النموذج، أعيدي المحاولة');
    const m = { read: secs.find(s => s.key === 'read')?.items.length + 2 || 0 }; secs.forEach(s => { if (s.key !== 'read') m[s.key] = s.items.length; }); m.hand = 3;
    const doc = { title: `اختبار نهاية الفصل الدراسي ${term}`, subject: 'لغتي الخالدة', grade: g, gradeName: gn, term, year: '١٤٤٨هـ', time: 'ساعتان', diff, passage: { title: strs(out.passage.title).join(' ') || 'النص', text: strs(out.passage.text).join(' ') }, open: (out.open || []).slice(0, 1).map(o => ({ q: strs(o.q).join(' '), a: strs(o.a).join(' '), marks: 2 })), sections: secs, hand: strs(out.hand).join(' '), marks: m, by: S.user.uid, createdAt: now() };
    const id = 'fe' + rid(10); await DB.set('finalExams', id, doc); S.feList = [...(S.feList || []), { id, ...doc }];
    closeModal(); render(); toast('تم إنشاء النموذج، راجعيه بالمعاينة قبل الطباعة');
  } catch (e) { st(e.message); el.disabled = false; }
};
