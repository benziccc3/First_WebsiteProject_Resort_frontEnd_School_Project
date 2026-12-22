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

/* ==========  ACTIVE LINK sa navbar  ========== */
(function () {
  const links = Array.from(document.querySelectorAll('.header-content nav a'))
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




/* ==========  ACTIVE LINK sa navbar  ========== */
(function () {
  const links = Array.from(document.querySelectorAll('.header-content nav a'))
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

  about.querySelectorAll('.ab-rv').forEach(function (el) { watcher.observe(el); });
})();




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




/* ===== REVIEW POP-UP ===== */
(function () {
  const FIRST_DELAY = 40000;   // 40 segundo bago lumabas ang una (palitan ng 3000 para mabilis i-test)
  const GAP_DELAY   = 40000;   // 40 segundo bago ang susunod

  // >>> ILAGAY DITO ANG MISMONG LINK NG BAWAT REVIEW SA GOOGLE MAPS <<<
  const FALLBACK = 'https://www.google.com/maps/place/Terraza+De+Sukol/';
  const reviews = [
    { name: 'Amaley Chavez',   date: '2026-09-22',
      text: 'Our wedding was held here last June 8, 2026, was perfect. The view, how the management entertained us as we have stayed 3d2n. Napakadaling kausap ng OM as well as the other staff. Looking forward to holding again our future occasions.',
      link: 'https://maps.app.goo.gl/2N24717Zv9CDhdYY7' },
    { name: 'Rodirico Williams', date: '2024-12-22',
      text: 'A place out of the busy Manila traffic. Spectacular view of Mount Taal...breathtaking scenery of the batangas area. A place so good and quiet. You\u2019ll get a good nights rest only the crickets and the bamboo trees that are rustling by the wind will be your only noise.',
      link: 'https://maps.app.goo.gl/YNvJm9DmarDG3Ly99' },
    { name: 'Doods Dayto',     date: '2024-12-22',
      text: 'Excellent view. Place has a beautiful infinity pool with great Taal lake and volcano view. Lush greenery and mini forest at the back. Well developed with many options for activity. With day tour options. Great for staycation and family outing!',
      link: 'https://maps.app.goo.gl/xkuqJ9EFA45ZJDsk8' }
  ];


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