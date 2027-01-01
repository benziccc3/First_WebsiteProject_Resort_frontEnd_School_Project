/* ==========================================================
   TERRAZA DE SUKOL - MAIN SCRIPTS (section order follows index.html)
   ========================================================== */

/* ==========================================================
   HEADER: slideshow + navbar scrolled state
   ========================================================== */

/* ==========  HEADER: slideshow + navbar  ========== */
(function () {
  const slides   = document.querySelectorAll('.header-slides .slide');
  const dots     = document.querySelectorAll('.slide-dots button');
  const header   = document.querySelector('header');
  const navBar   = document.querySelector('.header-content');
  const PIC_TIME = 3900;          // 3.25 segundo kada picture
  let current = 0;
  let timer = null;

  function showSlide(i) {
    clearTimeout(timer);

    // alisin ang dating slide (at ihinto ang video kung video yun)
    const oldVideo = slides[current].querySelector('video');
    if (oldVideo) oldVideo.pause();
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');

    current = i;
    slides[current].classList.add('active');
    dots[current].classList.add('active');

    const video = slides[current].querySelector('video');
    if (video) {
      // video: hintayin matapos bago lumipat
      video.currentTime = 0;
      video.play().catch(nextSlide);
    } else {
      // picture: timer
      timer = setTimeout(nextSlide, PIC_TIME);
    }
  }

  function nextSlide() {
    showSlide((current + 1) % slides.length);   // pagkatapos ng 5, balik sa 1
  }

  // kapag natapos o nagka-error ang video, lipat na
  const vid = document.querySelector('.header-slides video');
  if (vid) {
    vid.addEventListener('ended', nextSlide);
    vid.addEventListener('error', nextSlide);
  }

  // pindot sa dots = lipat sa slide na yun
  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { showSlide(i); });
  });

  showSlide(0);

  /* navbar: lalabas ang kulay kapag nasa ilalim na ng header */
    function onScroll() {
    navBar.classList.toggle('scrolled', window.scrollY >= 90);
  }
  window.addEventListener('scroll', onScroll);
  window.addEventListener('resize', onScroll);
  onScroll();
})();

// Pantayin ang paragraph at Follow Us sa "Taal Lake & Volcano" (CSS sa mobile lang gagamit nito)
(function () {
  const text = document.querySelector('#top .hero-text');
  const h1 = text && text.querySelector('h1');
  if (!h1) return;

  function pantay() {
    const taal = h1.querySelector('span');
    if (taal && taal.offsetWidth) {
      text.style.setProperty('--taal-w', taal.offsetWidth + 'px');
    }
  }

  pantay();
  window.addEventListener('resize', pantay);
  document.fonts.ready.then(pantay);
  new MutationObserver(pantay).observe(h1, { childList: true }); // kapag nagpalit ng language
})();

/* ==========================================================
   NAVIGATION BAR: active link + tablet/mobile slide-out drawer
   ========================================================== */

/* ==========  ACTIVE LINK sa navbar  ========== */
(function () {
  const links = Array.from(document.querySelectorAll('.header-content nav a[href^="#"]'))
    .filter(function (a) { return a.getAttribute('href') !== '#top'; });   // walang active ang Home

  function setActive() {
    let current = null;
    let best = -Infinity;

    links.forEach(function (a) {
      const section = document.querySelector(a.getAttribute('href'));
      if (!section) return;
      const top = section.getBoundingClientRect().top;
      if (top <= 120 && top > best) { best = top; current = a; }
    });

    // pag nasa pinakababa na, Contact ang active
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
      current = links.find(function (a) { return a.getAttribute('href') === '#contact'; });
    }

    links.forEach(function (a) { a.classList.toggle('active', a === current); });
  }

  window.addEventListener('scroll', setActive);
  window.addEventListener('resize', setActive);
  setActive();
})();

/* ==========  NAVBAR: tablet / mobile slide-out drawer  ========== */
(function () {
  const navBar = document.querySelector('.header-content');
  const toggle = navBar ? navBar.querySelector('.nav-toggle') : null;
  const collapse = navBar ? navBar.querySelector('.nav-collapse') : null;
  if (!navBar || !toggle || !collapse) return;

  const drawerQuery = window.matchMedia('(max-width: 1140px)');
  const closeBtn = collapse.querySelector('.nav-drawer-close');

  function isOpen() {
    return navBar.classList.contains('is-nav-open');
  }

  function openDrawer() {
    navBar.classList.add('is-nav-open');
    document.body.classList.add('nav-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation menu');
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer(returnFocus) {
    if (!isOpen()) return;
    navBar.classList.remove('is-nav-open');
    document.body.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', function () {
    if (isOpen()) closeDrawer(true);
    else openDrawer();
  });

  navBar.addEventListener('click', function (event) {
    if (!(event.target instanceof Element) || !isOpen()) return;
    if (event.target.closest('.nav-toggle')) return;

    if (event.target.closest('.nav-scrim, .nav-drawer-close')) {
      closeDrawer(true);
      return;
    }

    if (event.target.closest('.nav-collapse a, .nav-inquire, .logo')) {
      closeDrawer(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      closeDrawer(true);
      return;
    }

    if (event.key !== 'Tab') return;
    const focusables = collapse.querySelectorAll('a[href], button:not([disabled])');
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function onBreakpointChange(event) {
    if (!event.matches) closeDrawer(false);
  }
  if (typeof drawerQuery.addEventListener === 'function') {
    drawerQuery.addEventListener('change', onBreakpointChange);
  } else if (typeof drawerQuery.addListener === 'function') {
    drawerQuery.addListener(onBreakpointChange);
  }
})();

/* ==========================================================
   HERO CARDS: isa-isang lilitaw
   ========================================================== */

/* ===== HERO CARDS: isa-isang lilitaw ===== */
(function () {
  const section = document.querySelector('.hc');
  if (!section || !('IntersectionObserver' in window)) return;
  section.classList.add('hc-anim');
  const cards = section.querySelectorAll('.hc-card');
  const observer = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    cards.forEach(function (card) { card.classList.add('show'); });
    observer.disconnect();
  }, { threshold: 0.35 });
  observer.observe(section.querySelector('.hc-grid'));
})();

/* ==========================================================
   ABOUT US: lilitaw kapag na-scroll
   ========================================================== */

/* ===== ABOUT US: lilitaw kapag na-scroll ===== */
(function () {
  const about = document.querySelector('.ab');
  if (!about || !('IntersectionObserver' in window)) return;
  about.classList.add('ab-anim');

  const watcher = new IntersectionObserver(function (entries) {
    let order = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = (order++ * 0.15) + 's';   // sunod-sunod
      e.target.classList.add('show');
      watcher.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });

  const items = about.querySelectorAll('.ab-rv');
  const WHEEL_NOTCH_PX = 100;
  const GATE_NOTCHES = 1;   // isang notch (1 scroll) lang bago mag-animate ang About

  function startWatching() {
    items.forEach(function (el) { watcher.observe(el); });
  }

  // Sa mobile, 3/4 na lang ang header kaya kita agad ang background ng About.
  // Isang scroll notch lang muna bago mag-animate ang laman ng About.
  if (window.scrollY >= WHEEL_NOTCH_PX * GATE_NOTCHES) {
    startWatching();
    return;
  }

  function onGateScroll() {
    if (window.scrollY < WHEEL_NOTCH_PX * GATE_NOTCHES) return;
    window.removeEventListener('scroll', onGateScroll);
    startWatching();
  }
  window.addEventListener('scroll', onGateScroll, { passive: true });
})();

/* ==========================================================
   ROOMS & COTTAGES: lilitaw habang nag-i-scroll
   ========================================================== */

/* ===== ROOMS: lilitaw habang nag-i-scroll ===== */
(function () {
  const rooms = document.querySelector('.rc');
  if (!rooms || !('IntersectionObserver' in window)) return;
  rooms.classList.add('rc-anim');

  const watcher = new IntersectionObserver(function (entries) {
    let order = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = (order++ * 0.18) + 's';
      e.target.classList.add('show');
      watcher.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  rooms.querySelectorAll('.rc-rv').forEach(function (el) { watcher.observe(el); });
})();

/* ==========================================================
   AMENITIES: scroll reveal + expandable cards
   ========================================================== */

/* ===== AMENITIES: lilitaw kapag na-scroll + expandable horizontal cards ===== */
(function () {
  const section = document.querySelector('.am');
  if (!section) return;

  // Scroll reveal: heading + cards (staggered sa CSS gamit ang --am-i)
  if ('IntersectionObserver' in window) {
    section.classList.add('am-anim');
    const watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('show');
        watcher.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });

    section.querySelectorAll('.am-rv').forEach(function (el) { watcher.observe(el); });
  }

  // Expandable cards: isa lang ang bukas (active) sa isang pagkakataon
  const cards = Array.from(section.querySelectorAll('.am-card'));
  if (!cards.length) return;

  cards.forEach(function (card) {
    const toggle = card.querySelector('.am-card__toggle');
    if (!toggle) return;

    toggle.addEventListener('click', function () {
      if (card.classList.contains('is-active')) return;

      cards.forEach(function (c) {
        const active = c === card;
        c.classList.toggle('is-active', active);
        const btn = c.querySelector('.am-card__toggle');
        if (btn) btn.setAttribute('aria-expanded', active ? 'true' : 'false');
      });
    });
  });
})();

/* ==========================================================
   LOGO MARQUEE: smooth slow on hover (no jump/reset)
   ========================================================== */

/* ==========================================================
   LOGO MARQUEE: Smooth Slow on Hover (No Jump/Reset)
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector(".marquee-track");
  const wrapper = document.querySelector(".marquee-wrapper");

  if (!track || !wrapper) return;

  // >>> PALITAN ANG DALAWANG BILIS NA ITO KUNG GUSTO <<<
  const NORMAL_SPEED = 76;   // normal (segundo)
  const HOVER_SPEED  = 240;  // hover (mas mataas = mas mabagal)

  // Alisin ang CSS animation para JS lang ang may kontrol
  track.style.animation = "none";

  // Kunin ang kabuuang lapad ng isang group (kalahati ng track)
  const totalWidth = () => track.scrollWidth / 2;

  // Gumawa ng bagong animation mula sa kasalukuyang progress
  let anim = null;
  let currentProgress = 0; // 0 to 1 (kung saan na sa loop)

  function play(remainingDuration) {
    // Itigil ang lumang animation (pero naka-save na ang progress)
    if (anim) anim.cancel();

    const width = totalWidth();
    const startX = -currentProgress * width;

    // Keyframes: mula sa kasalukuyang posisyon hanggang dulo ng isang loop
    anim = track.animate(
      [
        { transform: `translate3d(${startX}px, 0, 0)` },
        { transform: `translate3d(-${width}px, 0, 0)` }
      ],
      {
        duration: remainingDuration * 1000,
        easing: "linear",
        fill: "forwards"
      }
    );

    // Kapag natapos ang loop, ulitin mula 0 (seamless dahil 2 groups)
    anim.onfinish = () => {
      currentProgress = 0;
      play(NORMAL_SPEED * (isHover ? HOVER_SPEED / NORMAL_SPEED : 1));
    };
  }

  let isHover = false;

  // Simulan sa normal speed
  currentProgress = 0;
  play(NORMAL_SPEED);

  // Kapag hover: i-save ang progress, tapos magpatuloy sa mas mabagal na bilis
  wrapper.addEventListener("mouseenter", () => {
    if (isHover) return;
    isHover = true;

    // Kunin ang kasalukuyang progress mula sa animation
    if (anim && anim.currentTime !== null) {
      const elapsed = anim.currentTime / 1000; // seconds
      const duration = anim.effect.getTiming().duration / 1000;
      const ratio = Math.min(elapsed / duration, 1);
      // Dahil ang animation ay mula startX papuntang -width, i-convert sa progress
      currentProgress = currentProgress + ratio * (1 - currentProgress);
    }

    // Itigil, tapos magpatuloy sa HOVER_SPEED mula sa kasalukuyang posisyon
    if (anim) anim.cancel();
    const width = totalWidth();
    const startX = -currentProgress * width;
    const remaining = (1 - currentProgress) * HOVER_SPEED;

    anim = track.animate(
      [
        { transform: `translate3d(${startX}px, 0, 0)` },
        { transform: `translate3d(-${width}px, 0, 0)` }
      ],
      {
        duration: remaining * 1000,
        easing: "linear",
        fill: "forwards"
      }
    );

    anim.onfinish = () => {
      currentProgress = 0;
      play(HOVER_SPEED);
    };
  });

  // Kapag tinanggal ang cursor: ituloy sa NORMAL_SPEED mula sa kasalukuyang posisyon
  wrapper.addEventListener("mouseleave", () => {
    if (!isHover) return;
    isHover = false;

    if (anim && anim.currentTime !== null) {
      const elapsed = anim.currentTime / 1000;
      const duration = anim.effect.getTiming().duration / 1000;
      const ratio = Math.min(elapsed / duration, 1);
      currentProgress = currentProgress + ratio * (1 - currentProgress);
    }

    if (anim) anim.cancel();
    const width = totalWidth();
    const startX = -currentProgress * width;
    const remaining = (1 - currentProgress) * NORMAL_SPEED;

    anim = track.animate(
      [
        { transform: `translate3d(${startX}px, 0, 0)` },
        { transform: `translate3d(-${width}px, 0, 0)` }
      ],
      {
        duration: remaining * 1000,
        easing: "linear",
        fill: "forwards"
      }
    );

    anim.onfinish = () => {
      currentProgress = 0;
      play(NORMAL_SPEED);
    };
  });
});

/* ==========================================================
   REVIEW POP-UP
   ========================================================== */

/* ===== REVIEW POP-UP ===== */
(function () {
  const FIRST_DELAY = 20000;   // 20 segundo bago lumabas ang una (palitan ng 3000 para mabilis i-test)
  const GAP_DELAY   = 22000;   // 22 segundo bago ang susunod

  // >>> ILAGAY DITO ANG MISMONG LINK NG BAWAT REVIEW SA GOOGLE MAPS <<<
  const FALLBACK = 'https://www.google.com/maps/place/Terraza+De+Sukol/';
  const reviews = [
    { name: 'Amaley Chavez',   date: '2026-09-22', rating: 5,
      text: 'Our wedding was held here last June 8, 2026, was perfect. The view, how the management entertained us as we have stayed 3d2n. Napakadaling kausap ng OM as well as the other staff. Looking forward to holding again our future occasions.',
      link: 'https://maps.app.goo.gl/2N24717Zv9CDhdYY7' },
    { name: 'Rodirico Williams', date: '2024-12-22', rating: 5,
      text: 'A place out of the busy Manila traffic. Spectacular view of Mount Taal...breathtaking scenery of the batangas area. A place so good and quiet. You\u2019ll get a good nights rest only the crickets and the bamboo trees that are rustling by the wind will be your only noise.',
      link: 'https://maps.app.goo.gl/YNvJm9DmarDG3Ly99' },
    { name: 'Doods Dayto',     date: '2024-12-22', rating: 5,
      text: 'Excellent view. Place has a beautiful infinity pool with great Taal lake and volcano view. Lush greenery and mini forest at the back. Well developed with many options for activity. With day tour options. Great for staycation and family outing!',
      link: 'https://maps.app.goo.gl/xkuqJ9EFA45ZJDsk8' },
    { name: 'Gary Samson', date: '2024-01-21', rating: 5,
      text: 'Stunning resort! Relaxing and not crowded. Kid friendly place at they also accept pets. Just bring your own food and drinks. Courteous and kind staff.\nPS;\nPlease add shower and dressing rooms.',
      link: 'https://maps.app.goo.gl/E6r9jtWMF7yCvr6F8' },
    { name: 'Pifo', date: '2025-05-14', rating: 5,
      text: 'Beautiful view, didn\'t get to take better photos since I got distracted by the beauty of it, absolutely breathtaking',
      link: 'https://maps.app.goo.gl/Mrj977LL3xx3dhmc6' },
    { name: 'Elliry Evangelista', date: '2024-01-04', rating: 5,
      text: 'If you are looking for a relaxing place away from the city, this place is for you. The view of Taal Volcano and lake is beautiful, the air is fresh and the weather is cool. The place has a lot of potential. Good luck to your business.',
      link: 'https://maps.app.goo.gl/e9ov5ZS9ZbpY2tfH8' }
  ];

  // Random na pagkakasunod-sunod ng reviews sa bawat page load
  for (let i = reviews.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [reviews[i], reviews[j]] = [reviews[j], reviews[i]];
  }


// kinukwenta ang "ilang araw/buwan/taon na"
function timeAgo(dateStr) {
  const then = new Date(dateStr), now = new Date();
  let months = (now.getFullYear() - then.getFullYear()) * 12 + (now.getMonth() - then.getMonth());
  if (now.getDate() < then.getDate()) months--;
  if (months >= 12) { const y = Math.floor(months / 12); return y === 1 ? 'a year ago' : y + ' years ago'; }
  if (months >= 1) return months === 1 ? 'a month ago' : months + ' months ago';
  const days = Math.floor((now - then) / 86400000);
  if (days >= 7) { const w = Math.floor(days / 7); return w === 1 ? 'a week ago' : w + ' weeks ago'; }
  return days <= 0 ? 'today' : (days === 1 ? 'yesterday' : days + ' days ago');
}


  const pop = document.getElementById('rv-pop');
  if (!pop) return;
  const closeBtn = document.getElementById('rv-close');
  const ring = pop.querySelector('.rv-ring-fg');
  const starsEl = pop.querySelector('.rv-stars');
  const KEY = 'tds-review-dismissed';

  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  let index = 0;
  let timer = null;

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(show, ms);
  }

  function show() {
    const r = reviews[index];
    document.getElementById('rv-name').textContent = r.name;
    document.getElementById('rv-time').textContent = timeAgo(r.date);
    document.getElementById('rv-text').textContent = '\u201C' + r.text + '\u201D';
    if (starsEl) {
      const rating = Math.max(0, Math.min(5, Number(r.rating) || 5));
      starsEl.textContent = '\u2605'.repeat(rating) + '\u2606'.repeat(5 - rating);
      starsEl.setAttribute('aria-label', rating + ' out of 5 stars');
    }
    document.getElementById('rv-more').href = r.link;
    pop.classList.add('show');
  }

  function hide() { pop.classList.remove('show'); }

  // natapos ang 5 segundo: itago, tapos 40 segundo ulit para sa susunod
  ring.addEventListener('animationend', function () {
    hide();
    index = (index + 1) % reviews.length;
    schedule(GAP_DELAY);
  });

  // pinindot ang X: hindi na lalabas ulit
  closeBtn.addEventListener('click', function () {
    clearTimeout(timer);
    hide();
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  });

  schedule(FIRST_DELAY);
})();

/* ==========================================================
   FLOATING FAQ: bukas at sara
   ========================================================== */

/* ===== FLOATING FAQ: bukas at sara ===== */
(function () {
  const fab    = document.getElementById('faq-fab');
  const panel  = document.getElementById('faq-panel');
  const about  = document.getElementById('about_us');
  if (!fab || !panel) return;

  const minBtn = panel.querySelector('.faq-min');
  const APPEAR_TIME = 1500;
  const ABOUT_LINE = 120;
  const WHEEL_NOTCH_PX = 100;
  const DESKTOP_SHOW_NOTCHES = 4;
  const desktopQuery = window.matchMedia('(min-width: 1141px)');
  let appearTimer = null;
  let inAbout = null;

  function setOpen(open) {
    if (open) {
      clearTimeout(appearTimer);
      fab.classList.remove('is-appearing');
    }
    panel.classList.toggle('is-open', open);
    panel.inert = !open;
    fab.classList.toggle('is-hidden', open);
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function fadeFabIn() {
    clearTimeout(appearTimer);
    fab.classList.remove('is-at-top', 'is-appearing');
    if (panel.classList.contains('is-open')) return;
    void fab.offsetWidth;
    fab.classList.add('is-appearing');
    appearTimer = setTimeout(function () {
      fab.classList.remove('is-appearing');
    }, APPEAR_TIME);
  }

  function hideFab() {
    clearTimeout(appearTimer);
    fab.classList.remove('is-appearing');
    fab.classList.add('is-at-top');
  }

  function syncAboutVisibility(force) {
    if (!about) return;
    const reachedTrigger = desktopQuery.matches
      ? window.scrollY >= WHEEL_NOTCH_PX * DESKTOP_SHOW_NOTCHES
      : about.getBoundingClientRect().top <= ABOUT_LINE;
    if (!force && reachedTrigger === inAbout) return;
    if (!reachedTrigger) {
      inAbout = false;
      hideFab();
      return;
    }
    if (inAbout === true) return;
    inAbout = true;
    fadeFabIn();
  }

  fab.addEventListener('click', function () {
    setOpen(true);
    minBtn.focus({ preventScroll: true });
  });

  function close() {
    setOpen(false);
    syncAboutVisibility(true);
    if (fab.classList.contains('is-at-top')) return;
    // hintayin munang lumitaw ulit ang button bago i-focus
    setTimeout(function () {
      if (!fab.classList.contains('is-at-top')) fab.focus({ preventScroll: true });
    }, 50);
  }

  minBtn.addEventListener('click', close);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) close();
  });

  if (about) {
    window.addEventListener('scroll', function () { syncAboutVisibility(false); }, { passive: true });
    window.addEventListener('resize', function () { syncAboutVisibility(false); });
    syncAboutVisibility(false);
  } else {
    fab.classList.remove('is-at-top');
  }
})();

/* ==========================================================
   COMMENTED OUT (HINDI NA GINAGAMIT) - lumang 3D gallery
   ========================================================== */

// /* ===== GALLERY: 3D coverflow ===== */
// (function () {
//   const gallery = document.querySelector('.gl');
//   if (!gallery) return;

//   const DELAY = 4000;   // bilis ng auto-slide (milliseconds)
//   const G = 'image/gallery_navigstionVar/';
//   const R = 'image_V2/Cottages_Picture/overnight_stay_packages/';

//   // >>> DITO KA MAGDADAGDAG NG PICTURE. Ang unang picture ang cover ng card. <<<
//   const categories = [
//     { name: 'Weddings', text: 'Say “I do” with Taal as your backdrop.',
//       photos: [G + 'picctree.jpg'] },
//     { name: 'Birthdays', text: 'Celebrate another year with family and friends.',
//       photos: [G + 'piiiiic01.jpg'] },
//     { name: 'Sunset View', text: 'Golden hour over the lake.',
//       photos: [G + 'home_02.jpg'] },
//     { name: 'Infinity Pool', text: 'Swim with a view of the volcano.',
//       photos: [G + 'piccc01.jpg', G + 'picc4.jpg', G + 'Picture.jpg'] },
//     { name: 'Rooms', text: 'Comfortable stays for every group size.',
//       photos: [R + 'family_room.png', R + 'group_room.png', R + 'couple_room.png'] },
//     { name: 'Reunions & Gatherings', text: 'Room for the whole barkada and family.',
//       photos: [G + 'picctree.jpg', G + 'piiiiic01.jpg'] }
//   ];

//   const track = gallery.querySelector('.gl-track');
//   const modal = document.querySelector('.gl-modal');
//   const grid = modal.querySelector('.gl-grid');
//   let current = 0, timer = null;

//   const cards = categories.map(function (c, i) {
//     const card = document.createElement('article');
//     card.className = 'gl-card';
//     card.innerHTML = '<img src="' + c.photos[0] + '" alt="' + c.name + '">' +
//       '<h3>' + c.name + '</h3><p>' + c.text + '</p>' +
//       '<button type="button" class="gl-btn">View Gallery</button>';
//     card.addEventListener('click', function (e) {
//       if (i !== current) { go(i); return; }          // gilid: igitna muna
//       if (e.target.closest('.gl-btn')) open(c);
//     });
//     track.appendChild(card);
//     return card;
//   });

//   function render() {
//     const n = cards.length;
//     const step = Math.min(370, window.innerWidth * 0.7);
//     cards.forEach(function (card, i) {
//       let d = (i - current + n) % n;
//       if (d > n / 2) d -= n;                          // para paikot (loop)
//       const far = Math.abs(d);
//       card.style.transform = 'translateX(' + d * step + 'px) translateZ(' + (far ? -60 : 0) +
//         'px) rotateY(' + (-Math.sign(d) * 35) + 'deg)';
//       card.style.opacity = far > 1 ? 0 : 1;
//       card.style.filter = far ? 'brightness(.8)' : 'none';
//       card.style.zIndex = 10 - far;
//       card.style.pointerEvents = far > 1 ? 'none' : 'auto';
//       card.inert = far > 1;
//       card.querySelector('.gl-btn').tabIndex = far ? -1 : 0;
//     });
//   }

//   function go(i) {
//     current = (i + cards.length) % cards.length;
//     render();
//     play();
//   }

//   function stop() { clearInterval(timer); }
//   function play() {
//     stop();
//     if (!modal.hidden || gallery.matches(':hover') ||
//         matchMedia('(prefers-reduced-motion: reduce)').matches) return;
//     timer = setInterval(function () { go(current + 1); }, DELAY);
//   }

//     function open(c) {
//     window.location.href = 'gallery.html#' + encodeURIComponent(c.name);
//   }

//   gallery.querySelector('.gl-prev').addEventListener('click', function () { go(current - 1); });
//   gallery.querySelector('.gl-next').addEventListener('click', function () { go(current + 1); });
//   gallery.addEventListener('mouseenter', stop);
//   gallery.addEventListener('mouseleave', play);
//   modal.querySelector('.gl-close').addEventListener('click', function () { modal.hidden = true; play(); });

//   // swipe sa phone
//   let startX = 0;
//   track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
//   track.addEventListener('touchend', function (e) {
//     const dx = e.changedTouches[0].clientX - startX;
//     if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
//   });

//   window.addEventListener('resize', render);
//   render();
//   play();
// })();

// /* ===== GALLERY TITLE: lilitaw pag na-scroll ===== */
// (function () {
//   const gl = document.querySelector('.gl');
//   if (!gl || !('IntersectionObserver' in window)) return;
//   gl.classList.add('gl-anim');

//   new IntersectionObserver(function (entries, watcher) {
//     if (!entries[0].isIntersecting) return;
//     gl.classList.add('show');
//     watcher.disconnect();
//   }, { threshold: 0.3 }).observe(gl);
// })();
