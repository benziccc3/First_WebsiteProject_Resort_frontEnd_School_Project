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