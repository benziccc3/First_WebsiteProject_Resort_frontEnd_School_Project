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
  setupScrollDownArrow();      // NEW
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

/* NEW (Phase 4 update): a second fixed bar, on the TOP LEFT, only for the hamburger.
   The dark mode switch stays in the bar on the right (getControlsBar). */
let leftControlsBar = null;

function getLeftControlsBar() {
  if (!leftControlsBar) {
    leftControlsBar = createEl('div', 'top-controls-left');
    /* prepend: the hamburger comes first in the page, so keyboard Tab goes left to right */
    document.body.prepend(leftControlsBar);
  }
  return leftControlsBar;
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
 
  getLeftControlsBar().appendChild(menuBtn);   // CHANGED: was getControlsBar() (right side)
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);
}









/* ==========================================================
   3. SCROLL-DOWN ARROW (bottom of the header)
   - the arrow is created with the DOM, no HTML change needed
   - click: smooth scroll to the "Welcome to Terraza de Sukol" section
   ========================================================== */
function setupScrollDownArrow() {
  const header = document.querySelector('header');
  const target = document.getElementById('home');
  if (!header || !target) {
    return;
  }

  const arrow = createEl('a', 'scroll-down');
  arrow.href = '#home';                       // still works even if JS click fails
  arrow.setAttribute('aria-label', 'Scroll down to the Welcome section');
  arrow.appendChild(createEl('span', 'scroll-down-icon'));
  header.appendChild(arrow);

  arrow.addEventListener('click', function (event) {
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}










 
 
/* ==========================================================
   4. BACK-TO-TOP BUTTON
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
   4. GALLERY CAROUSEL  (CHANGED: now a 3D "coverflow" carousel)
   - the 6 pictures already inside #gallery are used (no new pictures, no buttons, no dots)
   - the middle picture faces front; the pictures beside it are tilted
   - it moves by itself every 4.5 seconds and loops: 1 2 3 4 5 6 1 2 3 ...
   - NEW: hold and drag (mouse or finger): the pictures follow your pointer left and
     right; when you let go, it settles on the next / previous picture
   - you can also scroll sideways (touchpad, or Shift + mouse wheel) or click a side picture
   - JavaScript only changes the class of each picture; the 3D look is in style.css
   ========================================================== */
const SLIDE_DELAY = 4500;    // auto change every 4.5 seconds
const MOVE_TIME = 600;       // same as the 0.6s transition in the CSS
const SWIPE_DISTANCE = 60;   // pixels you must drag to change the picture

function setupGalleryCarousel() {
  const gallery = document.getElementById('gallery');
  if (!gallery) {
    return;
  }

  const cards = Array.from(gallery.querySelectorAll('img'));
  const total = cards.length;
  if (total < 3) {
    return;
  }

  const stage = createEl('div', 'coverflow');
  const track = createEl('div', 'coverflow-track');
  cards.forEach(function (card) {
    card.draggable = false;
    track.appendChild(card);
  });
  stage.appendChild(track);
  gallery.appendChild(stage);

  let current = 0;
  let timerId = null;
  let locked = false;

  /* keeps a distance between -total/2 and total/2, so the loop never breaks */
  function wrap(value) {
    let result = ((value % total) + total) % total;
    if (result > total / 2) {
      result -= total;
    }
    return result;
  }

  /* how far is picture "index" from the middle? (0 = middle, -1 = left, 1 = right) */
  function offsetOf(index) {
    return wrap(index - current);
  }

  /* read the distances from the CSS variables (so the phone size still works) */
  function getShifts() {
    const css = getComputedStyle(stage);
    return {
      s1: parseFloat(css.getPropertyValue('--shift-1')) || 90,
      s2: parseFloat(css.getPropertyValue('--shift-2')) || 165,
      s3: parseFloat(css.getPropertyValue('--shift-3')) || 220
    };
  }

  /* place every picture. progress = how much you dragged, in "pictures"
     (0 = not dragging, 0.5 = halfway to the next picture, 1 = one full picture, 2 = two...) */
  function render(progress) {
    const shifts = getShifts();

    cards.forEach(function (card, index) {
      const off = wrap(index - current - progress);
      const abs = Math.min(Math.abs(off), 3);
      const sign = off < 0 ? -1 : 1;

      /* distance sideways */
      let x;
      if (abs <= 1) {
        x = shifts.s1 * abs;
      } else if (abs <= 2) {
        x = shifts.s1 + (shifts.s2 - shifts.s1) * (abs - 1);
      } else {
        x = shifts.s2 + (shifts.s3 - shifts.s2) * (abs - 2);
      }

      /* tilt: 0 in the middle, 40deg beside it, 50deg further away */
      let tilt;
      if (abs <= 1) {
        tilt = 40 * abs;
      } else {
        tilt = 40 + 10 * (Math.min(abs, 2) - 1);
      }

      const scale = 1 - 0.1 * Math.min(abs, 2);
      const bright = 1 - 0.25 * Math.min(abs, 1) - 0.2 * (Math.min(Math.max(abs, 1), 2) - 1);
      const opacity = abs <= 1 ? 1 : Math.max(0, 2 - abs);

      card.style.transform = 'translate(-50%, -50%) translateX(' + (sign * x) + '%) rotateY(' +
        (-sign * tilt) + 'deg) scale(' + scale + ')';
      card.style.filter = 'brightness(' + bright + ')';
      card.style.opacity = String(opacity);
      card.style.zIndex = String(Math.round(100 - abs * 10));
      card.style.pointerEvents = opacity > 0.2 ? 'auto' : 'none';
    });
  }

  /* move "step" pictures forward (+) or back (-) */
  function goTo(step) {
    if (locked) {
      return;
    }
    locked = true;
    current = (((current + step) % total) + total) % total;
    render(0);
    setTimeout(function () {
      locked = false;
    }, MOVE_TIME);
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      goTo(1);
    }, SLIDE_DELAY);
  }

  function stopTimer() {
    clearInterval(timerId);
  }

  /* ----- Events ----- */
  stage.addEventListener('mouseenter', stopTimer);
  stage.addEventListener('mouseleave', startTimer);

  let startX = 0;
  let dragging = false;
  let didDrag = false;
  let dragDistance = 0;

  /* how many pixels equal one picture */
  function getSlotWidth() {
    return cards[0].offsetWidth * (getShifts().s1 / 100);
  }

  stage.addEventListener('pointerdown', function (event) {
    if (locked) {
      return;
    }
    dragging = true;
    didDrag = false;
    dragDistance = 0;
    startX = event.clientX;
    stopTimer();
  });

  /* while holding: the pictures keep moving, no limit */
  stage.addEventListener('pointermove', function (event) {
    if (!dragging) {
      return;
    }
    dragDistance = event.clientX - startX;
    if (!didDrag && Math.abs(dragDistance) > 5) {
      didDrag = true;
      stage.classList.add('is-dragging');
    }
    if (didDrag) {
      render(-dragDistance / getSlotWidth());   // drag left = next picture
    }
  });

  function finishDrag(event) {
    if (!dragging) {
      return;
    }
    dragging = false;
    stage.classList.remove('is-dragging');

    const progress = -dragDistance / getSlotWidth();
    let steps = Math.round(progress);            // how many pictures you passed

    if (didDrag && steps === 0 && Math.abs(dragDistance) > SWIPE_DISTANCE) {
      steps = progress > 0 ? 1 : -1;             // short drag still moves 1 picture
    }

    if (didDrag && steps !== 0) {
      goTo(steps);
    } else {
      render(0);   // not dragged enough: go back to the same picture
    }

    if (event && event.pointerType !== 'mouse') {
      startTimer();
    }
  }

  stage.addEventListener('pointerup', finishDrag);
  stage.addEventListener('pointercancel', finishDrag);
  stage.addEventListener('pointerleave', finishDrag);

  /* scroll sideways (touchpad, or Shift + mouse wheel) */
  stage.addEventListener('wheel', function (event) {
    let delta = 0;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      delta = event.deltaX;
    } else if (event.shiftKey) {
      delta = event.deltaY;
    }
    if (Math.abs(delta) < 20) {
      return;
    }
    event.preventDefault();
    goTo(delta > 0 ? 1 : -1);
  }, { passive: false });

  /* click a picture on the side to bring it to the middle */
  stage.addEventListener('click', function (event) {
    if (didDrag) {
      didDrag = false;
      return;
    }
    const card = event.target.closest('img');
    if (!card) {
      return;
    }
    const off = offsetOf(cards.indexOf(card));
    if (off > 0.5) {
      goTo(1);
    } else if (off < -0.5) {
      goTo(-1);
    }
  });

  /* start: place every picture without animation, then start the timer */
  stage.classList.add('is-dragging');
  render(0);
  void stage.offsetWidth;
  stage.classList.remove('is-dragging');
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
 