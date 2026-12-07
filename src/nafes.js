/* ================= مسار نافس للقراءة: تشخيص، تدخل متدرج، قياس أثر، وصفحة عامة للإدارة ================= */
const NF_LEVELS = [[80, 'مرتفع', 'var(--ok)', 'تحليل وتفسير ونقد واستدلال في مهام أكثر تحديًا'], [60, 'متوسط', 'var(--accent)', 'تطبيق ملائم وتحليل أجزاء من العلاقات أو النصوص'], [40, 'منخفض', 'var(--warn)', 'فهم واسترجاع مباشر مع قدرة جزئية على التطبيق'], [0, 'منخفض جدًا', 'var(--bad)', 'مهام محدودة تعتمد معلومات ومهارات أولية ظاهرة']];
const NF_GROUPS = { rebuild: ['إعادة بناء', 'var(--bad)', 'أخطاء مفاهيمية متكررة أو فقد متطلب سابق', 'مرتان أسبوعيًا × ٢٠ دقيقة بنمذجة محسوسة', 'فهم مستقل في مهمتين'], deepen: ['تعميق موجه', 'var(--warn)', 'فهم جزئي أو تطبيق غير مستقر', 'مرتان أسبوعيًا × ١٥ إلى ٢٠ دقيقة مع مسائل متنوعة', 'حل مع تعليل ونقل تعلم'], enrich: ['إثراء وتوسيع', 'var(--ok)', 'أداء مستقل مع تعليل صحيح', 'مهمة ممتدة أو استقصاء أو تدريس أقران غير بديل عن دور المعلم', 'استدلال عميق وتعميم'] };
const nfLevel = p => NF_LEVELS.find(l => p >= l[0]);
const nfGroup = p => p >= 80 ? 'enrich' : p >= 50 ? 'deepen' : 'rebuild';
const nfStage = k => NF_STAGES.find(s => s.k === k);
const nfGrade = classId => { const c = S.classes?.find(x => x.id === classId)?.name || ''; const o = S.nf?.cfg?.grade?.[classId]; if (o) return +o; return /ثالث|الثالث|3/.test(c) ? 3 : /ثاني|الثاني|2/.test(c) ? 2 : /أول|الأول|1/.test(c) ? 1 : 3; };
const nfRid = (stage, uid) => stage + '_' + uid;
const nfMine = st => (S.nf?.res || []).find(r => r.id === nfRid(st, S.user.uid));
const nfScore = r => { if (!r) return null; const m = r.mcqPct ?? 0; if (!r.rubric) return m; const rb = Object.values(r.rubric).reduce((a, b) => a + b, 0); return Math.round(((m / 100) * 7 + (rb / 8) * 3) * 10); };
const nfOrder = (it, uid, i) => shuffle(it.c.map((t, j) => ({ t, j })), hashStr(uid + ':' + i + it.t));
const nfSkills = g => NF_SKILLS[g] || NF_SKILLS[3];
const nfMainGrade = () => { const c = {}; myClasses().forEach(x => { const g = nfGrade(x.id); c[g] = (c[g] || 0) + 1; }); return +(Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || 3); };

async function nfLoad(force) {
  if (S.nf && !force) return;
  const cfg = await DB.get('nafes', 'config').catch(() => null);
  const res = isStaff() ? await DB.query('nafesRes').catch(() => []) : (await Promise.all(NF_STAGES.map(s => DB.get('nafesRes', nfRid(s.k, S.user.uid)).catch(() => null)))).filter(Boolean).map((r, i) => r.id ? r : r);
  S.nf = { cfg: cfg || { mastery: 80, open: { pre: true, t1: true, t2: true, t3: true, post: false }, school: {}, evidence: [], decisions: '' }, res: res.map(r => ({ ...r, id: r.id || nfRid(r.stage, r.uid) })) };
}
const nfGo = async (v, p = {}) => { await nfLoad(); go(v, p); };

/* ---------- shared visual blocks (public + in-app) ---------- */
function nfTimeline() {
  const w = [['الأسبوع ١٤', 'الاختبار القبلي (التشخيصي)', 'اختبار ممثل للمهارات، وتحليل نتائج الطلبة حسب المهارة ونوع الخطأ، ثم تحديد أولويات التدخل ومجموعاته.', 'خط أساس وخريطة فجوات'], ['الأسابيع ١٤ إلى ١٦', 'تدخلات علاجية وإثرائية', 'معالجة أولى: نمذجة وتفسير وتطبيق. معالجة ثانية: تعديل التدخل ومهمة حياتية. تعميق وإثراء، وتكويني مستقل ومهمة أداء كل أسبوع.', 'سجل تحسن وقرارات دعم موثقة'], ['الأسبوع ١٧', 'اختبار تكويني أول (إدارة الإشراف التربوي)', 'اختبار مكافئ للاختبار القبلي في المجال والعمق وعدد الفقرات والمدة، مع تحليل الفجوات المتبقية وقياس أثر التدخل.', 'نتائج القياس والتحقق من الاستبقاء']];
  return `<div class="nf-tl">${w.map(([a, b, c, d], i) => `<div class="nf-tl-i"><span class="nf-dot">${i + 1}</span><div class="card"><span class="chip br">${a}</span><h3 style="margin:8px 0 6px">${b}</h3><p class="small muted">${c}</p><div class="nf-out">المخرج: <b>${d}</b></div></div></div>`).join('')}</div>`;
}
function nfMatrix(g) {
  return `<div class="nf-mx">${nfSkills(g).map((s, i) => `<div class="nf-mx-r" style="--c:${['#c2417a', '#8a5cc9', '#1f8aa0'][i]}"><div class="nf-code" dir="ltr">${s.code}</div><div><b>${s.name}</b><p class="small muted">${s.ind}</p></div></div>`).join('')}</div>`;
}
function nfTasksTable(g) {
  const st = NF_SETS[g] || NF_SETS[3];
  return `<table class="nf-t"><thead><tr><th>الدورة</th><th>مهمة التعلم ذي المعنى</th><th>دليل التقويم التكويني</th></tr></thead><tbody>${['t1', 't2', 't3'].map((k, i) => `<tr><td><b>${['١', '٢', '٣'][i]}</b><div class="small muted">${st[k].dur?.split(':')[1] || ''}</div></td><td><b>${esc(st[k].kind)}</b>: ${esc(st[k].task)}<div class="small muted">النص: «${esc(st[k].title)}»</div></td><td>${esc(st[k].written.t.split('،')[0])}</td></tr>`).join('')}</tbody></table>`;
}
function nfLevelsBlock() {
  return `<div class="grid g2">${NF_LEVELS.slice().reverse().map(([m, n, c, d]) => `<div class="nf-lv" style="--c:${c}"><b>${n}</b><span class="small">${d}</span></div>`).join('')}</div><p class="small muted" style="margin-top:8px">ترتقي أوصاف الأداء من المهارات المحدودة إلى المواقف الأكثر تحديًا، ولا تُستنتج المستويات الرسمية من نسبة اختبار مدرسي قصيرة؛ التصنيف هنا تشخيصي داخل المدرسة لتوجيه الدعم.</p>`;
}
function nfGroupsBlock(counts) {
  return `<div class="grid g3">${Object.entries(NF_GROUPS).map(([k, [n, c, a, b, d]]) => `<div class="card nf-gr" style="--c:${c}"><div class="row sp"><b style="color:${c};font-size:17px">${n}</b>${counts ? `<span class="chip" style="background:${c};color:#fff">${counts[k] || 0} طالبة</span>` : ''}</div><p class="small"><b>معطيات الانضمام:</b> ${a}</p><p class="small"><b>الدعم وزمنه:</b> ${b}</p><p class="small"><b>دليل الانتقال:</b> ${d}</p></div>`).join('')}</div>`;
}
function nfSession() {
  const r = [['٤ دقائق', 'إظهار تصور الطالب السابق بسؤال يكشف سبب التعثر', 'كتابة أو شرح الخطأ السابق'], ['٦ دقائق', 'نمذجة تفكير وتجسيد المفهوم مع حوار سبب/نتيجة', 'تمثيل صحيح من الطالب'], ['٧ دقائق', 'تطبيق تعاوني بمشكلتين مختلفتين وتغذية راجعة فردية', 'تصحيح تفسير غير دقيق'], ['٥ دقائق', 'مهمة أصيلة مستقلة على سياق لم يُعرض سابقًا', 'إنتاج قابل للتقدير'], ['٣ دقائق', 'تأمل فردي وتحديد القرار العلاجي القادم', 'سجل قرار ومعيار إعادة القياس']];
  return `<table class="nf-t"><thead><tr><th>المدة</th><th>الممارسة</th><th>دليل التقدم</th></tr></thead><tbody>${r.map(x => `<tr><td><b>${x[0]}</b></td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table><p class="small muted" style="margin-top:8px">تُكرر الدورة حسب طبيعة المهارة، وليس عبر ورقة عمل مكررة.</p>`;
}
function nfRubricTable() {
  return `<table class="nf-t"><thead><tr><th>المحك</th><th>٠ | غير متحقق</th><th>١ | جزئي</th><th>٢ | متحقق</th></tr></thead><tbody>${NF_RUBRIC.map(r => `<tr><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody></table>`;
}
const NF_CYCLE = [['كشف السبب', 'مهمة قصيرة وتحليل خطأ فردي ومناقشة فكرة الطالب', 'يشرح أين وقع الخلط وكيف يفهم المعطى'], ['إعادة بناء المعنى', 'محسوس أو رسم أو نموذج أو نص مع نمذجة تفكير', 'يقدم مثالًا وتمثيلًا صحيحًا بلغته'], ['ممارسة موجهة', 'أسئلة لماذا وكيف ومقارنة استراتيجيات وتغذية راجعة', 'يصوّب السبب ولا يكرر الإجابة فقط'], ['استقلال ونقل', 'مهمة أصيلة جديدة دون تلميح أو مثال مطابق', 'يحل أو يستدل ويقدم تفسيرًا موثوقًا'], ['تحقق وثبات', 'قياس في الأسبوع التالي ومهمة لاحقة مختلفة', 'يحافظ على التقدم أو يُعاد توجيه الدعم']];
const NF_RISKS = [['تحول المعالجة إلى تدريب على شكل الاختبار', 'كثرة أوراق الحل وقلة تفسير الطلبة', 'مهمة حياة وتفكير وتقييم جودة الدليل'], ['اختلاف صعوبة القبلي والبعدي', 'تحسن غير متسق مع التكويني', 'تحكيم التوازي وإعادة تحليل النتائج'], ['ضعف استجابة فئة معينة', 'غياب أو تعثر مستمر', 'دعم بديل وجدولة تعويض وتواصل مع الأسرة'], ['تضخم متطلبات الشواهد', 'تعدد ملفات الصور وعدم توثيق النتيجة', 'رابط موحد وشاهد واحد مؤثر لكل مهارة'], ['تعثر بعد نهاية الدعم', 'تراجع عند إعادة المهمة بعد فترة', 'تدريب متباعد وخطة متابعة ممتدة']];

/* ---------- impact computation ---------- */
function nfStats(res, filter = () => true) {
  const R = res.filter(filter), by = st => R.filter(r => r.stage === st);
  const pre = by('pre'), post = by('post'), m = S.nf?.cfg?.mastery || 80;
  const sc = r => nfScore(r);
  const avgP = a => a.length ? r1(avg(a.map(sc))) : null;
  const mast = a => a.length ? Math.round(a.filter(r => sc(r) >= m).length / a.length * 100) : null;
  const both = pre.map(p => [p, post.find(q => q.uid === p.uid)]).filter(x => x[1]);
  const improved = both.filter(([a, b]) => sc(b) > sc(a)).length;
  const postGraded = post.filter(r => r.rubric);
  const transfer = postGraded.length ? Math.round(postGraded.filter(r => r.rubric.transfer === 2).length / postGraded.length * 100) : null;
  const skill = (a, k) => { let c = 0, t = 0; a.forEach(r => { const v = r.mcq?.[k]; if (v) { c += v[0]; t += v[1]; } }); return t ? Math.round(c / t * 100) : null; };
  const latest = {}; R.forEach(r => { const o = ['pre', 't1', 't2', 't3', 'post'].indexOf(r.stage); if (!latest[r.uid] || o > latest[r.uid].o) latest[r.uid] = { o, r }; });
  const groups = { rebuild: 0, deepen: 0, enrich: 0 }; Object.values(latest).forEach(({ r }) => groups[nfGroup(sc(r))]++);
  const levels = {}; pre.forEach(r => { const l = nfLevel(sc(r))[1]; levels[l] = (levels[l] || 0) + 1; });
  const levelsPost = {}; post.forEach(r => { const l = nfLevel(sc(r))[1]; levelsPost[l] = (levelsPost[l] || 0) + 1; });
  return { nPre: pre.length, nPost: post.length, avgPre: avgP(pre), avgPost: avgP(post), mPre: mast(pre), mPost: mast(post), both: both.length, improved, response: both.length ? Math.round(improved / both.length * 100) : null, transfer, groups, levels, levelsPost,
    skills: ['s1', 's2', 's3'].map(k => ({ k, pre: skill(pre, k), post: skill(post, k) })), tasks: ['t1', 't2', 't3'].map(k => by(k).length), students: Object.keys(latest).length, pendingWritten: R.filter(r => r.written && !r.rubric).length };
}
const nfDelta = (a, b) => a == null || b == null ? '-' : (b - a >= 0 ? '+' : '') + r1(b - a);
function nfImpactCards(s) {
  return `<div class="grid g4 nf-kpi">
  ${[['متوسط الدرجات وتغيره', s.avgPre == null ? '-' : `${s.avgPre}% ← ${s.avgPost ?? '…'}%`, `التغير: ${nfDelta(s.avgPre, s.avgPost)} نقطة`, '#8a5cc9'],
    ['نسبة الإتقان وتغيرها', s.mPre == null ? '-' : `${s.mPre}% ← ${s.mPost ?? '…'}%`, `محك الإتقان ${S.nf?.cfg?.mastery || 80}% · التغير ${nfDelta(s.mPre, s.mPost)}`, '#1f8aa0'],
    ['الاستجابة للتدخل', s.response == null ? '-' : s.response + '%', `${s.improved} من ${s.both} تحسّنّ بين القياسين`, '#2e9e6b'],
    ['نقل التعلم', s.transfer == null ? '-' : s.transfer + '%', 'أتقنّ مهمة جديدة باستقلالية (محك النقل = ٢)', '#c2417a']].map(([t, v, d, c]) => `<div class="nf-k" style="--c:${c}"><span class="small">${t}</span><b>${v}</b><span class="small muted">${d}</span></div>`).join('')}</div>`;
}
function nfSkillBars(s, g) {
  const sk = nfSkills(g);
  return s.skills.map((x, i) => `<div class="nf-sb"><div class="row sp small"><b>${sk[i].name} <bdi class="muted" dir="ltr">${sk[i].code}</bdi></b><span>${x.pre ?? '-'}% ← <b>${x.post ?? '…'}%</b></span></div><div class="nf-bb"><i class="a" style="width:${x.pre || 0}%"></i><i class="b" style="width:${x.post || 0}%"></i></div></div>`).join('') + `<div class="row small muted" style="gap:14px;margin-top:6px"><span><i class="nf-lg a"></i> القبلي</span><span><i class="nf-lg b"></i> البعدي</span></div>`;
}

/* ================= الصفحة العامة (بدون تسجيل دخول) ================= */
const isPub = () => /^#nafes/.test(location.hash);
async function loadPublic() { S.pubData = (await DB.get('nafes', 'public').catch(() => null)) || {}; S.pubLoaded = 1; render(); }
window.addEventListener('hashchange', () => { if (isPub()) { S.pubTab = location.hash.split('/')[1] || 'home'; if (DB && !S.pubLoaded) loadPublic(); } render(); scrollTo(0, 0); });
A.pubTab = el => { location.hash = '#nafes/' + el.dataset.t; };
A.pubLeave = () => { history.replaceState(null, '', location.pathname); render(); };
function viewPublic() {
  const P = S.pubData || {}, t = S.pubTab || location.hash.split('/')[1] || 'home', grades = Object.keys(P.grades || {}).sort();
  const tabs = [['home', 'نظرة عامة'], ['path', 'المسار الزمني'], ['matrix', 'المصفوفة والمهام'], ['support', 'مستويات الأداء والدعم'], ['quality', 'الجلسة وسلم التقدير'], ['impact', 'مؤشرات الأثر'], ['risk', 'الأولويات والمخاطر'], ['evidence', 'الشواهد']];
  const g = S.pubG || +(grades.slice().sort((a, b) => (P.grades[b].nPre || 0) - (P.grades[a].nPre || 0))[0] || 3);
  const body = {
    home: `<div class="nf-hero2"><div><span class="chip" style="background:rgba(255,255,255,.18);color:#fff;border:0">خطة دعم إتقان مهارات نافس · القراءة</span><h1>مسار نافس للقراءة</h1><p>تشخيص مبني على البيانات، وتدخل متدرج متمايز، وقياس أثر موثق، وفق المسار الزمني الموحد للإدارة العامة للتعليم بالمنطقة الشرقية.</p><div class="row" style="margin-top:14px"><button class="btn gold" data-a="pubTab" data-t="impact">${ico('chart')} مؤشرات الأثر</button><button class="btn" style="background:rgba(255,255,255,.16)" data-a="pubTab" data-t="path">المسار الزمني</button></div></div><div class="nf-hero-k">${P.publishedAt ? `<b>${P.totals?.students || 0}</b><span>طالبة في المسار</span><b>${P.totals?.response ?? '-'}%</b><span>استجابة للتدخل</span>` : '<span>تُنشر المؤشرات بعد أول قياس</span>'}</div></div>
      <div class="grid g3" style="margin-top:18px">${[['١', 'من فهم النص إلى نقد حججه واستنتاج معانيه', 'المجال التخصصي: القراءة'], ['٣', 'دورات أسبوعية: بناء الفهم ثم نقل التعلم ثم استدامة الأداء', 'التدخل المتدرج'], ['٤', 'مؤشرات أثر بمعادلات معتمدة: المتوسط، الإتقان، الاستجابة، نقل التعلم', 'قياس الأثر']].map(([n, d, h]) => `<div class="card nf-feat"><span class="nf-big">${n}</span><b>${h}</b><p class="small muted">${d}</p></div>`).join('')}</div>
      <div class="card" style="margin-top:18px"><h2>مواءمة الأداء | القراءة</h2><div class="nf-steps">${[['منخفض جدًا ← منخفض', 'معلومة صريحة ومعنى مفردة ثم فكرة النص'], ['متوسط', 'ربط فكرة بدليل وتفسير علاقة'], ['مرتفع', 'نقد نص وحجة واستنتاج ضمني'], ['مبدأ قياس التقدم', 'المهام على سلم متدرج، ويُقاس التقدم بوصف الأداء']].map(([a, b], i) => `<div><span class="nf-n">${i + 1}</span><b>${a}</b><p class="small muted">${b}</p></div>`).join('')}</div></div>`,
    path: `<h2 style="margin-bottom:14px">المسار الزمني الموحد للاختبارات والتدخلات العلاجية</h2><p class="muted" style="margin-bottom:16px">الفصل الدراسي الأول | التشخيص والتدخل وقياس الأثر (الأسبوع ١٤ إلى ١٧)</p>${nfTimeline()}
      <div class="card" style="margin-top:18px"><h3>الرفع النهائي | الأسبوع ١٦</h3><p class="small muted">نموذج إلكتروني موحد لكل صف ومادة ومدرسة، تمهيدًا للوحة مقارنة مركزة.</p><div class="grid g3" style="margin-top:10px">${[['البيانات التعريفية', 'المدرسة، الرقم الوزاري، القطاع، الصف، المادة'], ['حجم العينة', 'عدد المستهدفين والمختبرين قبليًا وبعديًا'], ['نتائج القياس', 'متوسط درجات الاختبارين ونسبة الإتقان فيهما'], ['المهارات المنفذة', 'رموزها وتقييم كل تكويني أسبوعي'], ['شواهد انتقال التعلم', 'مهمة أداء جديدة وملخص الشواهد وروابطها'], ['الفجوات والقرارات', 'الفجوات المتبقية والتحديات والقرارات اللاحقة']].map(([a, b]) => `<div class="nf-box"><b>${a}</b><span class="small muted">${b}</span></div>`).join('')}</div></div>`,
    matrix: `<div class="row sp" style="margin-bottom:12px"><h2>المصفوفة التخصصية والتدخل المتدرج</h2><div class="ltabs" style="margin:0">${[1, 2, 3].map(x => `<button class="${g === x ? 'on' : ''}" data-a="pubG" data-g="${x}">${['', 'الأول', 'الثاني', 'الثالث'][x]} المتوسط</button>`).join('')}</div></div>
      <div class="card"><h3>المصفوفة التخصصية | القراءة</h3>${nfMatrix(g)}<p class="small" style="margin-top:10px"><b>الأولوية:</b> ${g === 3 ? 'فهم الدلالات ثم تحليل الروابط الحجاجية.' : g === 2 ? 'فهم العلاقات المنطقية ثم فحص استدلال الكاتب.' : 'استخراج المعنى من السياق ثم بناء الاستنتاج المدعوم بالدليل.'}</p></div>
      <div class="card" style="margin-top:14px"><h3>التدخل المتدرج | ثلاث دورات أسبوعية: بناء الفهم ثم نقل التعلم ثم استدامة الأداء</h3>${nfTasksTable(g)}<p class="small" style="margin-top:10px;color:var(--ok)"><b>قياس الأثر:</b> ${g === 3 ? 'جودة النقد وتحديد موضع الدليل بدل حفظ الإجابة.' : g === 2 ? 'نسبة التقييمات النقدية التي تستند إلى دليل صالح.' : 'نسبة الاستنتاجات الصحيحة ذات الأدلة النصية الصريحة.'}</p></div>`,
    support: `<div class="card"><h2>مستويات الأداء الوطنية | مرجع لتصميم المهام</h2>${nfLevelsBlock()}</div><div class="card" style="margin-top:14px"><h2>مجموعات الدعم المرنة | عمق المهارة</h2>${nfGroupsBlock(P.totals?.groups)}<p class="small muted" style="margin-top:8px">الأزمنة تكييف إجرائي مقترح؛ يمكن إدراجها في وقت التعلم والدعم المتاح دون تعطيل المقرر.</p></div>`,
    quality: `<div class="card"><h2>نموذج جلسة تدخل علاجية وإثرائية | ٢٥ دقيقة</h2>${nfSession()}</div><div class="card" style="margin-top:14px"><h2>جودة الحكم على الإتقان | سلم تقدير</h2><p class="small muted">يُستخدم السلم ذاته عبر القياسات المتكافئة للمهارة نفسها.</p>${nfRubricTable()}</div><div class="card" style="margin-top:14px"><h2>المعالجة النوعية | دورة تعلم ذي معنى تُظهر الأثر</h2><p class="small muted">كل خطوة لها شاهد تعلم وليست مجرد توثيق تنفيذ.</p><table class="nf-t"><thead><tr><th>المحطة</th><th>دور المعلم</th><th>الأداء الملحوظ لدى الطالب</th></tr></thead><tbody>${NF_CYCLE.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>`,
    impact: P.publishedAt ? `<div class="row sp" style="margin-bottom:12px"><div><h2>مؤشرات الأثر ومتطلبات الرفع</h2><p class="small muted">آخر تحديث: ${fmtDT(P.publishedAt)} · بيانات مجمعة دون أسماء</p></div><div class="ltabs" style="margin:0">${grades.map(x => `<button class="${g === +x ? 'on' : ''}" data-a="pubG" data-g="${x}">${['', 'الأول', 'الثاني', 'الثالث'][x]} المتوسط</button>`).join('')}</div></div>
      ${P.grades?.[g] ? nfPubGrade(P.grades[g], g) : '<div class="card flat center muted">لا توجد بيانات لهذا الصف بعد</div>'}
      <div class="card" style="margin-top:14px"><h3>معادلات مؤشرات الأثر</h3><div class="grid g2 small">${[['متوسط الدرجات وتغيره', 'مجموع الدرجات على مجموع الدرجات الممكنة × ١٠٠. التغير: متوسط البعدي ناقص متوسط القبلي.'], ['نسبة الإتقان وتغيرها', 'عدد المتقنين على عدد المقيمين × ١٠٠، ويُحدد المحك قبل التطبيق.'], ['الاستجابة للتدخل', 'عدد من تحسنوا بين قياسين على إجمالي المشمولين × ١٠٠، بشرط قياسين بأداتين متكافئتين.'], ['نقل التعلم', 'عدد من أتقنوا مهمة جديدة باستقلالية على عدد المقيمين × ١٠٠، بشرط مهمة تختلف عن أمثلة التدريب.']].map(([a, b]) => `<div class="nf-box"><b>${a}</b><span class="muted">${b}</span></div>`).join('')}</div></div>` : '<div class="card center" style="padding:40px"><h2>لم تُنشر المؤشرات بعد</h2><p class="muted">تظهر هنا بعد تطبيق الاختبار القبلي ونشر المعلمة للنتائج المجمعة.</p></div>',
    risk: `<div class="card"><h2>منهجية تحديد الأولويات</h2><p class="small muted">يتم اختيار المهارات وفق تشخيص الاستجابات واتساقها مع محتوى الوثيقة والمقرر.</p><div class="grid g2" style="margin-top:10px">${[['الفجوة التعليمية', 'حساب عدد المتعثرين ونسبة الإتقان القبلي لكل مؤشر، مع اعتبار حجم العينة.'], ['نمط الخطأ', 'تحديد هل العائق قراءة السؤال أم مفهوم ناقص أم إجراء غير صحيح أم ضعف تبرير.'], ['التتابع المفاهيمي', 'تقديم المتطلبات السابقة التي يعتمد عليها مؤشر أكثر تعقيدًا.'], ['الأهمية والجدوى', 'ترجيح المؤشر واسع الأثر والقابل للتحسن خلال ثلاثة أسابيع.'], ['عدالة الفرص', 'إدراج المحتاجين دون تمييز وضبط الغياب وبدائل الحضور.'], ['اعتماد الخطة', 'يقر فريق التحصيل قائمة أولويات قابلة للمراجعة أسبوعيًا.']].map(([a, b], i) => `<div class="nf-box" style="border-inline-start:4px solid ${i % 2 ? 'var(--accent)' : 'var(--ok)'}"><b>${i + 1} | ${a}</b><span class="muted small">${b}</span></div>`).join('')}</div>${P.priorities?.length ? `<div class="alert br" style="margin-top:12px">${ico('spark', 'style="width:20px"')}<span><b>أولويات المعالجة الحالية:</b> ${P.priorities.map(esc).join('، ')}</span></div>` : ''}</div>
      <div class="card" style="margin-top:14px"><h2>إدارة المخاطر وضمان الاستدامة</h2><p class="small muted">تراعي الخطة تفاوت المدارس وعبء المعلم وحماية معلومات الطلاب.</p><div class="grid g3" style="margin-top:10px">${NF_RISKS.map(([a, b, c]) => `<div class="nf-risk"><b>${a}</b><span class="small"><i>الإشارة المبكرة:</i> ${b}</span><span class="small"><i>الاستجابة:</i> ${c}</span></div>`).join('')}</div></div>
      <div class="card" style="margin-top:14px"><h2>التوصيات التنفيذية</h2><div class="grid g2">${['مواءمة المهارات مع النواتج: اعتماد وثيقة نواتج التعلم ومؤشرات الأداء مرجعًا', 'التدرج المعرفي والتراكمي: مراعاة تسلسل المهارات وامتدادها بين الصفوف', 'التشخيص المبني على البيانات: تحليل نتائج الاختبارات القبلية وتحديد الفجوات وأسبابها', 'تحديد أولويات المعالجة وفق نتائج التشخيص والاحتياج الفعلي', 'تجويد الممارسات التدريسية بالتعلم ذي المعنى والاستقصاء وحل المشكلات', 'مسارات دعم متمايزة علاجية وتعزيزية وإثرائية', 'تقويم تكويني أصيل بأدوات متنوعة ومهام جديدة للتحقق من انتقال الأثر', 'متابعة إشرافية نوعية لجودة التدخلات وتحليل نتائجها', 'قياس الأثر والتوثيق: الإتقان والتحسن وانتقال التعلم والتقارير الدورية', 'استدامة إتقان المهارات واستمرار الدعم في الفصل الثاني'].map((x, i) => `<div class="nf-rec"><span>${i + 1}</span><span class="small">${x}</span></div>`).join('')}</div></div>`,
    evidence: `<div class="card"><h2>شواهد التنفيذ</h2><p class="small muted">المعلم: تصميم مهمة أصيلة، وتحليل الأخطاء، وتنفيذ دعم متمايز وتكويني. <b>الشاهد: سجل مهارة ومهمة.</b></p>${(P.evidence || []).length ? `<div class="col" style="gap:10px;margin-top:12px">${P.evidence.map(e => `<div class="nf-ev"><span class="chip br">${esc(e.date || '')}</span><div class="grow"><b>${esc(e.title)}</b>${e.note ? `<p class="small muted">${esc(e.note)}</p>` : ''}</div>${e.link ? `<a class="btn sm ghost" href="${esc(e.link)}" target="_blank" rel="noopener">فتح الشاهد</a>` : ''}</div>`).join('')}</div>` : '<p class="muted" style="margin-top:10px">تُضاف الشواهد من لوحة المعلمة.</p>'}</div>
      ${P.decisions ? `<div class="card" style="margin-top:14px"><h3>الفجوات المتبقية والقرارات اللاحقة</h3><p style="white-space:pre-wrap">${esc(P.decisions)}</p></div>` : ''}
      <div class="card flat" style="margin-top:14px"><b>مواد الوزارة المرجعية</b><div class="row" style="margin-top:8px"><a class="btn sm ghost" href="https://drive.google.com/drive/folders/1LXmzgipJ9AUL-lB2OrlH1-vIPju_WPmA" target="_blank" rel="noopener">الخطط الإجرائية لنواتج التعلم</a><a class="btn sm ghost" href="https://drive.google.com/drive/folders/1lLdq1Mdfwts4RYTf7XVYAQqw3nqjQn8p" target="_blank" rel="noopener">كراسات التدريب</a></div></div>`
  }[t] || '';
  return `<div class="nf-pub"><header class="nf-top"><div class="row" style="gap:10px">${ico('spark', 'style="width:30px;height:30px;color:var(--brand)"')}<div><b class="disp" style="font-size:20px">منصة لغتي</b><div class="small muted">للمعلمة نورة الهاجري${P.school?.name ? ' · ' + esc(P.school.name) : ''}</div></div></div><div class="row"><button class="btn sm ghost" data-a="print">${ico('print')} طباعة</button><button class="btn sm" data-a="pubLeave">${S.user ? 'العودة للمنصة' : 'دخول الطالبات للتدريب'}</button></div></header>
  <nav class="nf-tabs noprint">${tabs.map(([k, n]) => `<button class="${t === k ? 'on' : ''}" data-a="pubTab" data-t="${k}">${n}</button>`).join('')}</nav>
  <main class="nf-main">${!S.pubLoaded && LIVE ? '<p class="muted center">جارٍ التحميل…</p>' : body}</main>
  <footer class="nf-foot small muted">مسار نافس للقراءة · منصة لغتي · بيانات مجمعة تحفظ خصوصية الطالبات</footer></div>`;
}
A.pubG = el => { S.pubG = +el.dataset.g; render(); };
function nfPubGrade(d, g) {
  return `${nfImpactCards(d)}<div class="grid g2" style="margin-top:14px"><div class="card"><h3>إتقان المهارات: قبلي وبعدي</h3>${nfSkillBars(d, g)}</div><div class="card"><h3>حجم العينة والمشاركة</h3><table class="nf-t"><tbody><tr><td>المستهدفات</td><td><b>${d.target ?? '-'}</b></td></tr><tr><td>المختبرات قبليًا</td><td><b>${d.nPre}</b></td></tr><tr><td>المشاركات في المهام (١/٢/٣)</td><td><b>${d.tasks.join(' / ')}</b></td></tr><tr><td>المختبرات بعديًا</td><td><b>${d.nPost}</b></td></tr></tbody></table><h3 style="margin-top:14px">توزيع مستويات الأداء القبلي</h3>${hbars(NF_LEVELS.map(l => ({ l: l[1], v: d.nPre ? Math.round((d.levels[l[1]] || 0) / d.nPre * 100) : 0, c: l[2] })))}</div></div><div class="card" style="margin-top:14px"><h3>مجموعات الدعم الحالية</h3>${nfGroupsBlock(d.groups)}</div>`;
}

/* ================= الطالبة ================= */
VIEWS.nafes = () => { if (!S.nf) { nfLoad().then(render); return '<p class="muted">جارٍ التحميل…</p>'; } return isStaff() ? nfTeacher() : nfStudent(); };
function nfStudent() {
  const g = nfGrade(S.me.classId), sets = NF_SETS[g], cfg = S.nf.cfg, pre = nfMine('pre'), post = nfMine('post');
  const unlocked = k => cfg.open?.[k] !== false && (k === 'pre' || pre) && (k !== 'post' || cfg.open?.post);
  const card = (st, i) => { const r = nfMine(st.k), sc = nfScore(r), ok = unlocked(st.k); return `<div class="nf-step ${r ? 'done' : ''} ${ok ? '' : 'lock'}"><span class="nf-n">${r ? ico('check', 'style="width:18px"') : i + 1}</span><div class="grow"><span class="small muted">${st.week}</span><b>${st.name}</b><span class="small muted">${esc(sets[st.k].title)}</span></div>${r ? `<div class="center"><b style="font-size:22px;color:${nfLevel(sc)[2]}">${sc}%</b>${r.written && !r.rubric ? '<div class="small muted">بانتظار تقييم الكتابة</div>' : ''}<div class="row" style="gap:6px;justify-content:center;margin-top:4px"><button class="btn sm ghost" data-a="nfView" data-s="${st.k}">النتيجة</button>${st.kind === 'task' ? `<button class="btn sm soft" data-a="nfStart" data-s="${st.k}">إعادة</button>` : ''}</div></div>` : ok ? `<button class="btn" data-a="nfStart" data-s="${st.k}">ابدئي</button>` : `<span class="chip">${ico('lock', 'style="width:14px"')} ${st.k === 'post' ? 'تفتحه المعلمة' : 'بعد القبلي'}</span>`}</div>`; };
  const last = post || nfMine('t3') || nfMine('t2') || nfMine('t1') || pre, lsc = nfScore(last);
  return `<div class="nf-hero3"><div><span class="small">مسار نافس للقراءة · ${['', 'الأول', 'الثاني', 'الثالث'][g]} المتوسط</span><h1>رحلتك نحو الإتقان</h1><p>اختبار قبلي يحدد نقطة البداية، ثم ثلاث مهام تبني الفهم وتنقل التعلم، ثم اختبار بعدي يقيس تقدمك.</p></div>${last ? `<div class="nf-me"><div class="ring" style="width:110px">${ringSVG(lsc)}<div class="v"><b style="color:${nfLevel(lsc)[2]}">${lsc}%</b></div></div><span class="chip" style="background:${nfLevel(lsc)[2]};color:#fff">${nfLevel(lsc)[1]}</span><span class="small">${NF_GROUPS[nfGroup(lsc)][0]}</span></div>` : ''}</div>
  <div class="col" style="gap:10px;margin-top:18px">${NF_STAGES.map(card).join('')}</div>
  ${pre ? `<div class="card" style="margin-top:18px"><h3>سجل مهاراتي</h3>${nfSkillBars({ skills: ['s1', 's2', 's3'].map(k => ({ k, pre: pre.mcq?.[k] ? Math.round(pre.mcq[k][0] / pre.mcq[k][1] * 100) : null, post: post?.mcq?.[k] ? Math.round(post.mcq[k][0] / post.mcq[k][1] * 100) : null })) }, g)}<p class="small muted" style="margin-top:10px">${nfAdvice(pre, post)}</p></div>` : ''}
  <div class="card flat" style="margin-top:14px"><b>كيف أتدرب بذكاء؟</b><ul class="small" style="margin:6px 18px 0;line-height:2"><li>اقرئي النص كاملًا قبل الأسئلة، ثم عودي إلى الفقرة التي يشير إليها السؤال.</li><li>ضعي إصبعك على الدليل في النص قبل اختيار الإجابة.</li><li>في الكتابة: احكمي، ثم استشهدي بدليل، ثم فسّري.</li></ul></div>`;
}
function nfAdvice(pre, post) {
  const r = post || pre, sk = ['s1', 's2', 's3'].map(k => [k, r.mcq?.[k] ? r.mcq[k][0] / r.mcq[k][1] : 1]).sort((a, b) => a[1] - b[1])[0];
  const tip = { s1: 'ركّزي على معاني الكلمات من السياق: جربي وضع كل خيار مكان الكلمة.', s2: 'ركّزي على الفكرة الرئيسة والعلاقات: ابحثي عن روابط مثل لذلك، لأن، غير أن.', s3: 'ركّزي على تقويم الحجج: فرّقي بين الرأي والدليل، واسألي هل الدليل كافٍ؟' };
  return sk[1] < 1 ? 'مهارتك الأحوج للتدريب: ' + tip[sk[0]] : 'أداء متميز في المهارات الثلاث، استمري في التحدي.';
}
A.nfStart = el => {
  const st = el.dataset.s, g = nfGrade(S.me.classId), set = NF_SETS[g][st], prev = nfMine(st);
  if (prev && nfStage(st).kind === 'test') return toast('الاختبار يُؤدى مرة واحدة');
  const go2 = () => { S.nft = { st, g, ans: {}, written: '', start: now() }; S.view = 'nftake'; render(); scrollTo(0, 0); };
  if (nfStage(st).kind === 'test') ask(`بدء ${nfStage(st).name}؟`, `${set.items.length} أسئلة اختيار وسؤال كتابي. يُؤدى مرة واحدة، فاقرئي النص بتمعن.`, 'ابدئي').then(ok => ok && go2()); else go2();
};
VIEWS.nftake = () => {
  const T = S.nft; if (!T) return nfStudent(); const set = NF_SETS[T.g][T.st], stg = nfStage(T.st);
  const paras = set.text.split(/\n\s*\n/);
  return `<div class="top noprint"><div class="t"><span class="small muted">${stg.name} · ${esc(set.kind)}</span><h1 style="font-size:24px">${esc(set.title)}</h1></div><button class="btn ghost" data-a="nfQuit">${ico('back')} خروج</button></div>
  <div class="nf-take"><article class="card nf-pass"><span class="chip br">اقرئي النص</span>${paras.map((p, i) => `<p><span class="pn">${i + 1}</span>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</article>
  <div class="col" style="gap:12px">${set.items.map((it, i) => `<div class="card"><div class="row sp small"><span class="chip">${nfSkills(T.g).find(s => s.k === it.s).name}</span><span class="muted">${i + 1} / ${set.items.length}</span></div><h3 style="margin:8px 0">${esc(it.t)}</h3><div class="opts">${nfOrder(it, S.user.uid, i).map(o => `<button class="opt ${T.ans[i] === o.j ? 'sel' : ''}" data-a="nfPick" data-i="${i}" data-j="${o.j}"><span class="k"></span><span>${esc(o.t)}</span></button>`).join('')}</div></div>`).join('')}
  <div class="card" style="border:2px solid var(--brand)"><span class="chip br">سؤال كتابي · مهمة أداء</span><h3 style="margin:8px 0">${esc(set.written.t)}</h3><textarea class="in" id="nf-w" style="min-height:140px" placeholder="احكمي، ثم استشهدي بدليل من النص، ثم فسّري…">${esc(T.written)}</textarea><p class="small muted">تقيّمه المعلمة بسلم: الفهم، التطبيق، التبرير، نقل التعلم.</p></div>
  <div class="row" style="justify-content:flex-end"><span class="small muted grow">أجبتِ عن ${Object.keys(T.ans).length} من ${set.items.length}</span><button class="btn" data-a="nfSubmit">${ico('send')} تسليم</button></div></div></div>`;
};
document.addEventListener('input', e => { if (e.target.id === 'nf-w' && S.nft) S.nft.written = e.target.value; });
A.nfPick = el => { S.nft.ans[+el.dataset.i] = +el.dataset.j; const y = scrollY; render(); scrollTo(0, y); };
A.nfQuit = async () => { if (await ask('الخروج دون تسليم؟', 'لن تُحفظ إجاباتك.', 'خروج', true)) { S.nft = null; go('nafes'); } };
A.nfSubmit = async () => {
  const T = S.nft, set = NF_SETS[T.g][T.st], miss = set.items.length - Object.keys(T.ans).length;
  if (miss && !await ask('تسليم مع أسئلة دون إجابة؟', `بقي ${miss} سؤال دون إجابة.`, 'تسليم')) return;
  if (T.written.trim().length < 15 && !await ask('السؤال الكتابي قصير جدًا', 'الإجابة الكتابية جزء من تقييمك. تسليم على أي حال؟', 'تسليم')) return;
  const mcq = { s1: [0, 0], s2: [0, 0], s3: [0, 0] }; set.items.forEach((it, i) => { mcq[it.s][1]++; if (T.ans[i] === it.a) mcq[it.s][0]++; });
  const c = Object.values(mcq).reduce((a, v) => a + v[0], 0), mcqPct = Math.round(c / set.items.length * 100), id = nfRid(T.st, S.user.uid), prev = nfMine(T.st);
  const d = { uid: S.user.uid, name: S.me.name, classId: S.me.classId, grade: T.g, stage: T.st, ans: T.ans, mcq, mcqPct, written: T.written.trim(), rubric: null, attempts: (prev?.attempts || 0) + 1, firstPct: prev?.firstPct ?? mcqPct, timeSpent: Math.round((now() - T.start) / 1000), submittedAt: now() };
  if (prev && prev.mcqPct > mcqPct && nfStage(T.st).kind === 'task') { Object.assign(d, { ans: prev.ans, mcq: prev.mcq, mcqPct: prev.mcqPct }); }
  if (prev?.rubric) Object.assign(d, { written: prev.written, rubric: prev.rubric, feedback: prev.feedback || '', gradedAt: prev.gradedAt || 0, gradedBy: prev.gradedBy || '' });
  await safe(async () => { await DB.set('nafesRes', id, d); S.nf.res = [...S.nf.res.filter(r => r.id !== id), { id, ...d }]; S.nft = null; S.p = { s: T.st, fresh: 1, last: { ans: T.ans, pct: mcqPct } }; S.view = 'nfres'; render(); scrollTo(0, 0); if (mcqPct === 100) setTimeout(() => fireworks('إتقان كامل!', `أجبتِ عن كل أسئلة «${set.title}» إجابة صحيحة`), 300); else if (mcqPct >= 80) setTimeout(confetti, 300); }, 'تم التسليم');
};
A.nfView = el => go('nfres', { s: el.dataset.s });
VIEWS.nfres = () => {
  const st = S.p.s, r = isStaff() ? S.nf.res.find(x => x.id === S.p.id) : nfMine(st); if (!r) return nfStudent();
  const set = NF_SETS[r.grade][r.stage], stg = nfStage(r.stage), sc = nfScore(r), lv = nfLevel(sc), show = stg.kind === 'task' || isStaff() || S.nf.cfg.showKey;
  const ans = S.p.last?.ans || r.ans || {};
  return `<div class="top noprint"><button class="btn ghost" data-a="nav" data-v="nafes">${ico('back')} رجوع</button></div>
  <div class="card center col" style="align-items:center;gap:8px"><span class="small muted">${stg.name} · ${esc(set.title)}</span><div class="ring" style="width:150px">${ringSVG(sc)}<div class="v"><b style="color:${lv[2]};font-size:34px">${sc}%</b></div></div><span class="chip" style="background:${lv[2]};color:#fff">${lv[1]}</span><p class="small muted">${lv[3]}</p>${r.written && !r.rubric ? '<div class="alert">الدرجة الحالية لأسئلة الاختيار، وتكتمل بعد تقييم المعلمة لإجابتك الكتابية.</div>' : ''}
  <div class="grid g3" style="width:100%;margin-top:8px">${nfSkills(r.grade).map(s => { const v = r.mcq?.[s.k]; const p = v ? Math.round(v[0] / v[1] * 100) : 0; return `<div class="nf-box"><b>${s.name}</b><span style="font-size:22px;color:${nfLevel(p)[2]}">${v ? v[0] + ' / ' + v[1] : '-'}</span></div>`; }).join('')}</div>
  ${r.rubric ? `<div style="width:100%"><h3 style="margin:10px 0 6px">تقييم المهمة الكتابية</h3><div class="grid g4">${NF_RUBRIC.map(x => `<div class="nf-box"><b>${x[1]}</b><span>${r.rubric[x[0]]} / ٢</span><span class="small muted">${x[2 + r.rubric[x[0]]]}</span></div>`).join('')}</div>${r.feedback ? `<div class="alert br" style="margin-top:8px">${esc(r.feedback)}</div>` : ''}</div>` : ''}
  <p class="small" style="margin-top:6px">${NF_GROUPS[nfGroup(sc)][0]}: ${NF_GROUPS[nfGroup(sc)][4]}</p></div>
  ${show ? `<div class="col" style="gap:10px;margin-top:14px">${set.items.map((it, i) => { const ok = ans[i] === it.a; return `<div class="rv ${ok ? 'ok' : 'bad'}"><b>${i + 1}. ${esc(it.t)}</b><div class="small" style="margin-top:4px">${ans[i] == null ? 'لم تُجب' : 'إجابتك: ' + esc(it.c[ans[i]])}${ok ? '' : ` · الصحيحة: <b>${esc(it.c[it.a])}</b>`}</div><div class="small muted" style="margin-top:4px">${esc(it.x)}</div></div>`; }).join('')}</div>` : '<div class="card flat center muted" style="margin-top:14px">تظهر الإجابات النموذجية بعد انتهاء فترة الاختبار.</div>'}
  ${r.written ? `<div class="card" style="margin-top:12px"><b>إجابتك الكتابية</b><p style="white-space:pre-wrap;margin-top:6px">${esc(r.written)}</p></div>` : ''}`;
};

/* ================= المعلمة ================= */
function nfTeacher() {
  const t = S.p.tab || 'impact', cls = S.p.c || '', cfg = S.nf.cfg;
  const inCls = r => !cls || r.classId === cls, studs = students().filter(u => !cls || u.classId === cls);
  const tabs = [['impact', 'لوحة الأثر', 'chart'], ['students', 'سجل الطالبات', 'users'], ['grade', 'التقييم الكتابي', 'review'], ['upload', 'الرفع النهائي', 'send'], ['plan', 'المسار والأدوات', 'class'], ['settings', 'الإعدادات', 'gear']];
  const pend = S.nf.res.filter(r => inCls(r) && r.written && !r.rubric).length;
  const head = `<div class="top"><div class="t"><h1>مسار نافس للقراءة</h1><p class="muted">تشخيص، وتدخل متدرج، وقياس أثر، ورفع للإدارة</p></div><div class="row"><a class="btn ghost" href="#nafes" target="_blank" rel="noopener">${ico('eye')} الصفحة العامة للإدارة</a>${isAdmin() ? `<button class="btn gold" data-a="nfPublish">${ico('send')} نشر المؤشرات للإدارة</button>` : ''}</div></div>
  ${cfg.publishedAt ? `<p class="small muted" style="margin-top:-8px;margin-bottom:10px">آخر نشر للإدارة: ${fmtDT(cfg.publishedAt)}</p>` : ''}
  <div class="row sp noprint" style="margin-bottom:14px"><div class="ltabs" style="margin:0;flex-wrap:wrap">${tabs.map(([k, n, i]) => `<button class="${t === k ? 'on' : ''}" data-a="nfTab" data-t="${k}">${n}${k === 'grade' && pend ? ` <span class="badge">${pend}</span>` : ''}</button>`).join('')}</div><select class="in" style="max-width:240px" data-c="nfCls"><option value="">كل الفصول</option>${myClasses().map(c => `<option value="${c.id}" ${cls === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>`;
  return head + ({ impact: () => nfTImpact(cls, inCls, studs), students: () => nfTStudents(cls, inCls, studs), grade: () => nfTGrade(inCls), upload: () => nfTUpload(cls, inCls, studs), plan: () => nfTPlan(cls), settings: nfTSettings }[t] || (() => ''))();
}
A.nfTab = el => go('nafes', { ...S.p, tab: el.dataset.t });
A.nfCls = () => go('nafes', { ...S.p, c: $('[data-c=nfCls]').value });
function nfTImpact(cls, inCls, studs) {
  const s = nfStats(S.nf.res, inCls), g = cls ? nfGrade(cls) : nfMainGrade(), notPre = studs.filter(u => !S.nf.res.some(r => r.uid === u.id && r.stage === 'pre'));
  const prio = s.skills.filter(x => x.pre != null).sort((a, b) => a.pre - b.pre);
  return `${nfImpactCards(s)}
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>إتقان المهارات</h3>${nfSkillBars(s, g)}${prio.length ? `<div class="alert br" style="margin-top:12px">${ico('spark', 'style="width:20px"')}<span><b>أولوية المعالجة:</b> ${nfSkills(g).find(x => x.k === prio[0].k).name} (${prio[0].pre}% قبليًا)</span></div>` : ''}</div>
  <div class="card"><h3>المشاركة في المسار</h3>${hbars(NF_STAGES.map(st => ({ l: st.name, v: pct(S.nf.res.filter(r => inCls(r) && r.stage === st.k).length, studs.length), c: 'var(--brand)' })))}<p class="small muted">${studs.length} طالبة مستهدفة${notPre.length ? ` · لم يختبرن قبليًا: ${notPre.length}` : ''}</p>${notPre.length && isAdmin() ? `<button class="btn sm soft" style="margin-top:8px" data-a="nfRemind" data-c="${cls}">${ico('msg')} تذكير من لم يختبرن</button>` : ''}</div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>مستويات الأداء: قبلي وبعدي</h3><table class="nf-t"><thead><tr><th>المستوى</th><th>قبلي</th><th>بعدي</th></tr></thead><tbody>${NF_LEVELS.map(l => `<tr><td><b style="color:${l[2]}">${l[1]}</b></td><td>${s.levels[l[1]] || 0}</td><td>${s.levelsPost[l[1]] || 0}</td></tr>`).join('')}</tbody></table></div><div class="card"><h3>مجموعات الدعم المرنة الآن</h3>${hbars(Object.entries(NF_GROUPS).map(([k, v]) => ({ l: v[0], v: s.students ? Math.round(s.groups[k] / s.students * 100) : 0, c: v[1] })))}<p class="small muted">تُحسب من آخر قياس لكل طالبة، وتتحدث تلقائيًا بعد كل مهمة.</p></div></div>`;
}
function nfTStudents(cls, inCls, studs) {
  const R = S.nf.res, cell = (u, st) => { const r = R.find(x => x.uid === u.id && x.stage === st); if (!r) return '<td class="num muted">-</td>'; const sc = nfScore(r); return `<td class="num"><button class="chip" style="cursor:pointer;border:0;background:${nfLevel(sc)[2]};color:#fff" data-a="nfOpen" data-id="${r.id}">${sc}%${r.written && !r.rubric ? ' ✎' : ''}</button></td>`; };
  return `<div class="row sp" style="margin-bottom:10px"><p class="small muted">اضغطي على أي نتيجة لعرض الإجابات والتقييم. ✎ تعني إجابة كتابية بانتظار التقييم.</p><button class="btn sm ghost" data-a="nfCSV" data-c="${cls}">${ico('dl')} Excel</button></div>
  <div class="card" style="padding:0;overflow:auto"><table><thead><tr><th>الطالبة</th>${cls ? '' : '<th>الفصل</th>'}${NF_STAGES.map(s => `<th class="num">${s.short}</th>`).join('')}<th class="num">التغير</th><th>المجموعة</th></tr></thead><tbody>${studs.sort((a, b) => a.name.localeCompare(b.name, 'ar')).map(u => { const p = R.find(x => x.uid === u.id && x.stage === 'pre'), q = R.find(x => x.uid === u.id && x.stage === 'post'), lastR = ['post', 't3', 't2', 't1', 'pre'].map(k => R.find(x => x.uid === u.id && x.stage === k)).find(Boolean); const gk = lastR ? nfGroup(nfScore(lastR)) : null; return `<tr><td><b>${esc(u.name)}</b></td>${cls ? '' : `<td class="small">${esc(clsName(u.classId))}</td>`}${NF_STAGES.map(s => cell(u, s.k)).join('')}<td class="num"><b>${p && q ? nfDelta(nfScore(p), nfScore(q)) : '-'}</b></td><td>${gk ? `<span class="chip" style="background:${NF_GROUPS[gk][1]};color:#fff">${NF_GROUPS[gk][0]}</span>` : '<span class="muted small">لم تبدأ</span>'}</td></tr>`; }).join('')}</tbody></table></div>`;
}
A.nfOpen = el => go('nfres', { id: el.dataset.id, from: 'nafes' });
function nfTGrade(inCls) {
  const q = S.nf.res.filter(r => inCls(r) && r.written).sort((a, b) => (!!a.rubric - !!b.rubric) || b.submittedAt - a.submittedAt);
  if (!q.length) return empty('لا توجد إجابات كتابية بعد', 'review');
  return `<div class="card flat small" style="margin-bottom:12px">سلم التقدير الموحد: ٤ محكات × (٠ غير متحقق، ١ جزئي، ٢ متحقق). تُحسب الدرجة النهائية: ٧٠٪ للاختيار + ٣٠٪ للمهمة الكتابية.</div><div class="col" style="gap:12px">${q.map(r => { const set = NF_SETS[r.grade][r.stage]; return `<div class="card" id="g-${r.id}"><div class="row sp"><div><b>${esc(r.name)}</b><div class="small muted">${esc(clsName(r.classId))} · ${nfStage(r.stage).name} · «${esc(set.title)}»</div></div>${r.rubric ? '<span class="chip ok">مُقيّم</span>' : '<span class="chip warn">بانتظار التقييم</span>'}</div>
  <p class="small" style="margin-top:8px"><b>المهمة:</b> ${esc(set.written.t)}</p><div class="nf-ans">${esc(r.written)}</div><details class="small muted"><summary>إجابة نموذجية مرشدة</summary><p style="margin-top:6px">${esc(set.written.model)}</p></details>
  <div class="grid g4" style="margin-top:10px">${NF_RUBRIC.map(x => `<div><b class="small">${x[1]}</b><div class="row" style="gap:4px;margin-top:4px">${[0, 1, 2].map(v => `<button class="btn sm ${r.rubric?.[x[0]] === v || S.nfr?.[r.id]?.[x[0]] === v ? '' : 'ghost'}" data-a="nfRb" data-id="${r.id}" data-k="${x[0]}" data-v="${v}" title="${esc(x[2 + v])}">${v}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><input class="in grow" id="fb-${r.id}" placeholder="تغذية راجعة قصيرة للطالبة (اختياري)" value="${esc(r.feedback || '')}"><button class="btn sm acc" data-a="nfAI" data-id="${r.id}">${ico('wand')} اقتراح بالذكاء</button><button class="btn sm" data-a="nfRbSave" data-id="${r.id}">حفظ التقييم</button></div></div>`; }).join('')}</div>`;
}
A.nfRb = el => { S.nfr ||= {}; const r = S.nf.res.find(x => x.id === el.dataset.id); S.nfr[el.dataset.id] ||= { ...(r.rubric || {}) }; S.nfr[el.dataset.id][el.dataset.k] = +el.dataset.v; const y = scrollY; render(); scrollTo(0, y); };
A.nfRbSave = async el => {
  const id = el.dataset.id, r = S.nf.res.find(x => x.id === id), rb = { ...(r.rubric || {}), ...(S.nfr?.[id] || {}) };
  if (NF_RUBRIC.some(x => rb[x[0]] == null)) return toast('حددي درجة المحكات الأربعة');
  const d = { rubric: rb, feedback: $('#fb-' + id).value.trim(), gradedAt: now(), gradedBy: S.user.uid };
  await safe(async () => { await DB.update('nafesRes', id, d); Object.assign(r, d); delete S.nfr[id]; render(); }, 'تم حفظ التقييم');
};
A.nfAI = async el => {
  const id = el.dataset.id, r = S.nf.res.find(x => x.id === id), set = NF_SETS[r.grade][r.stage]; el.disabled = true;
  try {
    const o = await gemini(`أنت معلمة لغة عربية تقيّم إجابة طالبة في الصف المتوسط وفق سلم تقدير نافس. النص: «${set.title}».\nالمهمة: ${set.written.t}\nإجابة نموذجية مرشدة: ${set.written.model}\nإجابة الطالبة: ${r.written}\nقيّمي أربعة محكات كل منها 0 أو 1 أو 2:\nunderstand (الفهم المفاهيمي: 0 تفسير غير صحيح، 1 صحيح مع خلل، 2 شرح مستقل صحيح)\napply (التطبيق: 0 لم يطبق، 1 في مثال مألوف فقط، 2 في سياق جديد)\njustify (التبرير: 0 غياب الدليل، 1 تعليل ناقص، 2 دليل مناسب وتفسير متسق)\ntransfer (نقل التعلم: 0 فشل في موقف جديد، 1 بمساعدة، 2 حل مستقل)\nأعيدي JSON فقط: {"understand":0,"apply":0,"justify":0,"transfer":0,"feedback":"جملة أو جملتان تشجيعيتان محددتان بلا شرطات طويلة"}`);
    S.nfr ||= {}; S.nfr[id] = {}; NF_RUBRIC.forEach(x => { const v = +o[x[0]]; if ([0, 1, 2].includes(v)) S.nfr[id][x[0]] = v; }); const y = scrollY; render(); scrollTo(0, y); if (o.feedback) $('#fb-' + id).value = o.feedback; toast('راجعي الاقتراح ثم احفظي');
  } catch (e) { toast(e.message); el.disabled = false; }
};
function nfTUpload(cls, inCls, studs) {
  const cfg = S.nf.cfg, s = nfStats(S.nf.res, inCls), g = cls ? nfGrade(cls) : nfMainGrade(), sk = nfSkills(g), sc = cfg.school || {};
  return `<div class="row sp noprint" style="margin-bottom:10px"><p class="small muted">نموذج الرفع النهائي (الأسبوع ١٦). اطبعيه أو صدّريه، والبيانات التعريفية من الإعدادات.</p><button class="btn sm" data-a="print">${ico('print')} طباعة / PDF</button></div>
  <div class="nf-upload">${printHead('الرفع النهائي | مسار نافس للقراءة')}
  <div class="grid g2"><div class="nf-up" style="--c:#123b4a"><b>١ | البيانات التعريفية</b><table class="nf-t"><tbody><tr><td>المدرسة</td><td>${esc(sc.name || '................')}</td></tr><tr><td>الرقم الوزاري</td><td>${esc(sc.num || '........')}</td></tr><tr><td>القطاع</td><td>${esc(sc.sector || '........')}</td></tr><tr><td>الصف / الفصل</td><td>${esc(cls ? clsName(cls) : 'كل الفصول')}</td></tr><tr><td>المادة</td><td>لغتي · مجال القراءة</td></tr><tr><td>المعلمة</td><td>نورة الهاجري</td></tr></tbody></table><span class="small muted">تجميع النتائج دون ازدواجية</span></div>
  <div class="nf-up" style="--c:#1f6f8b"><b>٢ | حجم العينة</b><table class="nf-t"><tbody><tr><td>المستهدفات</td><td>${studs.length}</td></tr><tr><td>المختبرات قبليًا</td><td>${s.nPre}</td></tr><tr><td>المختبرات بعديًا</td><td>${s.nPost}</td></tr><tr><td>نسبة المشاركة البعدية</td><td>${pct(s.nPost, studs.length)}%</td></tr></tbody></table><span class="small muted">ضبط حجم العينة ونسبة المشاركة</span></div>
  <div class="nf-up" style="--c:#2a9fd6"><b>٣ | نتائج القياس</b><table class="nf-t"><tbody><tr><td>متوسط القبلي</td><td>${s.avgPre ?? '-'}%</td></tr><tr><td>متوسط البعدي</td><td>${s.avgPost ?? '-'}%</td></tr><tr><td>الإتقان قبلي / بعدي</td><td>${s.mPre ?? '-'}% / ${s.mPost ?? '-'}%</td></tr><tr><td>الاستجابة للتدخل</td><td>${s.response ?? '-'}%</td></tr></tbody></table><span class="small muted">تقدير التحصيل والإتقان والتغير</span></div>
  <div class="nf-up" style="--c:#5ec8e5"><b>٤ | المهارات المنفذة</b><table class="nf-t"><tbody>${sk.map((x, i) => `<tr><td dir="ltr">${x.code}</td><td>${x.name}</td><td>${s.skills[i].pre ?? '-'}% ← ${s.skills[i].post ?? '-'}%</td></tr>`).join('')}<tr><td colspan="2">التكويني الأسبوعي (مهمة ١/٢/٣)</td><td>${s.tasks.join(' / ')} طالبة</td></tr></tbody></table><span class="small muted">التغطية والمسار الزمني للتقدم</span></div>
  <div class="nf-up" style="--c:#7b7ff0"><b>٥ | شواهد انتقال التعلم</b><table class="nf-t"><tbody><tr><td>نسبة نقل التعلم</td><td>${s.transfer ?? '-'}%</td></tr><tr><td>مهمة الأداء الجديدة</td><td>«${esc((NF_SETS[g].post).title)}»</td></tr><tr><td>شواهد مرفوعة</td><td>${(cfg.evidence || []).length}</td></tr></tbody></table><span class="small muted">الدليل النوعي على انتقال التعلم</span></div>
  <div class="nf-up" style="--c:#7356a8"><b>٦ | الفجوات والقرارات</b><p class="small" style="white-space:pre-wrap">${esc(cfg.decisions || 'تُكتب من الإعدادات: الفجوات المتبقية والتحديات والقرارات اللاحقة.')}</p><span class="small muted">توجيه الدعم الإشرافي بعد انتهاء الخطة</span></div></div></div>`;
}
function nfTPlan(cls) { const g = cls ? nfGrade(cls) : nfMainGrade(); return `<div class="card"><h2>المسار الزمني</h2>${nfTimeline()}</div><div class="card" style="margin-top:14px"><h2>المصفوفة والتدخل المتدرج · ${['', 'الأول', 'الثاني', 'الثالث'][g]} المتوسط</h2>${nfMatrix(g)}<div style="margin-top:12px">${nfTasksTable(g)}</div></div><div class="card" style="margin-top:14px"><h2>نموذج جلسة ٢٥ دقيقة</h2>${nfSession()}</div><div class="card" style="margin-top:14px"><h2>سلم التقدير</h2>${nfRubricTable()}</div>`; }
function nfTSettings() {
  const c = S.nf.cfg, sc = c.school || {};
  return `<form class="col" data-f="nfCfg" style="gap:14px"><div class="card"><h3>البيانات التعريفية للرفع</h3><div class="grid g3"><label class="f">اسم المدرسة<input class="in" id="nc-name" value="${esc(sc.name || S.settings.schoolName || '')}"></label><label class="f">الرقم الوزاري<input class="in" id="nc-num" value="${esc(sc.num || '')}"></label><label class="f">القطاع<input class="in" id="nc-sec" value="${esc(sc.sector || '')}"></label></div></div>
  <div class="card"><h3>القياس</h3><div class="grid g3"><label class="f">محك الإتقان %<input class="in" type="number" id="nc-m" min="50" max="100" value="${c.mastery || 80}"></label></div><div class="f" style="margin-top:10px"><span class="small">المراحل المفتوحة للطالبات</span><div class="pick">${NF_STAGES.map(s => `<label><input type="checkbox" class="nc-o" value="${s.k}" ${c.open?.[s.k] !== false && (s.k !== 'post' || c.open?.post) ? 'checked' : ''}><span>${s.name}</span></label>`).join('')}</div></div><label class="sw" style="margin-top:8px"><input type="checkbox" id="nc-key" ${c.showKey ? 'checked' : ''}> إظهار الإجابات النموذجية للاختبارين بعد التسليم</label>
  <div class="f" style="margin-top:10px"><span class="small">مسار المحتوى لكل فصل (يُحدد تلقائيًا من اسم الفصل)</span><div class="grid g3">${myClasses().map(x => `<label class="f small">${esc(x.name)}<select class="in nc-g" data-id="${x.id}">${[1, 2, 3].map(v => `<option value="${v}" ${nfGrade(x.id) === v ? 'selected' : ''}>${['', 'الأول', 'الثاني', 'الثالث'][v]} المتوسط</option>`).join('')}</select></label>`).join('')}</div></div></div>
  <div class="card"><h3>الفجوات والقرارات اللاحقة</h3><textarea class="in" id="nc-dec" style="min-height:100px" placeholder="مثال: الفجوة المتبقية في تقويم الحجج لدى مجموعة إعادة البناء، والقرار: جلستان إضافيتان أسبوعيًا مع مهمة مقارنة مصادر.">${esc(c.decisions || '')}</textarea></div>
  <div class="card"><h3>شواهد التنفيذ (تظهر للإدارة)</h3><div id="nc-ev" class="col" style="gap:8px">${(c.evidence || []).map((e, i) => nfEvRow(e, i)).join('')}</div><button type="button" class="btn sm ghost" style="margin-top:8px" data-a="nfEvAdd">${ico('plus')} شاهد</button><p class="small muted">شاهد واحد مؤثر لكل مهارة، برابط موحد (مثل مجلد Drive).</p></div>
  <div class="row" style="justify-content:flex-end"><button class="btn">${ico('check')} حفظ الإعدادات</button></div></form>`;
}
const nfEvRow = (e = {}, i) => `<div class="row nc-evr" style="flex-wrap:nowrap"><input class="in" style="width:130px" placeholder="التاريخ" value="${esc(e.date || '')}" data-k="date"><input class="in grow" placeholder="عنوان الشاهد" value="${esc(e.title || '')}" data-k="title"><input class="in grow" placeholder="وصف قصير" value="${esc(e.note || '')}" data-k="note"><input class="in grow" dir="ltr" placeholder="https://" value="${esc(e.link || '')}" data-k="link"><button type="button" class="btn icon sm danger" onclick="this.parentElement.remove()">${ico('x')}</button></div>`;
A.nfEvAdd = () => $('#nc-ev').insertAdjacentHTML('beforeend', nfEvRow({}, 0));
FORMS.nfCfg = () => {
  const open = {}; NF_STAGES.forEach(s => open[s.k] = $$('.nc-o').some(x => x.value === s.k && x.checked));
  const grade = {}; $$('.nc-g').forEach(x => grade[x.dataset.id] = +x.value);
  const evidence = $$('.nc-evr').map(r => Object.fromEntries($$('[data-k]', r).map(i => [i.dataset.k, i.value.trim()]))).filter(e => e.title);
  const d = { ...S.nf.cfg, mastery: +$('#nc-m').value || 80, open, grade, showKey: $('#nc-key').checked, decisions: $('#nc-dec').value.trim(), evidence, school: { name: $('#nc-name').value.trim(), num: $('#nc-num').value.trim(), sector: $('#nc-sec').value.trim() }, updatedAt: now() };
  safe(async () => { await DB.set('nafes', 'config', d); S.nf.cfg = d; render(); }, 'تم الحفظ');
};
A.nfPublish = async () => {
  if (!await ask('نشر المؤشرات للإدارة؟', 'تُنشر أرقام مجمعة فقط دون أسماء الطالبات على الصفحة العامة.', 'نشر')) return;
  const cfg = S.nf.cfg, grades = {};
  for (const gr of [1, 2, 3]) { const f = r => nfGrade(r.classId) === gr, sts = students().filter(u => nfGrade(u.classId) === gr); if (!S.nf.res.some(f) && !sts.length) continue; const st = nfStats(S.nf.res, f); grades[gr] = { ...st, target: sts.length }; }
  const all = nfStats(S.nf.res), g3 = grades[3] || Object.values(grades)[0];
  const prio = g3 ? g3.skills.filter(x => x.pre != null).sort((a, b) => a.pre - b.pre).map(x => nfSkills(3).find(s => s.k === x.k).name) : [];
  const d = { publishedAt: now(), school: cfg.school || {}, grades, totals: { students: all.students, response: all.response, groups: all.groups }, evidence: cfg.evidence || [], decisions: cfg.decisions || '', priorities: prio };
  await safe(async () => { await DB.set('nafes', 'public', d); cfg.publishedAt = d.publishedAt; await DB.set('nafes', 'config', cfg); render(); }, 'تم النشر للإدارة');
};
A.nfRemind = async el => {
  const cls = el.dataset.c, list = students().filter(u => (!cls || u.classId === cls) && !S.nf.res.some(r => r.uid === u.id && r.stage === 'pre'));
  if (!await ask(`تذكير ${list.length} طالبة؟`, 'تصل كل طالبة رسالة خاصة تدعوها لأداء الاختبار القبلي في مسار نافس.', 'إرسال')) return;
  safe(async () => { for (const u of list) await DB.add('messages', { from: S.user.uid, fromName: S.me.name, to: u.id, toName: u.name, kind: 'msg', subject: 'مسار نافس للقراءة', body: `عزيزتي ${u.name}، ينتظرك الاختبار القبلي في «مسار نافس» من القائمة. يحدد نقطة بدايتك ويرسم لك خطة تدريب تناسبك.`, createdAt: now(), readBy: [] }); }, 'أُرسل التذكير');
};
A.nfCSV = el => {
  const cls = el.dataset.c, rows = [['الطالبة', 'الفصل', ...NF_STAGES.map(s => s.name + ' %'), 'التغير', 'المجموعة']];
  students().filter(u => !cls || u.classId === cls).forEach(u => { const g = k => S.nf.res.find(r => r.uid === u.id && r.stage === k); const p = g('pre'), q = g('post'), l = ['post', 't3', 't2', 't1', 'pre'].map(g).find(Boolean); rows.push([u.name, clsName(u.classId), ...NF_STAGES.map(s => g(s.k) ? nfScore(g(s.k)) : ''), p && q ? nfScore(q) - nfScore(p) : '', l ? NF_GROUPS[nfGroup(nfScore(l))][0] : '']); });
  downloadCSV('مسار-نافس', rows);
};
