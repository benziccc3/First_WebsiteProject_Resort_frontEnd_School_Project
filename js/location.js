/* ==========================================================
   LOCATION MODAL + LEAFLET MAP + GPS ROUTING
   OpenStreetMap tiles, Leaflet, Geolocation API and OSRM
   ========================================================== */
(function () {
  'use strict';

  const modal      = document.getElementById('location-modal');
  const openBtn    = document.getElementById('location-btn');
  const closeBtn   = modal ? modal.querySelector('.location-modal__close') : null;
  const dialog     = modal ? modal.querySelector('.location-modal__dialog') : null;
  const mapEl      = document.getElementById('location-map');
  const gpsBtn     = document.getElementById('location-gps-btn');
  const goNowLink  = document.getElementById('location-go-now');
  const googleLink = document.getElementById('location-google-link');
  const routeBox   = document.getElementById('location-route');
  const routeText  = document.getElementById('location-route-text');
  const statsBox   = document.getElementById('location-route-stats');
  const distEl     = document.getElementById('location-distance');
  const durEl      = document.getElementById('location-duration');

  if (!modal || !openBtn || !mapEl || !gpsBtn) return;

  const DEST = {
    lat: 13.8779510,
    lng: 120.9961281,
    name: 'Terraza de Sukol'
  };

  const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving/';
  const REROUTE_DISTANCE = 60;

  let map = null;
  let destMarker = null;
  let userMarker = null;
  let accuracyCircle = null;
  let routeLine = null;
  let routeCasing = null;
  let routeController = null;
  let watchId = null;
  let lastFix = null;
  let lastRouteOrigin = null;
  let isOpen = false;
  let lastFocused = null;
  let colors = null;

  function palette() {
    if (colors) return colors;
    const styles = getComputedStyle(document.documentElement);
    const read = function (name, fallback) {
      return (styles.getPropertyValue(name) || '').trim() || fallback;
    };
    colors = {
      olive: read('--olive', '#4B5136'),
      walnut: read('--walnut', '#6B4426'),
      cream: read('--cream', '#E8DCC5')
    };
    return colors;
  }

  function setRouteStatus(message, state) {
    if (routeText) routeText.textContent = message;
    if (routeBox) routeBox.dataset.state = state || '';
  }

  function setGpsLoading(loading) {
    gpsBtn.disabled = loading;
    gpsBtn.classList.toggle('is-loading', loading);
    gpsBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

  function distanceMeters(a, b) {
    const R = 6371000;
    const toRad = function (value) { return value * Math.PI / 180; };
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function formatDistance(meters) {
    if (meters < 1000) return Math.round(meters) + ' m';
    const km = meters / 1000;
    return km.toFixed(km < 10 ? 1 : 0) + ' km';
  }

  function formatDuration(seconds) {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return minutes + ' min';
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return hours + ' h' + (rest ? ' ' + rest + ' min' : '');
  }

  function updateGoogleLinks(from) {
    const destination = DEST.lat + ',' + DEST.lng;
    if (goNowLink) {
      goNowLink.href = 'https://www.google.com/maps/dir/?api=1' +
        (from ? '&origin=' + from.lat + ',' + from.lng : '') +
        '&destination=' + destination + '&travelmode=driving';
    }
    if (googleLink) {
      googleLink.href = from
        ? 'https://www.google.com/maps/dir/?api=1&destination=' + destination + '&travelmode=driving'
        : 'https://www.google.com/maps/search/?api=1&query=' + destination;
    }
  }

  function initMap() {
    if (map) return true;
    if (typeof L === 'undefined' || !mapEl) return false;

    map = L.map(mapEl, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([DEST.lat, DEST.lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);

    destMarker = L.marker([DEST.lat, DEST.lng], {
      icon: L.divIcon({
        className: 'map-marker map-marker--destination',
        html: '<span class="map-pin map-pin--destination" aria-hidden="true"></span>',
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30]
      }),
      title: DEST.name,
      keyboard: true
    }).addTo(map);

    destMarker.bindPopup(
      '<strong>Terraza de Sukol</strong><br>' +
      'Sitio Sukol, Poblacion East,<br>Alitagtag, Batangas 4205'
    ).openPopup();

    return true;
  }

  function updateUserMarker(fix, accuracy) {
    if (!map) return;

    if (!userMarker) {
      userMarker = L.marker([fix.lat, fix.lng], {
        icon: L.divIcon({
          className: 'map-marker map-marker--user',
          html: '<span class="map-user" aria-hidden="true"><span class="map-user__pulse"></span><span class="map-user__dot"></span></span>',
          iconSize: [20, 20],
          iconAnchor: [10, 10],
          popupAnchor: [0, -14]
        }),
        title: 'Your location',
        zIndexOffset: 500
      }).addTo(map);

      userMarker.bindPopup('Your current location');
    } else {
      userMarker.setLatLng([fix.lat, fix.lng]);
    }

    if (accuracyCircle) {
      accuracyCircle.setLatLng([fix.lat, fix.lng]).setRadius(accuracy);
    } else {
      const c = palette();
      accuracyCircle = L.circle([fix.lat, fix.lng], {
        radius: accuracy,
        color: c.olive,
        weight: 1,
        opacity: .28,
        fillColor: c.olive,
        fillOpacity: .08,
        interactive: false
      }).addTo(map);
    }
  }

  function clearRoute() {
    if (!map) return;
    if (routeLine) {
      map.removeLayer(routeLine);
      routeLine = null;
    }
    if (routeCasing) {
      map.removeLayer(routeCasing);
      routeCasing = null;
    }
  }

  async function drawRoute(from) {
    if (!map || !from) return;

    if (routeController) routeController.abort();
    routeController = new AbortController();

    lastRouteOrigin = from;
    setRouteStatus('Calculating your driving route to the resort...', 'loading');
    if (statsBox) statsBox.hidden = true;

    const url = OSRM_URL +
      from.lng + ',' + from.lat + ';' +
      DEST.lng + ',' + DEST.lat +
      '?overview=full&geometries=geojson';

    try {
      const response = await fetch(url, { signal: routeController.signal });
      if (!response.ok) throw new Error('Routing request failed');

      const data = await response.json();
      if (data.code !== 'Ok' || !data.routes || !data.routes.length) {
        throw new Error('No route found');
      }

      const route = data.routes[0];
      const points = route.geometry.coordinates.map(function (coord) {
        return [coord[1], coord[0]];
      });
      const c = palette();

      if (!routeCasing) {
        routeCasing = L.polyline(points, {
          color: c.cream,
          weight: 9,
          opacity: .95,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false
        }).addTo(map);
      } else {
        routeCasing.setLatLngs(points);
      }

      if (!routeLine) {
        routeLine = L.polyline(points, {
          color: c.walnut,
          weight: 5,
          opacity: .95,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);
      } else {
        routeLine.setLatLngs(points);
      }

      updateGoogleLinks(from);

      if (statsBox) statsBox.hidden = false;
      if (distEl) distEl.textContent = formatDistance(route.distance);
      if (durEl) durEl.textContent = formatDuration(route.duration);
      setRouteStatus('Your driving route to Terraza de Sukol is ready. Follow the highlighted road on the map.', 'ready');

      map.fitBounds(routeLine.getBounds(), { padding: [34, 34] });
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      clearRoute();
      updateGoogleLinks(from);
      if (statsBox) statsBox.hidden = true;
      setRouteStatus('The route preview is unavailable right now. Use "Go Now" to navigate with Google Maps.', 'error');
    }
  }

  function applyFix(position) {
    const fix = {
      lat: position.coords.latitude,
      lng: position.coords.longitude
    };
    const accuracy = Math.max(position.coords.accuracy || 0, 5);

    lastFix = fix;
    updateUserMarker(fix, accuracy);
    updateGoogleLinks(fix);
    return fix;
  }

  function startWatching() {
    if (watchId !== null || !navigator.geolocation) return;

    watchId = navigator.geolocation.watchPosition(
      onWatchFix,
      onWatchError,
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    );
  }

  function onFirstFix(position) {
    setGpsLoading(false);
    if (!map) return;

    const fix = applyFix(position);
    map.setView([fix.lat, fix.lng], 14);
    drawRoute(fix);
    startWatching();
  }

  function onWatchFix(position) {
    if (!map) return;

    const fix = applyFix(position);
    if (!lastRouteOrigin || distanceMeters(lastRouteOrigin, fix) > REROUTE_DISTANCE) {
      drawRoute(fix);
    }
  }

  function onGeoError(error) {
    setGpsLoading(false);

    let message = 'We could not get your location. You can still use "Go Now" for directions.';
    if (error && error.code === 1) {
      message = 'Location permission was denied. Allow location access in your browser, or use "Go Now" for directions.';
    } else if (error && error.code === 2) {
      message = 'Your location is unavailable right now. Check your GPS or connection, or use "Go Now" for directions.';
    } else if (error && error.code === 3) {
      message = 'Getting your location took too long. Try again, or use "Go Now" for directions.';
    }

    setRouteStatus(message, 'error');
  }

  function onWatchError(error) {
    if (error && error.code === 1) {
      onGeoError(error);
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
    }
  }

  function locateUser() {
    if (!navigator.geolocation) {
      setRouteStatus('Geolocation is not supported by this browser. Use "Go Now" for directions instead.', 'error');
      return;
    }
    if (!initMap()) {
      setRouteStatus('The interactive map could not load. Use the Google Maps buttons below for directions.', 'error');
      return;
    }

    setGpsLoading(true);
    setRouteStatus('Requesting your location. Please allow access when your browser asks.', 'loading');

    navigator.geolocation.getCurrentPosition(onFirstFix, onGeoError, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });
  }

  function openModal() {
    if (isOpen) return;

    isOpen = true;
    lastFocused = document.activeElement;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('location-open');
    openBtn.classList.add('is-open');
    openBtn.setAttribute('aria-expanded', 'true');

    updateGoogleLinks(lastFix);

    if (!initMap()) {
      setRouteStatus('The interactive map could not load. Use the Google Maps buttons below for directions.', 'error');
    }

    window.setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 120);

    window.setTimeout(function () {
      if (map) map.invalidateSize();
    }, 420);
  }

  function closeModal() {
    if (!isOpen) return;

    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('location-open');
    openBtn.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  openBtn.addEventListener('click', openModal);
  gpsBtn.addEventListener('click', locateUser);

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-location-close]')) closeModal();
  });

  document.addEventListener('keydown', function (event) {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      closeModal();
      return;
    }

    if (event.key !== 'Tab' || !dialog) return;

    const focusables = dialog.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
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

  window.addEventListener('resize', function () {
    if (isOpen && map) map.invalidateSize();
  });

  updateGoogleLinks(null);
})();
