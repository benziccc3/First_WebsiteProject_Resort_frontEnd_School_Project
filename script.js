 'use strict'; 
 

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
        

        let controlsBar = null;
        
        function getControlsBar() {

          if (!controlsBar) {
            controlsBar = createEl('div', 'top-controls');
            document.body.appendChild(controlsBar);
          }
          return controlsBar;

        }
        

        let leftControlsBar = null;
        
        function getLeftControlsBar() {

            if (!leftControlsBar) {
              leftControlsBar = createEl('div', 'top-controls-left');
              
              document.body.prepend(leftControlsBar);
            }
            return leftControlsBar;
          }
 

/*<=================================================================================================================================>*/
/*       DARK MODE - Creates the switch, toggles the "dark-mode" class on <html>, and saves the user's choice in localStorage.        */
/*<=================================================================================================================================>*/


          const THEME_KEY = 'tds-theme';   
          
          function setupDarkMode() {
            const root = document.documentElement;   
          
  
            const toggle = createEl('button', 'theme-switch');
                toggle.type = 'button';
                toggle.setAttribute('role', 'switch');          
                toggle.setAttribute('aria-label', 'Dark mode');
                toggle.appendChild(createEl('span', 'theme-switch-knob'));
          
  
            function applyTheme(isDark) {
              root.classList.toggle('dark-mode', isDark);
              toggle.setAttribute('aria-checked', String(isDark));
            }
          
  
            let saved = null;
            try {
              saved = localStorage.getItem(THEME_KEY);
            } catch (error) {
              saved = null;
            }
            applyTheme(saved === 'dark');
          
  
            toggle.addEventListener('click', function () {
                const nowDark = !root.classList.contains('dark-mode');
                applyTheme(nowDark);
                try {
                  localStorage.setItem(THEME_KEY, nowDark ? 'dark' : 'light');
                } catch (error) {
                  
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
                return;   
              }
          

            const menuBtn = createEl('button', 'control-btn hamburger');
              menuBtn.type = 'button';
              menuBtn.setAttribute('aria-label', 'Open menu');
              menuBtn.setAttribute('aria-expanded', 'false');
              menuBtn.setAttribute('aria-controls', 'side-menu');

            for (let i = 0; i < 3; i++) {
              menuBtn.appendChild(createEl('span', 'bar'));
            }
          

            const overlay = createEl('div', 'menu-overlay');
          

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
          

            function openMenu() {
              drawer.classList.add('open');
              overlay.classList.add('open');
              document.body.classList.add('menu-open');   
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
          

            menuBtn.addEventListener('click', openMenu);
            closeBtn.addEventListener('click', function () { closeMenu(true); });
            overlay.addEventListener('click', function () { closeMenu(true); });
          

              list.addEventListener('click', function (event) {
                    if (event.target.tagName === 'A') {
                      closeMenu(false);
                    }
                  }
              );
          

            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape' && drawer.classList.contains('open')) {
                  closeMenu(true);
                }
              }
            );
          

            getLeftControlsBar().appendChild(menuBtn);
            document.body.appendChild(overlay);
            document.body.appendChild(drawer);
          }
 
 
/*<=================================================================================================================================>*/
/*     HAMBURGER MENU: Builds a left side drawer that auto-copies header links and closes via X, overlay, Esc, or link click.        */
/*<=================================================================================================================================>*/



          function setupScrollDownArrow() {
                const header = document.querySelector('header');
                const target = document.getElementById('home');

                  if (!header || !target) {
                    return;
                  }
                
                const arrow = createEl('a', 'scroll-down');
                  arrow.href = '#home';   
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

 

          const SLIDE_DELAY = 4500;    
          const MOVE_TIME = 600;       
          const SWIPE_DISTANCE = 60;   
          
          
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
              }
            );
            stage.appendChild(track);
            gallery.appendChild(stage);
          

            let current = 0;        
            let timerId = null;     
            let locked = false;     

          
/*<<< =============== 'position helpers - Positioning Logic: Handles loop wrap-arounds, offsets, and CSS spacing measurements' =============== >>> */
          

            function wrap(value) {
              let result = ((value % total) + total) % total;
                if (result > total / 2) {
                  result -= total;
                }
              return result;
            }
          

            function offsetOf(index) {
              return wrap(index - current);
            }
          

            function getShifts() {
              const css = getComputedStyle(stage);
                  return {
                    s1: parseFloat(css.getPropertyValue('--shift-1')) || 90,
                    s2: parseFloat(css.getPropertyValue('--shift-2')) || 165,
                    s3: parseFloat(css.getPropertyValue('--shift-3')) || 220
                  };
            }
          

            function getSlotWidth() {
              return cards[0].offsetWidth * (getShifts().s1 / 100);
            }
          
/*<<< ===============  Renders the 3D effect: positions each image, applies tilt, resizes, and darkens the side images as they move away from the center.  =============== >>> */            
          

            function render(progress) {
              const shifts = getShifts();
          
                cards.forEach(function (card, index) {
                  const off = wrap(index - current - progress);
                  const abs = Math.min(Math.abs(off), 3);   
                  const sign = off < 0 ? -1 : 1;            
          

                let x;

                  if (abs <= 1) {
                    x = shifts.s1 * abs;
                  } else if (abs <= 2) {
                    x = shifts.s1 + (shifts.s2 - shifts.s1) * (abs - 1);
                  } else {
                    x = shifts.s2 + (shifts.s3 - shifts.s2) * (abs - 2);
                  }
          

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
                    }
                  );
                }

/*<<< ===============   Handles all carousel interactions: auto-play timer, drag-to-swipe, touchpad scrolling, and click-to-center.   =============== >>> */
            
          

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
          

            stage.addEventListener('mouseenter', stopTimer);
            stage.addEventListener('mouseleave', startTimer);
          

            let startX = 0;         
            let dragging = false;    
            let didDrag = false;     
            let dragDistance = 0;    
          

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
                    render(-dragDistance / getSlotWidth());   
                  }
                }
              );
          

            function finishDrag(event) {

                if (!dragging) {
                  return;
                }
                dragging = false;
                  stage.classList.remove('is-dragging');
            
                const progress = -dragDistance / getSlotWidth();
                  let steps = Math.round(progress);   
          

              if (didDrag && steps === 0 && Math.abs(dragDistance) > SWIPE_DISTANCE) {
                steps = progress > 0 ? 1 : -1;
              }
          
              if (didDrag && steps !== 0) {
                goTo(steps);
              } else {
                render(0);   
              }
          

              if (event && event.pointerType !== 'mouse') {
                startTimer();
              }
            }
          
            stage.addEventListener('pointerup', finishDrag);
            stage.addEventListener('pointercancel', finishDrag);
            stage.addEventListener('pointerleave', finishDrag);
          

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
              }
            );
          

            stage.classList.add('is-dragging');   
            render(0);
            void stage.offsetWidth;               
            stage.classList.remove('is-dragging');
            startTimer();
          }
 
 
/*<==================================================================================================================================================================>*/
/*    RESERVATION INQUIRY FORM -   Form Controller: manages dynamic room options, real-time validation with error messages, price estimation, and success handling.   */
/*<==================================================================================================================================================================>*/



          const ROOMS = [
            { id: 'family',    group: 'Overnight Packages', name: 'Family Room', price: 1000, perPax: true,  minPax: 10, maxPax: 15 },
            { id: 'group',     group: 'Overnight Packages', name: 'Group Room',  price: 800,  perPax: true,  minPax: 4,  maxPax: 8 },
            { id: 'couple',    group: 'Overnight Packages', name: 'Couple Room', price: 2500, perPax: false, minPax: 2,  maxPax: 4 },
            { id: 'cabana',    group: 'Cottages',           name: 'Cabana',      price: 1500, perPax: false, minPax: 1,  maxPax: null },
            { id: 'bigkubo',   group: 'Cottages',           name: 'Big Kubo',    price: 1300, perPax: false, minPax: 1,  maxPax: null },
            { id: 'smallkubo', group: 'Cottages',           name: 'Small Kubo',  price: 700,  perPax: false, minPax: 1,  maxPax: null },
            { id: 'niyog',     group: 'Cottages',           name: 'Niyog',       price: 300,  perPax: false, minPax: 1,  maxPax: null }
          ];
          
          const MESSAGE_LIMIT = 200;   
          
/*<<< ===============  Form Helpers & Setup: Utility functions to find rooms, format prices, get today's date, and initialize the form fields   =============== >>> */
          

          function findRoom(id) {
            return ROOMS.find(function (room) {
              return room.id === id;
            }
          );
        }
          

          function formatPeso(amount) {
            return '₱' + amount.toLocaleString('en-PH');
          }
          

          function getTodayString() {
            const now = new Date();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            return now.getFullYear() + '-' + month + '-' + day;
          }
          

          function setupInquiryForm() {
            const form = document.getElementById('inquiry-form');
            if (!form) {
              return;   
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
              return;   
            }
          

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
            }
          );
/*<<< ===============  Sets input rules: blocks past dates on the calendar, limits the message length, and adds a live character counter.   =============== >>> */        

            dateInput.min = getTodayString();   
            messageInput.maxLength = MESSAGE_LIMIT;
          
            const counter = createEl('small', 'char-counter', '0 / ' + MESSAGE_LIMIT);
            messageInput.insertAdjacentElement('afterend', counter);
          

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
          

            rules.forEach(function (rule) {
                  rule.error = createEl('small', 'form-error');
                  rule.error.setAttribute('aria-live', 'polite');
                  rule.field.parentElement.appendChild(rule.error);
                }
            );
          

            function validateRule(rule) {
              const message = rule.check(rule.field.value.trim());
              rule.error.textContent = message;
              rule.field.classList.toggle('invalid', message !== '');
              rule.field.setAttribute('aria-invalid', String(message !== ''));
              return message === '';
            }
          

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
          

            rules.forEach(function (rule) {

              rule.field.addEventListener('blur', function () {
                validateRule(rule);
                }
              );

              rule.field.addEventListener('input', function () {
                    if (rule.field.classList.contains('invalid')) {
                      validateRule(rule);
                    }
                  }
              );
            }
          );
          

            phoneInput.addEventListener('input', function () {
              phoneInput.value = phoneInput.value.replace(/[^0-9+\s-]/g, '');
              }
            );
          

            roomSelect.addEventListener('change', function () {
              updateEstimate();
                  if (guestsInput.value) {
                    validateRule(rules[4]);   
                  }
                }
              );
          

            guestsInput.addEventListener('input', updateEstimate);
          

            messageInput.addEventListener('input', function () {
                counter.textContent = messageInput.value.length + ' / ' + MESSAGE_LIMIT;
              }
            );
          

            form.addEventListener('submit', function (event) {
              event.preventDefault();   
          

              let firstInvalid = null;
                rules.forEach(function (rule) {
                    const ok = validateRule(rule);
                        if (!ok && !firstInvalid) {
                          firstInvalid = rule.field;
                        }
                      }
                  );
          

              if (firstInvalid) {
                status.className = 'form-status error';
                status.textContent = 'Please fix the highlighted fields and try again.';
                firstInvalid.focus();
                
                return;
              }
          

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
                  }
                );
              }
          
