/* ==========  HEADER: slideshow + navbar  ========== */
(function () {
  const slides   = document.querySelectorAll('.header-slides .slide');
  const dots     = document.querySelectorAll('.slide-dots button');
  const header   = document.querySelector('header');
  const navBar   = document.querySelector('.header-content');
  const PIC_TIME = 3250;          // 3.25 segundo kada picture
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
    const limit = header.offsetHeight - navBar.offsetHeight;
    navBar.classList.toggle('scrolled', window.scrollY >= limit);
  }
  window.addEventListener('scroll', onScroll);
  window.addEventListener('resize', onScroll);
  onScroll();
})();