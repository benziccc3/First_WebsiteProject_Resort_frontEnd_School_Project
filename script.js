/* ==========================================================
   Terraza de Sukol - PHASE 4 (JavaScript)
   File: script.js  (linked at the bottom of index.html)
 
   Features:
     1. Dark mode (dark green theme, remembered after refresh)
     2. Hamburger menu (right side, side drawer, all screen sizes)
     3. Back-to-top button
     4. Gallery carousel (changes every 2.5 seconds, loops)
     5. Reservation inquiry form (validation + estimated rate)
 
   Pure JavaScript only: no HTML written inside this file,
   no inline JavaScript, no libraries. All new elements are
   created with the DOM (document.createElement).
   ========================================================== */
 
'use strict';
 
/* ==========================================================
   START: everything runs after the page is fully loaded
   ========================================================== */
document.addEventListener('DOMContentLoaded', function () {
  setupDarkMode();        // must run first so its button sits BEFORE the hamburger
  setupHamburgerMenu();
  setupBackToTop();
  setupGalleryCarousel();
  setupInquiryForm();
});
 
 
/* ==========================================================
   HELPERS
   ========================================================== */
 
/* Create an element with an optional class name and text */
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text) {
    el.textContent = text;
  }
  return el;
}
 
/* One fixed bar (top right) that holds the dark mode button and the hamburger.
   It is created only once, then reused. */
let controlsBar = null;
 
function getControlsBar() {
  if (!controlsBar) {
    controlsBar = createEl('div', 'top-controls');
    document.body.appendChild(controlsBar);
  }
  return controlsBar;
}
 
 
/* ==========================================================
   1. DARK MODE
   - adds / removes the class "dark-mode" on the <html> tag
   - the colors themselves are in the PHASE 4 block of style.css
   - the choice is saved in localStorage so it stays after refresh
   ========================================================== */
const THEME_KEY = 'tds-theme';
 
function setupDarkMode() {
  const root = document.documentElement;


  
    /* CHANGED: the dark mode button is now a sliding switch.
     Before: createEl('button', 'control-btn dark-toggle') with an emoji inside. */
  const toggle = createEl('button', 'theme-switch');
  toggle.type = 'button';
  toggle.setAttribute('role', 'switch');                       // NEW: tells screen readers it is a switch
  toggle.setAttribute('aria-label', 'Dark mode');              // NEW: fixed label (the state is in aria-checked)
  toggle.appendChild(createEl('span', 'theme-switch-knob'));   // NEW: the round knob that slides

  /* Apply the theme and update the switch */
  function applyTheme(isDark) {
    root.classList.toggle('dark-mode', isDark);
    /* REMOVED: the emoji line (toggle.textContent = ...) because it would delete the knob.
       The CSS moves the knob using aria-checked. */
    toggle.setAttribute('aria-checked', String(isDark));       // CHANGED: was aria-pressed
  }





 
  /* Load the saved choice (localStorage can fail in private mode, so try/catch) */
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch (error) {
    saved = null;
  }
  applyTheme(saved === 'dark');
 
  /* Click event: switch theme and save it */
  toggle.addEventListener('click', function () {
    const nowDark = !root.classList.contains('dark-mode');
    applyTheme(nowDark);
    try {
      localStorage.setItem(THEME_KEY, nowDark ? 'dark' : 'light');
    } catch (error) {
      /* saving is optional, ignore the error */
    }
  });
 
  getControlsBar().appendChild(toggle);
}
 
 
/* ==========================================================
   2. HAMBURGER MENU (side drawer, on the right)
   - the links are copied from the existing <nav> in the header,
     so the HTML does not need to change
   - the original header nav is hidden by the PHASE 4 CSS block
   - closes by: X button, clicking outside, pressing Esc,
     or clicking a link
   ========================================================== */
function setupHamburgerMenu() {
  const sourceLinks = document.querySelectorAll('.header-content nav a');
  if (sourceLinks.length === 0) {
    return; // no navigation found, nothing to build
  }
 
  /* --- hamburger button (three lines) --- */
  const menuBtn = createEl('button', 'control-btn hamburger');
  menuBtn.type = 'button';
  menuBtn.setAttribute('aria-label', 'Open menu');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-controls', 'side-menu');
  for (let i = 0; i < 3; i++) {
    menuBtn.appendChild(createEl('span', 'bar'));
  }
 
  /* --- dark background behind the drawer --- */
  const overlay = createEl('div', 'menu-overlay');
 
  /* --- the drawer itself --- */
  const drawer = createEl('nav', 'side-menu');
  drawer.id = 'side-menu';
  drawer.setAttribute('aria-label', 'Main menu');
  drawer.setAttribute('aria-hidden', 'true');
 
  const top = createEl('div', 'side-menu-top');
  top.appendChild(createEl('span', 'side-menu-title', 'Terraza de Sukol'));
 
  const closeBtn = createEl('button', 'side-menu-close', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close menu');
  top.appendChild(closeBtn);
 
  /* --- list of links, copied from the header navigation --- */
  const list = createEl('ul', 'side-menu-list');
  sourceLinks.forEach(function (link) {
    const item = createEl('li');
    const anchor = createEl('a', '', link.textContent.trim());
    anchor.href = link.getAttribute('href');
    item.appendChild(anchor);
    list.appendChild(item);
  });
 
  drawer.appendChild(top);
  drawer.appendChild(list);
 
  /* --- open / close functions --- */
  function openMenu() {
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.classList.add('menu-open');   // stops the page behind from scrolling
    menuBtn.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  }
 
  function closeMenu(returnFocus) {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    if (returnFocus) {
      menuBtn.focus();
    }
  }
 
  /* --- events --- */
  menuBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', function () { closeMenu(true); });
  overlay.addEventListener('click', function () { closeMenu(true); });
 
  list.addEventListener('click', function (event) {
    if (event.target.tagName === 'A') {
      closeMenu(false);   // the page then scrolls to the section
    }
  });
 
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && drawer.classList.contains('open')) {
      closeMenu(true);
    }
  });
 
  getControlsBar().appendChild(menuBtn);
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);
}
 
 
/* ==========================================================
   3. BACK-TO-TOP BUTTON
   - appears after scrolling down 400px
   - click: scrolls up to the top of the page
   ========================================================== */
function setupBackToTop() {
  const btn = createEl('button', 'back-to-top', '↑');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(btn);
 
  function updateVisibility() {
    btn.classList.toggle('show', window.scrollY > 400);
  }
 
  window.addEventListener('scroll', updateVisibility);
  updateVisibility();
 
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
 
 
/* ==========================================================
   4. GALLERY CAROUSEL
   - takes the 6 images already inside #gallery and puts them in a slider
   - changes picture every 2.5 seconds
   - loops: 1 2 3 4 5 6 1 2 3 4 5 6 1 ...
   - pauses while the mouse is on it; has arrows and dots
   ========================================================== */
const SLIDE_DELAY = 2500;   // 2.5 seconds
 
function setupGalleryCarousel() {
  const gallery = document.getElementById('gallery');
  if (!gallery) {
    return;
  }
 
  const images = Array.from(gallery.querySelectorAll('img'));
  if (images.length < 2) {
    return;   // a carousel needs at least 2 pictures
  }
 
  const wrapper = createEl('div', 'gallery-carousel');
  const prevBtn = createEl('button', 'carousel-btn carousel-prev', '‹');
  const nextBtn = createEl('button', 'carousel-btn carousel-next', '›');
  const dotsBox = createEl('div', 'carousel-dots');
  prevBtn.type = 'button';
  nextBtn.type = 'button';
  prevBtn.setAttribute('aria-label', 'Previous picture');
  nextBtn.setAttribute('aria-label', 'Next picture');
 
  let current = 0;
  let timerId = null;
  const dots = [];
 
  /* Move each picture into the wrapper and make one dot for each */
  images.forEach(function (img, index) {
    wrapper.appendChild(img);
 
    const dot = createEl('button', 'carousel-dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show picture ' + (index + 1));
    dot.addEventListener('click', function () {
      showSlide(index);
      restartTimer();
    });
    dots.push(dot);
    dotsBox.appendChild(dot);
  });
 
  wrapper.appendChild(prevBtn);
  wrapper.appendChild(nextBtn);
  wrapper.appendChild(dotsBox);
  gallery.appendChild(wrapper);
 
  /* Show one picture. The % (modulo) makes it loop:
     after the last picture it goes back to the first. */
  function showSlide(index) {
    current = (index + images.length) % images.length;
    images.forEach(function (img, i) {
      img.classList.toggle('active', i === current);
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === current);
    });
  }
 
  function startTimer() {
    timerId = setInterval(function () {
      showSlide(current + 1);
    }, SLIDE_DELAY);
  }
 
  function stopTimer() {
    clearInterval(timerId);
  }
 
  function restartTimer() {
    stopTimer();
    startTimer();
  }
 
  /* Events */
  nextBtn.addEventListener('click', function () {
    showSlide(current + 1);
    restartTimer();
  });
 
  prevBtn.addEventListener('click', function () {
    showSlide(current - 1);
    restartTimer();
  });
 
  wrapper.addEventListener('mouseenter', stopTimer);
  wrapper.addEventListener('mouseleave', startTimer);
 
  showSlide(0);
  startTimer();
}
 
 
/* ==========================================================
   5. RESERVATION INQUIRY FORM
   - works only when the form from the commented HTML snippet
     is added to index.html (if it is not there, this part
     does nothing and the rest of the site still works)
   - client-side validation only (no backend yet)
   ========================================================== */
 
/* Data (array of objects): rates copied from the Rooms and Cottages section */
const ROOMS = [
  { id: 'family', group: 'Overnight Packages', name: 'Family Room',  price: 1000, perPax: true,  minPax: 10, maxPax: 15 },
  { id: 'group',  group: 'Overnight Packages', name: 'Group Room',   price: 800,  perPax: true,  minPax: 4,  maxPax: 8 },
  { id: 'couple', group: 'Overnight Packages', name: 'Couple Room',  price: 2500, perPax: false, minPax: 2,  maxPax: 4 },
  { id: 'cabana', group: 'Cottages',           name: 'Cabana',       price: 1500, perPax: false, minPax: 1,  maxPax: null },
  { id: 'bigkubo', group: 'Cottages',          name: 'Big Kubo',     price: 1300, perPax: false, minPax: 1,  maxPax: null },
  { id: 'smallkubo', group: 'Cottages',        name: 'Small Kubo',   price: 700,  perPax: false, minPax: 1,  maxPax: null },
  { id: 'niyog',  group: 'Cottages',           name: 'Niyog',        price: 300,  perPax: false, minPax: 1,  maxPax: null }
];
 
const MESSAGE_LIMIT = 200;
 
/* Find a room by its id */
function findRoom(id) {
  return ROOMS.find(function (room) {
    return room.id === id;
  });
}
 
/* 1500 -> "₱1,500" */
function formatPeso(amount) {
  return '₱' + amount.toLocaleString('en-PH');
}
 
/* Today as YYYY-MM-DD (local time), used for the date field */
function getTodayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return now.getFullYear() + '-' + month + '-' + day;
}
 
function setupInquiryForm() {
  const form = document.getElementById('inquiry-form');
  if (!form) {
    return;   // the form is not in the HTML yet
  }
 
  const nameInput = document.getElementById('inq-name');
  const emailInput = document.getElementById('inq-email');
  const phoneInput = document.getElementById('inq-phone');
  const roomSelect = document.getElementById('inq-room');
  const guestsInput = document.getElementById('inq-guests');
  const dateInput = document.getElementById('inq-date');
  const messageInput = document.getElementById('inq-message');
  const estimate = document.getElementById('inquiry-estimate');
  const status = document.getElementById('inquiry-status');
 
  if (!nameInput || !emailInput || !phoneInput || !roomSelect ||
      !guestsInput || !dateInput || !messageInput || !estimate || !status) {
    return;   // something from the snippet is missing
  }
 
  /* ----- fill the room dropdown from the ROOMS array ----- */
  let currentGroup = null;
  let groupEl = null;
  ROOMS.forEach(function (room) {
    if (room.group !== currentGroup) {
      currentGroup = room.group;
      groupEl = document.createElement('optgroup');
      groupEl.label = room.group;
      roomSelect.appendChild(groupEl);
    }
    const option = document.createElement('option');
    option.value = room.id;
    option.textContent = room.name + ' - ' + formatPeso(room.price) + (room.perPax ? ' / pax' : '');
    groupEl.appendChild(option);
  });
 
  /* ----- small setup for the date and message fields ----- */
  dateInput.min = getTodayString();          // cannot pick a past date
  messageInput.maxLength = MESSAGE_LIMIT;
 
  const counter = createEl('small', 'char-counter', '0 / ' + MESSAGE_LIMIT);
  messageInput.insertAdjacentElement('afterend', counter);
 
  /* ----- validation rules: one rule for each required field ----- */
  const rules = [
    {
      field: nameInput,
      check: function (value) {
        if (!value) { return 'Please enter your full name.'; }
        if (!/^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(value)) {
          return 'Use letters only (2 to 60 characters).';
        }
        return '';
      }
    },
    {
      field: emailInput,
      check: function (value) {
        if (!value) { return 'Please enter your email address.'; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
          return 'Enter a valid email, for example name@gmail.com.';
        }
        return '';
      }
    },
    {
      field: phoneInput,
      check: function (value) {
        if (!value) { return 'Please enter your mobile number.'; }
        const cleaned = value.replace(/[\s-]/g, '');
        if (!/^(09\d{9}|\+639\d{9})$/.test(cleaned)) {
          return 'Enter a valid PH mobile number, for example 09123456789.';
        }
        return '';
      }
    },
    {
      field: roomSelect,
      check: function (value) {
        if (!value) { return 'Please choose a room or cottage.'; }
        return '';
      }
    },
    {
      field: guestsInput,
      check: function (value) {
        if (!value) { return 'Please enter the number of guests.'; }
        const guests = Number(value);
        if (!Number.isInteger(guests) || guests < 1) {
          return 'Guests must be a whole number, at least 1.';
        }
        const room = findRoom(roomSelect.value);
        if (room && guests < room.minPax) {
          return room.name + ' is for at least ' + room.minPax + ' guests.';
        }
        if (room && room.maxPax && guests > room.maxPax) {
          return room.name + ' fits up to ' + room.maxPax + ' guests only.';
        }
        return '';
      }
    },
    {
      field: dateInput,
      check: function (value) {
        if (!value) { return 'Please choose your check-in date.'; }
        const picked = new Date(value + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (picked < today) { return 'Check-in date cannot be in the past.'; }
        return '';
      }
    }
  ];
 
  /* Make one empty error message under every field */
  rules.forEach(function (rule) {
    rule.error = createEl('small', 'form-error');
    rule.error.setAttribute('aria-live', 'polite');
    rule.field.parentElement.appendChild(rule.error);
  });
 
  /* Check one field: shows or clears its error. Returns true if valid. */
  function validateRule(rule) {
    const message = rule.check(rule.field.value.trim());
    rule.error.textContent = message;
    rule.field.classList.toggle('invalid', message !== '');
    rule.field.setAttribute('aria-invalid', String(message !== ''));
    return message === '';
  }
 
  /* ----- estimated rate (calculator) ----- */
  function updateEstimate() {
    const room = findRoom(roomSelect.value);
    const guests = parseInt(guestsInput.value, 10);
 
    if (!room || !(guests > 0)) {
      estimate.textContent = '';
      return;
    }
 
    const total = room.perPax ? room.price * guests : room.price;
    const how = room.perPax
      ? formatPeso(room.price) + ' x ' + guests + ' guests'
      : 'flat rate';
    estimate.textContent = 'Estimated rate: ' + formatPeso(total) + ' (' + how + '). For reference only.';
  }
 
  /* ----- events ----- */
  rules.forEach(function (rule) {
    /* when the user leaves the field */
    rule.field.addEventListener('blur', function () {
      validateRule(rule);
    });
    /* while typing: remove the error as soon as the value becomes valid */
    rule.field.addEventListener('input', function () {
      if (rule.field.classList.contains('invalid')) {
        validateRule(rule);
      }
    });
  });
 
  /* phone: block letters while typing (only numbers, +, space, dash) */
  phoneInput.addEventListener('input', function () {
    phoneInput.value = phoneInput.value.replace(/[^0-9+\s-]/g, '');
  });
 
  /* room changed: update estimate and re-check the guest count */
  roomSelect.addEventListener('change', function () {
    updateEstimate();
    if (guestsInput.value) {
      validateRule(rules[4]);
    }
  });
 
  guestsInput.addEventListener('input', updateEstimate);
 
  /* live character counter for the message */
  messageInput.addEventListener('input', function () {
    counter.textContent = messageInput.value.length + ' / ' + MESSAGE_LIMIT;
  });
 
  /* ----- submit ----- */
  form.addEventListener('submit', function (event) {
    event.preventDefault();   // no backend, so the page must not reload
 
    let firstInvalid = null;
    rules.forEach(function (rule) {
      const ok = validateRule(rule);
      if (!ok && !firstInvalid) {
        firstInvalid = rule.field;
      }
    });
 
    if (firstInvalid) {
      status.className = 'form-status error';
      status.textContent = 'Please fix the highlighted fields and try again.';
      firstInvalid.focus();
      return;
    }
 
    /* everything is valid: show a success message */
    const room = findRoom(roomSelect.value);
    const niceDate = new Date(dateInput.value + 'T00:00:00').toLocaleDateString('en-PH', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
    const firstName = nameInput.value.trim().split(/\s+/)[0];
 
    status.className = 'form-status success';
    status.textContent = 'Thank you, ' + firstName + '! Your inquiry for the ' + room.name +
      ' on ' + niceDate + ' was received. We will contact you at ' +
      phoneInput.value.trim() + '.';
 
    /* clear the form */
    form.reset();
    rules.forEach(function (rule) {
      rule.error.textContent = '';
      rule.field.classList.remove('invalid');
      rule.field.removeAttribute('aria-invalid');
    });
    estimate.textContent = '';
    counter.textContent = '0 / ' + MESSAGE_LIMIT;
  });
}
 