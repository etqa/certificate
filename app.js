/* شهادات الشكر والتقدير — أكاديمية الإمام مالك الليبية العالمية */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var CERT_W = 1123, CERT_H = 794;

  var els = {
    name: $('fName'), age: $('fAge'), country: $('fCountry'), part: $('fPart'),
    teacher: $('fTeacher'), date: $('fDate'), manager: $('fManager'),
    stamp: $('fStamp'), stampImg: $('cStamp'),
    stampControls: $('stampControls'), stampSize: $('fStampSize'),
    stampSizeVal: $('vStampSize'), stampReset: $('btnStampReset'),
    form: $('form'), stage: $('stage'), cert: $('cert'),
    dateHint: $('dateHint'), toast: $('toast')
  };
  var out = {
    name: $('vName'), age: $('vAge'), country: $('vCountry'), part: $('vPart'),
    teacher: $('vTeacher'), date: $('vDate'), manager: $('vManager')
  };

  /* ---------- تخزين محلي آمن ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem('cert.' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('cert.' + k, v); } catch (e) { /* ignore */ } }
  };

  /* ---------- صياغة الشهادة حسب الجنس ---------- */
  var TEXT = {
    m: {
      who: 'الطالب', label: 'اسم الطالب:',
      d1: 'سائلين الله تعالى أن يجعل القرآن العظيم ربيع قلبه، ونور صدره، ورفعةً له في الدنيا والآخرة، وأن يبارك في حفظه وعلمه وعمله، وأن يجعله من أهل القرآن الذين هم أهل الله وخاصته.',
      d2: 'كما نسأل الله أن يجزي والديه خير الجزاء، وأن يقرّ أعينهما بصلاحه، وأن يُلبسهما تاج الوقار، ويرزقهما بركة القرآن وثوابه.'
    },
    f: {
      who: 'الطالبة', label: 'اسم الطالبة:',
      d1: 'سائلين الله تعالى أن يجعل القرآن العظيم ربيع قلبها، ونور صدرها، ورفعةً لها في الدنيا والآخرة، وأن يبارك في حفظها وعلمها وعملها، وأن يجعلها من أهل القرآن الذين هم أهل الله وخاصته.',
      d2: 'كما نسأل الله أن يجزي والديها خير الجزاء، وأن يقرّ أعينهما بصلاحها، وأن يُلبسهما تاج الوقار، ويرزقهما بركة القرآن وثوابها.'
    }
  };

  /* ---------- التاريخ ---------- */
  function todayISO() {
    var d = new Date();
    var m = ('0' + (d.getMonth() + 1)).slice(-2), day = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function formatDate(iso, mode) {
    if (mode === 'n' || !iso) return '';
    var p = iso.split('-').map(Number), y = p[0], m = p[1], d = p[2];
    if (!y || !m || !d) return '';
    if (mode === 'g') return d + ' / ' + m + ' / ' + y;
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
      var parts = f.formatToParts(new Date(Date.UTC(y, m - 1, d))), o = {};
      parts.forEach(function (x) { o[x.type] = x.value; });
      return o.day + ' / ' + o.month + ' / ' + String(o.year).replace(/\D/g, '') + ' هـ';
    } catch (e) {
      return d + ' / ' + m + ' / ' + y;
    }
  }

  /* ---------- ملاءمة النص داخل الحقول ---------- */
  function fit(el) {
    var base = parseFloat(el.getAttribute('data-max')) || parseFloat(getComputedStyle(el).fontSize) || 24;
    el.style.fontSize = base + 'px';
    if (el.classList.contains('is-empty') || !el.clientWidth) return;
    var s = base, guard = 0;
    var wrap = el.classList.contains('wrap');
    var over = function () { return el.scrollWidth > el.clientWidth + 0.5 || (wrap && el.scrollHeight > el.clientHeight + 1); };
    while (over() && s > base * 0.45 && guard++ < 80) {
      s -= 1;
      el.style.fontSize = s + 'px';
    }
  }
  function fitAll() {
    var list = els.cert.querySelectorAll('.fit');
    for (var i = 0; i < list.length; i++) fit(list[i]);
  }
  function scaleCert() {
    var w = els.stage.clientWidth;
    if (!w) return false;
    els.cert.style.transform = 'scale(' + (w / CERT_W) + ')';
    return true;
  }
  function layout() { if (scaleCert()) fitAll(); }

  /* ---------- الرسم ---------- */
  function val(id) { return (els[id].value || '').replace(/\s+/g, ' ').trim(); }
  function setOut(el, text) {
    el.textContent = text;
    el.classList.toggle('is-empty', !text);
  }
  function gender() { return document.querySelector('input[name=gender]:checked').value; }
  function dmode() { return document.querySelector('input[name=dmode]:checked').value; }

  function render() {
    var t = TEXT[gender()];
    $('tStudent').textContent = t.who;
    $('lName').textContent = t.label;
    $('dua1').textContent = t.d1;
    $('dua2').textContent = t.d2;

    setOut(out.name, val('name'));
    var age = val('age');
    setOut(out.age, age ? age + ' سنة' : '');
    setOut(out.country, val('country'));
    setOut(out.part, val('part'));
    setOut(out.teacher, val('teacher'));
    setOut(out.manager, val('manager'));
    var stampOn = els.stamp ? els.stamp.checked : true;
    if (els.stampImg) els.stampImg.hidden = !stampOn;
    if (els.stampControls) els.stampControls.hidden = !stampOn;
    if (els.stampSize && els.stampImg) {
      var sz = Math.max(60, Math.min(150, parseInt(els.stampSize.value, 10) || 100));
      els.stampImg.style.setProperty('--stamp-scale', (sz / 100).toFixed(2));
      if (els.stampSizeVal) els.stampSizeVal.textContent = sz + '%';
      if (els.stampReset) els.stampReset.disabled = (sz === 100);
    }

    var mode = dmode();
    els.date.disabled = (mode === 'n');
    setOut(out.date, formatDate(els.date.value, mode));
    els.dateHint.textContent = mode === 'h'
      ? 'التاريخ الهجري يُحسب بتقويم أم القرى وقد يختلف بيومٍ عن الرؤية المحلية.'
      : mode === 'n' ? 'سيُترك التاريخ فارغًا لتكتبه بخط اليد.' : '';

    fitAll();
  }

  /* ---------- رسائل قصيرة ---------- */
  var toastTimer;
  function toast(msg, ms) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, ms || 2600);
  }

  /* ---------- الحفظ التلقائي لبيانات المعلم والمدير والختم ---------- */
  els.teacher.value = store.get('teacher') || '';
  els.manager.value = store.get('manager') || '';
  var savedStamp = store.get('stamp');
  els.stamp.checked = (savedStamp === null) ? true : (savedStamp === '1');
  var savedStampSize = parseInt(store.get('stampSize'), 10);
  if (savedStampSize >= 60 && savedStampSize <= 150) {
    els.stampSize.value = String(savedStampSize);
  } else {
    els.stampSize.value = '100';
  }
  var savedMode = store.get('dmode');
  if (savedMode) {
    var r = document.querySelector('input[name=dmode][value="' + savedMode + '"]');
    if (r) r.checked = true;
  }
  els.date.value = todayISO();
  if (els.manager.value) { var det = document.querySelector('details.more'); if (det) det.open = true; }

  function handleFormUpdate(e) {
    var id = e.target.id;
    if (id === 'fTeacher') store.set('teacher', els.teacher.value.trim());
    if (id === 'fManager') store.set('manager', els.manager.value.trim());
    if (id === 'fStamp') store.set('stamp', els.stamp.checked ? '1' : '0');
    if (id === 'fStampSize') store.set('stampSize', els.stampSize.value);
    if (e.target.name === 'dmode') store.set('dmode', dmode());
    render();
  }
  els.form.addEventListener('input', handleFormUpdate);
  els.form.addEventListener('change', handleFormUpdate);
  els.stampReset.addEventListener('click', function () {
    els.stampSize.value = '100';
    store.set('stampSize', '100');
    render();
  });
  els.form.addEventListener('submit', function (e) { e.preventDefault(); });
  els.form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault();
      var f = Array.prototype.slice.call(els.form.querySelectorAll('input[type=text],input[type=number]'));
      var i = f.indexOf(e.target);
      if (i > -1 && i < f.length - 1) f[i + 1].focus(); else e.target.blur();
    }
  });

  /* ---------- الأزرار ---------- */
  $('btnPrint').addEventListener('click', function () {
    if (!els.stage.clientWidth) { setView('preview'); }
    layout();
    window.print();
  });

  $('btnNew').addEventListener('click', function () {
    ['name', 'age', 'country', 'part'].forEach(function (k) { els[k].value = ''; });
    render();
    setView('form');
    els.name.focus();
    toast('تم تفريغ بيانات الطالب — اسم المعلم والتاريخ باقيان');
  });

  var isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent) || /iPad|iPhone|iPod/.test(navigator.userAgent);
  $('btnPng').addEventListener('click', function () {
    var btn = this;
    if (typeof htmlToImage === 'undefined') { toast('تعذّر تحميل أداة الصورة — استخدم الطباعة وحفظ PDF'); return; }
    btn.disabled = true;
    toast('جاري تجهيز الصورة…', 8000);
    var node = els.cert;
    // تأكّد من حساب القياسات حتى لو كانت المعاينة مخفية
    var hidden = !els.stage.clientWidth;
    if (hidden) { setView('preview'); }
    layout();
    var opts = { pixelRatio: 2.4, width: CERT_W, height: CERT_H, cacheBust: false, style: { transform: 'none', left: '0', top: '0' } };
    var run = function () { return htmlToImage.toBlob(node, opts); };
    var job = isSafari ? run().then(run) : run();
    job.then(function (blob) {
      if (!blob) throw new Error('empty');
      var a = document.createElement('a');
      var nm = (val('name') || 'شهادة').replace(/[\\/:*?"<>|]+/g, '').slice(0, 40);
      a.download = 'شهادة شكر وتقدير - ' + nm + '.png';
      a.href = URL.createObjectURL(blob);
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      toast('تم حفظ الصورة');
    }).catch(function () {
      toast('تعذّر إنشاء الصورة — استخدم «طباعة» ثم «حفظ بتنسيق PDF»', 4200);
    }).then(function () { btn.disabled = false; });
  });

  /* ---------- تبويبات الجوال ---------- */
  function setView(v) {
    document.body.setAttribute('data-view', v);
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('is-active', tabs[i].getAttribute('data-tab') === v);
    requestAnimationFrame(layout);
    if (v === 'preview') window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelector('.tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tab');
    if (b) setView(b.getAttribute('data-tab'));
  });

  /* ---------- القياس والخطوط ---------- */
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(els.stage);
  window.addEventListener('resize', layout);
  window.addEventListener('beforeprint', function () { fitAll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); render(); });

  /* ---------- تثبيت التطبيق ---------- */
  var deferred = null, installedNow = false;
  var btnInstall = $('btnInstall'), iosTip = $('iosTip'), installModal = $('installModal'), installSteps = $('installSteps');
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isSafariDesktop = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua) && !isIOS && !isAndroid;
  var isFirefox = /Firefox/i.test(ua);

  function isStandalone() {
    if (installedNow) return true;
    var modes = ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'];
    for (var i = 0; i < modes.length; i++) {
      if (window.matchMedia && window.matchMedia('(display-mode: ' + modes[i] + ')').matches) return true;
    }
    if (window.navigator.standalone === true) return true;
    if (document.referrer && document.referrer.indexOf('android-app://') === 0) return true;
    return false;
  }

  function syncInstallUI() {
    var inst = isStandalone();
    btnInstall.hidden = inst;
    iosTip.hidden = inst || !isIOS;
    if (inst && installModal) installModal.hidden = true;
  }

  function openInstallGuide() {
    var html = '';
    if (isIOS) {
      html =
        '<li>اضغط زر <b>المشاركة</b> في شريط متصفح Safari.</li>' +
        '<li>مرّر للأسفل واختر <b>إضافة إلى الشاشة الرئيسية</b> (Add to Home Screen).</li>' +
        '<li>اضغط <b>إضافة</b> في الأعلى لتجد التطبيق على شاشتك الرئيسية.</li>';
    } else if (isSafariDesktop) {
      html =
        '<li>من شريط قوائم Safari بالأعلى اضغط <b>ملف (File)</b>.</li>' +
        '<li>اختر <b>إضافة إلى Dock</b> (Add to Dock).</li>' +
        '<li>اضغط <b>إضافة</b> لتثبيت التطبيق على جهازك.</li>';
    } else if (isAndroid && isFirefox) {
      html =
        '<li>اضغط قائمة المتصفح (<b>⋮</b>).</li>' +
        '<li>اختر <b>تثبيت</b> (Install) أو <b>إضافة إلى الشاشة الرئيسية</b>.</li>';
    } else if (isAndroid) {
      html =
        '<li>اضغط قائمة المتصفح (<b>⋮</b>) في الأعلى.</li>' +
        '<li>اختر <b>تثبيت التطبيق</b> (Install app) أو <b>إضافة إلى الشاشة الرئيسية</b>.</li>' +
        '<li>أكّد التثبيت بالضغط على <b>تثبيت</b>.</li>';
    } else {
      html =
        '<li>اضغط <b>أيقونة التثبيت</b> الموجودة في شريط العنوان أعلى المتصفح (أو افتح قائمة المتصفح <b>⋮</b>).</li>' +
        '<li>اختر <b>تثبيت التطبيق</b> (Install app).</li>' +
        '<li>أكّد التثبيت لتشغيل التطبيق في نافذة مستقلة وبدون إنترنت.</li>';
    }
    installSteps.innerHTML = html;
    installModal.hidden = false;
  }

  function closeInstallGuide() { installModal.hidden = true; }

  installModal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close-modal')) closeInstallGuide();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !installModal.hidden) closeInstallGuide();
  });

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    syncInstallUI();
  });

  btnInstall.addEventListener('click', function () {
    if (isStandalone()) { syncInstallUI(); return; }
    if (deferred) {
      var promptEvent = deferred;
      deferred = null;
      promptEvent.prompt();
      promptEvent.userChoice.then(function (res) {
        if (res && res.outcome === 'accepted') {
          installedNow = true;
          syncInstallUI();
          toast('جاري تثبيت التطبيق…');
        }
      }).catch(function () { /* ignore */ });
    } else {
      openInstallGuide();
    }
  });

  window.addEventListener('appinstalled', function () {
    installedNow = true;
    deferred = null;
    syncInstallUI();
    toast('تم تثبيت التطبيق بنجاح');
  });

  if (window.matchMedia) {
    var mq = window.matchMedia('(display-mode: standalone)');
    if (mq.addEventListener) mq.addEventListener('change', syncInstallUI);
    else if (mq.addListener) mq.addListener(syncInstallUI);
  }
  if (navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps().then(function (apps) {
      if (apps && apps.length) { installedNow = true; syncInstallUI(); }
    }).catch(function () { /* ignore */ });
  }
  syncInstallUI();

  /* ---------- العمل بدون إنترنت ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ });
    });
  }

  render();
  layout();
})();
