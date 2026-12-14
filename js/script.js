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