/* ─────────────────────────────────────────────
   OMBee Studio — script.js
───────────────────────────────────────────── */

/* ── LOCAL PREVIEW ─────────────────────────────
   כשפותחים את האתר מהמחשב (file://), הקישור "/" של הלוגו מוביל לשורש הכונן.
   מפנים אותו ל-index.html רק במצב הזה; באתר החי הכתובת נשארת "/" */
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href="/"]').forEach(a => a.setAttribute('href', 'index.html'));
}

/* ── FAILSAFE ────────────────────────────────────
   מבטיח שהתוכן לעולם לא יישאר מוסתר (opacity:0) גם אם משהו אחר
   בסקריפט נכשל. נקבע ראשון, לפני כל קוד שעלול לזרוק שגיאה. */
setTimeout(() => {
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => el.classList.add('visible'));
}, 1600);

/* ── CURSOR ─────────────────────────────────── */
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

if (cursor && cursorFollower && getComputedStyle(cursor).display !== 'none') {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  const animateFollower = () => {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  };
  animateFollower();
}

/* ── HEADER SCROLL ───────────────────────────── */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── HAMBURGER / MOBILE MENU ─────────────────── */
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');
const mobOverlay  = document.getElementById('mobOverlay');
const mobileLinks = document.querySelectorAll('.mobile-menu__link');

function closeMobileMenu() {
  hamburger.classList.remove('open');
  mobileMenu.classList.remove('open');
  if (mobOverlay) mobOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const opening = !mobileMenu.classList.contains('open');
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
  if (mobOverlay) mobOverlay.classList.toggle('open');
  document.body.style.overflow = opening ? 'hidden' : '';
});

if (mobOverlay) {
  mobOverlay.addEventListener('click', closeMobileMenu);
}

const mobClose = document.getElementById('mobClose');
if (mobClose) {
  mobClose.addEventListener('click', closeMobileMenu);
}

mobileLinks.forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// Close mobile menu when resizing to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 840 && mobileMenu.classList.contains('open')) {
    closeMobileMenu();
  }
});

/* ── MOBILE SOLUTIONS SUBMENU ─────────────────── */
const mobToggle = document.getElementById('mobSolutionsToggle');
const mobSubmenu = document.getElementById('mobSubmenu');
if (mobToggle && mobSubmenu) {
  // The word "פתרונות" links to solutions.html; the arrow button toggles the sub-menu
  mobToggle.addEventListener('click', e => {
    e.preventDefault();
    const open = !mobSubmenu.classList.contains('open');
    mobToggle.classList.toggle('open', open);
    mobSubmenu.classList.toggle('open', open);
    mobToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

/* ── SCROLL REVEAL ───────────────────────────── */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // stagger siblings slightly (capped so fast scrolling never waits long)
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
      const idx = siblings.indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, Math.min(idx * 50, 200));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0, rootMargin: '0px 0px 150px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ── TESTIMONIALS SLIDER ─────────────────────── */
const track = document.getElementById('testimonialTrack');
const dots  = document.querySelectorAll('#testimonialDots .dot');
let current = 0;

// רץ רק בדפים שבהם קיים מחוון ההמלצות (אחרת track הוא null וזורק שגיאה שעוצרת את הסקריפט)
if (track && dots.length) {
  const goTo = (index) => {
    current = index;
    const cardWidth = track.querySelector('.t-card').offsetWidth + 24; // +gap
    // RTL: scroll in positive direction
    track.style.transform = `translateX(${index * cardWidth}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
  };

  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(Number(dot.dataset.index)));
  });

  // Auto-advance
  setInterval(() => {
    goTo((current + 1) % dots.length);
  }, 5000);

  // Touch/drag support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? Math.min(current + 1, dots.length - 1) : Math.max(current - 1, 0));
  });
}

/* ── SMOOTH NAV LINKS ────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const href = link.getAttribute('href');
    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── ACTIVE NAV HIGHLIGHT ────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => {
        l.style.color = '';
        l.style.fontWeight = '';
        if (l.getAttribute('href') === '#' + entry.target.id) {
          if (!l.classList.contains('nav__link--cta')) {
            const isScrolled = header.classList.contains('scrolled');
            l.style.color = isScrolled ? '#0A0A0A' : 'rgba(255,255,255,1)';
            l.style.fontWeight = '700';
          }
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ── CONTACT FORM (EmailJS — מייל מעוצב) ─────────── */
const form = document.getElementById('contactForm');
if (form) {
  const val = id => {
    const el = document.getElementById(id);
    if (!el) return '';
    if (el.tagName === 'SELECT') {
      return el.value ? el.options[el.selectedIndex].text.trim() : '';
    }
    return el.value.trim();
  };

  // קובץ / בריף מצורף (אופציונלי) — מציגים את שם הקובץ שנבחר
  const briefEl = document.getElementById('brief');
  const briefName = document.getElementById('briefName');
  const MAX_BRIEF = 2 * 1024 * 1024;
  const showBrief = () => {
    if (!briefEl || !briefName) return;
    const f = briefEl.files[0];
    briefName.textContent = f ? f.name : 'לא נבחר קובץ';
    briefName.parentElement.classList.toggle('has-file', !!f);
  };
  if (briefEl) briefEl.addEventListener('change', showBrief);
  const readFile = f => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(f);
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;

    // honeypot — אם מולא, כנראה בוט: מדמים הצלחה ולא שולחים
    if (document.getElementById('website') && document.getElementById('website').value) {
      return;
    }

    // בדיקת תקינות בסיסית של שדות חובה
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // ודא שספריית EmailJS והמזהים הוגדרו
    const cfg = window.EMAILJS_CONFIG || {};
    if (!window.emailjs || !cfg.serviceId || cfg.serviceId.indexOf('YOUR_') === 0) {
      console.error('EmailJS לא הוגדר — יש למלא את publicKey / serviceId / templateId ב-contact.html');
      btn.innerHTML = '✗ הטופס לא מוגדר עדיין';
      btn.style.background = '#e23b3b';
      setTimeout(() => { btn.innerHTML = original; btn.style.background = ''; }, 3500);
      return;
    }

    const file = briefEl && briefEl.files[0];
    if (file && file.size > MAX_BRIEF) {
      btn.innerHTML = '✗ הקובץ גדול מ-2MB';
      btn.style.background = '#e23b3b';
      setTimeout(() => { btn.innerHTML = original; btn.style.background = ''; }, 3500);
      return;
    }

    // פרמטרים שנשלחים לתבנית המעוצבת ב-EmailJS
    const params = {
      name:       val('name')       || '—',
      email:      val('email')      || '—',
      phone:      val('phone')      || '—',
      company:    val('company')    || '—',
      company_id: val('company-id') || '—',
      site_url:   val('site-url')   || '—',
      service:    val('service')    || '—',
      budget:     val('budget')     || '—',
      start:      val('start')      || '—',
      brief_name: file ? file.name : '—',
      message:    val('message')    || '—',
      subject:    'פנייה חדשה מאתר OMBee' + (val('name') ? ' — ' + val('name') : ''),
      reply_to:   val('email'),
      time:       new Date().toLocaleString('he-IL')
    };

    btn.disabled = true;
    btn.innerHTML = 'שולח…';

    try {
      if (file) {
        // הקובץ נשלח כצרופה (Variable Attachment בשם brief בתבנית EmailJS).
        // אם השליחה עם הקובץ נכשלת (למשל מגבלת גודל), שולחים בלעדיו כדי שהפנייה לא תאבד.
        try {
          await emailjs.send(cfg.serviceId, cfg.templateId, Object.assign({}, params, { brief: await readFile(file) }));
        } catch (attachErr) {
          console.warn('שליחה עם קובץ נכשלה, שולח בלי הקובץ:', attachErr);
          params.brief_name = file.name + ' (הקובץ לא צורף — לבקש מהלקוח לשלוח במייל)';
          await emailjs.send(cfg.serviceId, cfg.templateId, params);
        }
      } else {
        await emailjs.send(cfg.serviceId, cfg.templateId, params);
      }
      btn.innerHTML = '✓ נשלח בהצלחה!';
      btn.style.background = '#28c840';
      form.reset();
      showBrief();
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
      }, 3000);
    } catch (err) {
      console.error('שגיאה בשליחת הטופס:', err);
      btn.innerHTML = '✗ שגיאה — נסה שוב';
      btn.style.background = '#e23b3b';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
      }, 3500);
    }
  });
}

/* ── COUNTER ANIMATION ───────────────────────── */
function animateCounter(el) {
  const target = parseInt(el.textContent);
  const suffix = el.textContent.replace(/[0-9]/g, '');
  let current = 0;
  const step = target / 60;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current) + suffix;
    if (current >= target) clearInterval(timer);
  }, 16);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat__num').forEach(el => counterObserver.observe(el));

/* ── FLOATING "START A PROJECT" TAB (all pages except contact) ── */
(function () {
  if (/contact\.html$/i.test(location.pathname) || document.querySelector('.ombee-start-tab')) return;
  var css = document.createElement('style');
  css.textContent =
    '.ombee-start-tab{position:fixed;right:0;bottom:96px;z-index:9990;display:flex;align-items:center;gap:10px;' +
    'padding:12px 16px 12px 20px;border-radius:16px 0 0 16px;background:linear-gradient(135deg,#015CFD,#0141E7);color:#fff;' +
    'font-family:Assistant, sans-serif;font-size:15px;font-weight:800;line-height:1.15;text-decoration:none;' +
    'box-shadow:0 10px 30px rgba(1,92,253,.35);transition:padding .25s,box-shadow .25s,background .25s}' +
    '.ombee-start-tab:hover{padding-left:28px;background:linear-gradient(135deg,#0141E7,#00164D);box-shadow:0 14px 38px rgba(1,92,253,.45)}' +
    '.ombee-start-tab:focus-visible{outline:3px solid #009AFE;outline-offset:3px}' +
    '.ombee-start-tab svg{width:26px;height:26px;flex-shrink:0}' +
    '.ombee-start-tab span{display:block;text-align:right}' +
    'body:has(.mob-menu.open) .ombee-start-tab,body:has(.obee-chat-panel.open) .ombee-start-tab{opacity:0;pointer-events:none}' +
    '@media(max-width:600px){.ombee-start-tab{bottom:84px;font-size:13px;padding:10px 12px 10px 14px;gap:8px}.ombee-start-tab svg{width:22px;height:22px}}' +
    '@media print{.ombee-start-tab{display:none}}';
  document.head.appendChild(css);
  var a = document.createElement('a');
  a.href = 'contact.html';
  a.className = 'ombee-start-tab';
  a.setAttribute('aria-label', 'להתחיל פרויקט יחד — מעבר לדף יצירת קשר');
  a.innerHTML =
    '<span aria-hidden="true">להתחיל<br/>פרויקט יחד</span>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 20L15 9"/><path d="M17.5 2.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="currentColor"/>' +
    '<path d="M9 3.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="currentColor"/>' +
    '<path d="M19.5 12l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z" fill="currentColor"/></svg>';
  document.body.appendChild(a);
})();

/* ── MOBILE BOTTOM BAR: "להתחיל פרויקט יחד" + WhatsApp (replaces the side tab on phones) ── */
(function () {
  if (/contact\.html$/i.test(location.pathname) || document.querySelector('.ombee-mbar')) return;
  var css = document.createElement('style');
  css.textContent =
    '.ombee-mbar{display:none}' +
    '@media(max-width:600px){' +
      '.ombee-start-tab{display:none!important}' +
      '.ombee-mbar{position:fixed;left:0;right:0;bottom:0;z-index:9990;display:flex;align-items:center;gap:10px;' +
      'padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:rgba(255,255,255,.72);' +
      '-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);' +
      'border-top:1px solid rgba(1,92,253,.14);box-shadow:0 -8px 24px rgba(0,22,77,.08);' +
      'transform:translateY(115%);transition:transform .35s cubic-bezier(.22,1,.36,1)}' +
      '.ombee-mbar.is-on{transform:none}' +
      '.ombee-mbar__cta{flex:1 1 auto;height:50px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;' +
      'background:linear-gradient(135deg,#015CFD,#0141E7);color:#fff;font-family:Assistant, sans-serif;font-size:16px;font-weight:800;text-decoration:none;' +
      'box-shadow:0 8px 20px rgba(1,92,253,.3)}' +
      '.ombee-mbar__wa{flex:none;width:50px;height:50px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#25D366;color:#fff;box-shadow:0 8px 20px rgba(37,211,102,.3)}' +
      '.ombee-mbar__wa svg{width:26px;height:26px}' +
      '.ombee-mbar__cta:focus-visible,.ombee-mbar__wa:focus-visible{outline:3px solid #009AFE;outline-offset:2px}' +
      'body.has-mbar .obee-chat-btn{bottom:84px!important}body.has-mbar .obee-chat-hint{bottom:96px!important}' +
      'body.has-mbar .ombee-a11y-btn{bottom:84px!important}' +
      'body.has-mbar .obee-chat-panel{bottom:150px!important}' +
      'body.has-mbar footer{padding-bottom:76px}' +
    '}' +
    'body:has(.mob-menu.open) .ombee-mbar,body:has(.obee-chat-panel.open) .ombee-mbar,body:has(.ombee-cookie-banner:not(.hide)) .ombee-mbar{transform:translateY(115%)}' +
    '@media print{.ombee-mbar{display:none!important}}';
  document.head.appendChild(css);
  var bar = document.createElement('div');
  bar.className = 'ombee-mbar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'להתחיל פרויקט יחד');
  bar.innerHTML =
    '<a class="ombee-mbar__cta" href="contact.html">להתחיל פרויקט יחד</a>' +
    '<a class="ombee-mbar__wa" href="https://wa.me/972523777468" target="_blank" rel="noopener" aria-label="שליחת הודעה בוואטסאפ">' +
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.8 11.9 11.9 0 004.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 001.8-1.3 2.3 2.3 0 00.2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg></a>';
  document.body.appendChild(bar);
  var mq = window.matchMedia('(max-width:600px)');
  function update() {
    var on = mq.matches && window.scrollY > 320;
    bar.classList.toggle('is-on', on);
    document.body.classList.toggle('has-mbar', on);
  }
  window.addEventListener('scroll', update, { passive: true });
  (mq.addEventListener ? mq.addEventListener('change', update) : mq.addListener(update));
  update();
})();
