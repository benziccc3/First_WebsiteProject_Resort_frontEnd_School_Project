 'use strict'; /* - if error the code , show the error */
 
 
/* <================================================================================================================>  */
/*       Everything runs after the page is fully loaded. this is call of all funtion for starting run website          */
/*<==================================================================================================================> */


/* RUN ALL FEATURES: calls every function below after the page is loaded */
        document.addEventListener('DOMContentLoaded', function () {
        
          /* header */
            setupDarkMode();
                setupHamburgerMenu();
            setupScrollDownArrow();
          
          /* body of the page */
            setupGalleryCarousel();
              setupInquiryForm();
          
          /* floating button */
            setupBackToTop();
          
          }
      );
 
 
/* <=====================================================================================================================>  */
/*     Container of button in top right side for darkmde button - Small tools that are used by the features below.          */
/*<=======================================================================================================================> */


/* Creates an element with an optional class name and text. like button or dic e.g*/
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
        
/* TOP RIGHT bar: holds the dark mode switch. It is created only once, then reused. */
        let controlsBar = null;
        
        function getControlsBar() {

          if (!controlsBar) {
            controlsBar = createEl('div', 'top-controls');
            document.body.appendChild(controlsBar);
          }
          return controlsBar;

        }
        
/* TOP LEFT bar: holds the hamburger button. It is created only once, then reused. */
        let leftControlsBar = null;
        
        function getLeftControlsBar() {

            if (!leftControlsBar) {
              leftControlsBar = createEl('div', 'top-controls-left');
              /* prepend = first element in the page, so keyboard Tab goes left to right */
              document.body.prepend(leftControlsBar);
            }
            return leftControlsBar;
          }
 

/*<=================================================================================================================================>*/
/*       DARK MODE - Creates the switch, toggles the "dark-mode" class on <html>, and saves the user's choice in localStorage.        */
/*<=================================================================================================================================>*/


          const THEME_KEY = 'tds-theme';   // Variable for the name used in the browser's localStorage
          
          function setupDarkMode() {
            const root = document.documentElement;   // HTML tag
          
  /* Builds the visual switch: the button container and the moving circle knob .Also adds accessibility attributes. */
            const toggle = createEl('button', 'theme-switch');
                toggle.type = 'button';
                toggle.setAttribute('role', 'switch');          // tells screen readers it is a switch
                toggle.setAttribute('aria-label', 'Dark mode');
                toggle.appendChild(createEl('span', 'theme-switch-knob'));
          
  /* Applies the theme and updates the switch the collow of dark end ligh mode  */
            function applyTheme(isDark) {
              root.classList.toggle('dark-mode', isDark);
              toggle.setAttribute('aria-checked', String(isDark));
            }
          
  /* Load the saved choice (try/catch because localStorage can fail in private mode) */
            let saved = null;
            try {
              saved = localStorage.getItem(THEME_KEY);
            } catch (error) {
              saved = null;
            }
            applyTheme(saved === 'dark');
          
  /* CLICK: switch the theme and save it */
            toggle.addEventListener('click', function () {
                const nowDark = !root.classList.contains('dark-mode');
                applyTheme(nowDark);
                try {
                  localStorage.setItem(THEME_KEY, nowDark ? 'dark' : 'light');
                } catch (error) {
                  /* saving is optional, so the error is ignored */
                }
              }
            );
          
            getControlsBar().appendChild(toggle);
          }
 
 
/*<=================================================================================================================================>*/
/*     HAMBURGER MENU: Builds a left side drawer that auto-copies header links and closes via X, overlay, Esc, or link click.        */
/*<=================================================================================================================================>*/

          function setupHamburgerMenu() {
            const sourceLinks = document.querySelectorAll('.header-content nav a');
              if (sourceLinks.length === 0) {
                return;   // no navigation found, nothing to build
              }
          
/* ----- hamburger button = three lines ----- */
            const menuBtn = createEl('button', 'control-btn hamburger');
              menuBtn.type = 'button';
              menuBtn.setAttribute('aria-label', 'Open menu');
              menuBtn.setAttribute('aria-expanded', 'false');
              menuBtn.setAttribute('aria-controls', 'side-menu');

            for (let i = 0; i < 3; i++) {
              menuBtn.appendChild(createEl('span', 'bar'));
            }
          
/* Creates the invisible overlay to dim the page and catch outside clicks.  */
            const overlay = createEl('div', 'menu-overlay');
          
/* ----- Builds the hidden navigation drawer and prepares it for screen readers. ----- */
            const drawer = createEl('nav', 'side-menu');
              drawer.id = 'side-menu';
              drawer.setAttribute('aria-label', 'Main menu');
              drawer.setAttribute('aria-hidden', 'true');
          
/* Populates the drawer: adds the title and the 'X' close button to the header. */
            const top = createEl('div', 'side-menu-top');
              top.appendChild(createEl('span', 'side-menu-title', 'Terraza de Sukol'));
          
            const closeBtn = createEl('button', 'side-menu-close', '×');
              closeBtn.type = 'button';
              closeBtn.setAttribute('aria-label', 'Close menu');
              top.appendChild(closeBtn);
          
/* Auto-copies the header links into the drawer and adds them to the menu. */
            const list = createEl('ul', 'side-menu-list');

              sourceLinks.forEach(function (link) {
                const item = createEl('li');
                const anchor = createEl('a', '', link.textContent.trim());
                anchor.href = link.getAttribute('href');
                item.appendChild(anchor);
                list.appendChild(item);
              }
            );
          
            drawer.appendChild(top);
            drawer.appendChild(list);
          
/* ----- open - close  ===   Opens and closes the side drawer by toggling CSS classes and managing page scroll. ----- */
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
          
/* ----- Event listeners: Trigger the open/close functions when clicking the buttons or overlay. ----- */
            menuBtn.addEventListener('click', openMenu);
            closeBtn.addEventListener('click', function () { closeMenu(true); });
            overlay.addEventListener('click', function () { closeMenu(true); });
          
/* Closes the menu when a link is clicked, allowing the page to scroll to the section. */
              list.addEventListener('click', function (event) {
                    if (event.target.tagName === 'A') {
                      closeMenu(false);
                    }
                  }
              );
          
/* pressing Esc closes the menu */
            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape' && drawer.classList.contains('open')) {
                  closeMenu(true);
                }
              }
            );
          
/* -----  Final step: Attaches all created elements (button, overlay, drawer) to the web page so they are visible. ----- */
            getLeftControlsBar().appendChild(menuBtn);
            document.body.appendChild(overlay);
            document.body.appendChild(drawer);
          }
 
 
/*<=================================================================================================================================>*/
/*     HAMBURGER MENU: Builds a left side drawer that auto-copies header links and closes via X, overlay, Esc, or link click.        */
/*<=================================================================================================================================>*/


/* Creates a scroll-down arrow in the header that smoothly scrolls to the Home section. */
          function setupScrollDownArrow() {
                const header = document.querySelector('header');
                const target = document.getElementById('home');

                  if (!header || !target) {
                    return;
                  }
                
                const arrow = createEl('a', 'scroll-down');
                  arrow.href = '#home';   // still works even if the JavaScript click fails
                  arrow.setAttribute('aria-label', 'Scroll down to the Welcome section');
                  arrow.appendChild(createEl('span', 'scroll-down-icon'));
                  header.appendChild(arrow);
              
                arrow.addEventListener('click', function (event) {
                  event.preventDefault();
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' }
                  );
                }
              );
          }
 
 
/*<=================================================================================================================================>*/
/*             Coverflow Carousel: Handles 3D positioning, auto-play timer, drag gestures, and mouse wheel scrolling.                */
/*<=================================================================================================================================>*/

 
/* settings of the carousel ---> Carousel timing and swipe distance configurations.. */
          const SLIDE_DELAY = 4500;    // auto change every 4.5 seconds
          const MOVE_TIME = 600;       // same as the 0.6s transition in the CSS
          const SWIPE_DISTANCE = 60;   // pixels you must drag to change the picture
          
/* Safety check: Finds the gallery and stops if it doesn't exist on this page. */          
          function setupGalleryCarousel() {
            const gallery = document.getElementById('gallery');

              if (!gallery) {
                return;
              }
          
            const cards = Array.from(gallery.querySelectorAll('img'));
            const total = cards.length;

              if (total < 3) {
                return;   // a carousel needs at least 3 pictures
              }
          
/* ----- Restructures the DOM by wrapping the images in a track and placing them inside the stage.    build the carousel: stage > track > pictures ----- */
            const stage = createEl('div', 'coverflow');
            const track = createEl('div', 'coverflow-track');
              cards.forEach(function (card) {
                card.draggable = false;   // stops the browser from dragging the image itself
                track.appendChild(card);
              }
            );
            stage.appendChild(track);
            gallery.appendChild(stage);
          
/* -----  State variables: tracks the active image, the timer, and if an animation is running. ----- */
            let current = 0;        // index of the picture in the middle
            let timerId = null;     // the auto-change timer
            let locked = false;     // true while a picture is moving

          
/*<<< =============== 'position helpers - Positioning Logic: Handles loop wrap-arounds, offsets, and CSS spacing measurements' =============== >>> */
          
/* Loops the index back to the start/end (e.g., from 6 to 1) so the carousel spins infinitely. */
            function wrap(value) {
              let result = ((value % total) + total) % total;
                if (result > total / 2) {
                  result -= total;
                }
              return result;
            }
          
/* Calculates a picture's position relative to the center (0 = middle, -1 = one step left, 1 = one step right */
            function offsetOf(index) {
              return wrap(index - current);
            }
          
/* Measures how many steps an image is away from the center (0 is center, -1 is left, 1 is right). */
            function getShifts() {
              const css = getComputedStyle(stage);
                  return {
                    s1: parseFloat(css.getPropertyValue('--shift-1')) || 90,
                    s2: parseFloat(css.getPropertyValue('--shift-2')) || 165,
                    s3: parseFloat(css.getPropertyValue('--shift-3')) || 220
                  };
            }
          
/* Figures out the drag distance needed to move from one image to the next. */
            function getSlotWidth() {
              return cards[0].offsetWidth * (getShifts().s1 / 100);
            }
          
/*<<< ===============  Renders the 3D effect: positions each image, applies tilt, resizes, and darkens the side images as they move away from the center.  =============== >>> */            
          
/*  Measures the distance and direction (left or right) of every image from the center, including the user's drag amount. */
            function render(progress) {
              const shifts = getShifts();
          
                cards.forEach(function (card, index) {
                  const off = wrap(index - current - progress);
                  const abs = Math.min(Math.abs(off), 3);   // distance from the middle
                  const sign = off < 0 ? -1 : 1;            // -1 = left side, 1 = right side
          
/* Figures out the left/right position of the image using the spacing values from the CSS. */
                let x;

                  if (abs <= 1) {
                    x = shifts.s1 * abs;
                  } else if (abs <= 2) {
                    x = shifts.s1 + (shifts.s2 - shifts.s1) * (abs - 1);
                  } else {
                    x = shifts.s2 + (shifts.s3 - shifts.s2) * (abs - 2);
                  }
          
/*  Calculates the 3D rotation (tilt) for each image: 0° in the center, tilting up to 50° as it moves to the sides. */
                let tilt;

                if (abs <= 1) {
                  tilt = 40 * abs;
                } else {
                  tilt = 40 + 10 * (Math.min(abs, 2) - 1);
                }
          
/*  Updates the actual CSS styles of each card (position, scale, brightness, opacity) to create the 3D coverflow effect. */
                  const scale = 1 - 0.1 * Math.min(abs, 2);
                  const bright = 1 - 0.25 * Math.min(abs, 1) - 0.2 * (Math.min(Math.max(abs, 1), 2) - 1);
                  const opacity = abs <= 1 ? 1 : Math.max(0, 2 - abs);
          
                    card.style.transform = 'translate(-50%, -50%) translateX(' + (sign * x) + '%) rotateY(' +
                      (-sign * tilt) + 'deg) scale(' + scale + ')';
                    card.style.filter = 'brightness(' + bright + ')';
                    card.style.opacity = String(opacity);
                    card.style.zIndex = String(Math.round(100 - abs * 10));
                    card.style.pointerEvents = opacity > 0.2 ? 'auto' : 'none';
                    }
                  );
                }

/*<<< ===============   Handles all carousel interactions: auto-play timer, drag-to-swipe, touchpad scrolling, and click-to-center.   =============== >>> */
            
          
/*  Moves the active image to the next/previous spot and locks the carousel for 0.6s to finish the slide. */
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
          
/*  Auto-play controller: starts an interval to slide the carousel every 4.5 seconds, and stops it when needed. */
            function startTimer() {
              stopTimer();
                timerId = setInterval(function () {
                  goTo(1);
                }, SLIDE_DELAY);
            }
          
            function stopTimer() {
              clearInterval(timerId);
            }
          
/* ===== Pauses the auto-play timer when the mouse enters the carousel, and resumes it when the mouse leaves. ===== */
            stage.addEventListener('mouseenter', stopTimer);
            stage.addEventListener('mouseleave', startTimer);
          
/* ===== Variables to track the pointer's starting position, drag status, and total distance moved. ===== */
            let startX = 0;         
            let dragging = false;    
            let didDrag = false;     
            let dragDistance = 0;    
          
/*  Triggered when the user presses the mouse or touches the screen: records the start position and pauses the auto-play. */
            stage.addEventListener('pointerdown', function (event) {

                if (locked) {
                  return;
                }

                  dragging = true;
                  didDrag = false;
                  dragDistance = 0;
                  startX = event.clientX;
                  stopTimer();
                }
              );
          
/*  Tracks the drag movement and moves the images in real-time, ignoring tiny accidental movements. */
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
                }
              );
          
/* When the user lets go of the mouse/finger, snaps the carousel to the nearest image based on drag distance. */
            function finishDrag(event) {

                if (!dragging) {
                  return;
                }
                dragging = false;
                  stage.classList.remove('is-dragging');
            
                const progress = -dragDistance / getSlotWidth();
                  let steps = Math.round(progress);   // how many pictures you passed
          
/* Decides whether to snap to the next image or bounce back. A quick, short swipe still counts as a valid move. */
              if (didDrag && steps === 0 && Math.abs(dragDistance) > SWIPE_DISTANCE) {
                steps = progress > 0 ? 1 : -1;
              }
          
              if (didDrag && steps !== 0) {
                goTo(steps);
              } else {
                render(0);   // not dragged enough: go back to the same picture
              }
          
/* Restarts the auto-play timer immediately after swiping on touch devices, and ensures the drag ends properly even if the pointer is canceled or leaves the screen. */
              if (event && event.pointerType !== 'mouse') {
                startTimer();
              }
            }
          
            stage.addEventListener('pointerup', finishDrag);
            stage.addEventListener('pointercancel', finishDrag);
            stage.addEventListener('pointerleave', finishDrag);
          
/* ===== Detects horizontal scroll gestures and prevents the page from scrolling down when interacting with the carousel. ===== */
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
          
/* ===== Detects clicks on side images and rotates the carousel to bring them to the middle. ===== */
            stage.addEventListener('click', function (event) {

                if (didDrag) {
                  didDrag = false;   // it was a drag, not a click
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
              }
            );
          
/* ===== Initial setup: places all images instantly in their correct 3D positions without animation, then starts the auto-play timer. ===== */
            stage.classList.add('is-dragging');   // turns the animation off for the first placing
            render(0);
            void stage.offsetWidth;               // forces the browser to apply the position now
            stage.classList.remove('is-dragging');
            startTimer();
          }
 
 
/*<==================================================================================================================================================================>*/
/*    RESERVATION INQUIRY FORM -   Form Controller: manages dynamic room options, real-time validation with error messages, price estimation, and success handling.   */
/*<==================================================================================================================================================================>*/


/* Mini-database: stores room details (prices, guest limits) to populate the dropdown and calculate rates. */
          const ROOMS = [
            { id: 'family',    group: 'Overnight Packages', name: 'Family Room', price: 1000, perPax: true,  minPax: 10, maxPax: 15 },
            { id: 'group',     group: 'Overnight Packages', name: 'Group Room',  price: 800,  perPax: true,  minPax: 4,  maxPax: 8 },
            { id: 'couple',    group: 'Overnight Packages', name: 'Couple Room', price: 2500, perPax: false, minPax: 2,  maxPax: 4 },
            { id: 'cabana',    group: 'Cottages',           name: 'Cabana',      price: 1500, perPax: false, minPax: 1,  maxPax: null },
            { id: 'bigkubo',   group: 'Cottages',           name: 'Big Kubo',    price: 1300, perPax: false, minPax: 1,  maxPax: null },
            { id: 'smallkubo', group: 'Cottages',           name: 'Small Kubo',  price: 700,  perPax: false, minPax: 1,  maxPax: null },
            { id: 'niyog',     group: 'Cottages',           name: 'Niyog',       price: 300,  perPax: false, minPax: 1,  maxPax: null }
          ];
          
          const MESSAGE_LIMIT = 200;   // maximum letters in the message box
          
/*<<< ===============  Form Helpers & Setup: Utility functions to find rooms, format prices, get today's date, and initialize the form fields   =============== >>> */
          
/* Searches the ROOMS list and returns the specific room object that matches the given ID. */
          function findRoom(id) {
            return ROOMS.find(function (room) {
              return room.id === id;
            }
          );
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
          
/* ----- MAIN FUNCTION OF THE FORM ----- */
          function setupInquiryForm() {
            const form = document.getElementById('inquiry-form');
            if (!form) {
              return;   // the form is not in the HTML
            }
          
/* ----- get every field of the form ----- */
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
              return;   // something is missing in the HTML
            }
          
/* ----- fill the room dropdown from the ROOMS array ----- */
            let currentGroup = null;
            let groupEl = null;
            ROOMS.forEach(function (room) {

/* Populates the dropdown menu: creates grouped categories (Overnight, Cottages) and adds each room with its formatted price. */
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
            }
          );
/*<<< ===============  Sets input rules: blocks past dates on the calendar, limits the message length, and adds a live character counter.   =============== >>> */        

            dateInput.min = getTodayString();   // cannot pick a past date
            messageInput.maxLength = MESSAGE_LIMIT;
          
            const counter = createEl('small', 'char-counter', '0 / ' + MESSAGE_LIMIT);
            messageInput.insertAdjacentElement('afterend', counter);
          
/* ----- Name rule: requires a valid name (letters only, 2 to 60 characters) and returns an error message if invalid.  */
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
/* Validates if the guest count fits the selected room, showing an error if it's too low or too high. */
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
          
/* make one empty error message under every field */
            rules.forEach(function (rule) {
                  rule.error = createEl('small', 'form-error');
                  rule.error.setAttribute('aria-live', 'polite');
                  rule.field.parentElement.appendChild(rule.error);
                }
            );
          
/* Evaluates a field: updates the error message, toggles the red border, and returns true if the input is valid. */
            function validateRule(rule) {
              const message = rule.check(rule.field.value.trim());
              rule.error.textContent = message;
              rule.field.classList.toggle('invalid', message !== '');
              rule.field.setAttribute('aria-invalid', String(message !== ''));
              return message === '';
            }
          
/* ----- Live price calculator: computes and displays the estimated cost based on the selected room and guest count. ----- */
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
          
/* ----- Attaches live validation events (blur and input) to every field as the user types. ----- */
            rules.forEach(function (rule) {
/* when the user leaves the field: check it */
              rule.field.addEventListener('blur', function () {
                validateRule(rule);
                }
              );
/* while typing: remove the error as soon as the value becomes valid */
              rule.field.addEventListener('input', function () {
                    if (rule.field.classList.contains('invalid')) {
                      validateRule(rule);
                    }
                  }
              );
            }
          );
          
/* Input filter: blocks letters and symbols, allowing only numbers, +, spaces, and dashes in the phone field. */
            phoneInput.addEventListener('input', function () {
              phoneInput.value = phoneInput.value.replace(/[^0-9+\s-]/g, '');
              }
            );
          
/* When a new room is selected, updates the price estimate and re-validates the guest count to ensure it still fits. */
            roomSelect.addEventListener('change', function () {
              updateEstimate();
                  if (guestsInput.value) {
                    validateRule(rules[4]);   // rules[4] is the guests rule
                  }
                }
              );
          
/* guests changed: update the estimate */
            guestsInput.addEventListener('input', updateEstimate);
          
/* live letter counter of the message */
            messageInput.addEventListener('input', function () {
                counter.textContent = messageInput.value.length + ' / ' + MESSAGE_LIMIT;
              }
            );
          
/* ----- EVENT: SUBMIT > When the user clicks "Send Inquiry < ----- */
            form.addEventListener('submit', function (event) {
              event.preventDefault();   // no backend, so the page must not reload
          
/*  Runs all validation checks and remembers the very first field that has an error. */
              let firstInvalid = null;
                rules.forEach(function (rule) {
                    const ok = validateRule(rule);
                        if (!ok && !firstInvalid) {
                          firstInvalid = rule.field;
                        }
                      }
                  );
          
/* Displays the error banner and automatically focuses the user's cursor on the first invalid input. */
              if (firstInvalid) {
                status.className = 'form-status error';
                status.textContent = 'Please fix the highlighted fields and try again.';
                firstInvalid.focus();
                
                return;
              }
          
/* Formats the date into a friendly string and retrieves the room name to build the confirmation message. */
              const room = findRoom(roomSelect.value);
                const niceDate = new Date(dateInput.value + 'T00:00:00').toLocaleDateString('en-PH', {
                    year: 'numeric', month: 'long', day: 'numeric'
              }
            );
              const firstName = nameInput.value.trim().split(/\s+/)[0];
          
                  status.className = 'form-status success';
                  status.textContent = 'Thank you, ' + firstName + '! Your inquiry for the ' + room.name +
                    ' on ' + niceDate + ' was received. We will contact you at ' +
                    phoneInput.value.trim() + '.';
          
/* Clears the form fields, removes all red error borders, and resets the counters after a successful submission */
              form.reset();
              rules.forEach(function (rule) {
                  rule.error.textContent = '';
                  rule.field.classList.remove('invalid');
                  rule.field.removeAttribute('aria-invalid');
                }
            );
              estimate.textContent = '';
              counter.textContent = '0 / ' + MESSAGE_LIMIT;
            }
            );
          }
 
 
 
/*<==================================================================================================================================================================>*/
/*           BACK-TO-TOP BUTTON  - Creates a floating button that appears after scrolling 400px and smoothly scrolls the page back to the top when clicked.           */
/*<==================================================================================================================================================================>*/

/*Creates the floating "Back to Top" button and adds it to the page with accessibility labels.*/
          function setupBackToTop() {
              const btn = createEl('button', 'back-to-top', '↑');
                btn.type = 'button';
                btn.setAttribute('aria-label', 'Back to top');
                document.body.appendChild(btn);
              
              /* shows the button only when the page is scrolled down */
              function updateVisibility() {
                btn.classList.toggle('show', window.scrollY > 400);
              }
            
              window.addEventListener('scroll', updateVisibility);
                updateVisibility();
            
              btn.addEventListener('click', function () {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                );
              }
          
