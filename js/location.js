/* ==========================================================
   TERRAZA DE SUKOL - LOCATION MODAL + 2D LEAFLET MAP + LAZY 3D MAPLIBRE MAP
   ========================================================== */

/* OpenStreetMap, OpenFreeMap, Geolocation API and OSRM.
   Sections: config -> state -> helpers -> 2D map -> 3D map -> mode switch -> GPS/route -> modal -> events. */

(function () {
  'use strict';

/* ==========================================================
   DOM REFERENCES + GUARD
   ========================================================== */

  const modal       = document.getElementById('location-modal');
  const openBtns    = Array.from(document.querySelectorAll('#location-btn, [data-location-open]'));
  const closeBtn    = modal ? modal.querySelector('.location-modal__close') : null;
  const dialog      = modal ? modal.querySelector('.location-modal__dialog') : null;
  const mapEl       = document.getElementById('location-map');
  const map3dEl     = document.getElementById('location-map-3d');
  const stageEl     = document.getElementById('location-map-stage');
  const switchBtns  = document.querySelectorAll('.map-style-switch__btn');
  const gpsBtn      = document.getElementById('location-gps-btn');
  const gpsLabel    = document.getElementById('location-gps-label');
  const goNowLink   = document.getElementById('location-go-now');
  const routeBox    = document.getElementById('location-route');
  const routeText   = document.getElementById('location-route-text');
  const distEl      = document.getElementById('location-distance');
  const durEl       = document.getElementById('location-duration');
  const threeLoader = document.getElementById('location-3d-loading');
  const mapNotice   = document.getElementById('location-map-notice');
  const noticeText  = document.getElementById('location-map-notice-text');
  const retryBtn    = document.getElementById('location-3d-retry');
  const creditEl    = document.getElementById('location-map-credit');

  if (!modal || !openBtns.length || !mapEl || !map3dEl || !gpsBtn) return;

/* ==========================================================
   CONFIG / CONSTANTS
   ========================================================== */

  const DEST = {
    lat: 13.8777325,
    lng: 120.996239,
    name: 'Terraza de Sukol'
  };

  const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving/';
  const REROUTE_DISTANCE = 60;
  const FRESH_FIX_MS = 30000;
  const GO_NOW_FALLBACK_MS = 15000;

  const MAPLIBRE_CSS = 'https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.css';
  const MAPLIBRE_JS = 'https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.js';
  const MAPLIBRE_CSS_SRI = 'sha256-qx5w1Z7EBGW65+cDDaLzzPKBM/1QLmK9WY7vut/XpzI=';
  const MAPLIBRE_JS_SRI = 'sha256-6ZgdNFWrBbxJPxG37BYUjURFM1ci3B9I7/uKvM+Jbbk=';
  const MAP_3D_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
  const MAP_VIEW_ZOOM = 15.2;
  const MAP_VIEW_PITCH = 62;
  const MAP_VIEW_BEARING = 156;
  const MAP_ROUTE_PITCH = 62;
  const ROUTE_SOURCE = 'tds-drive-route';
  const ROUTE_CASING_LAYER = 'tds-drive-route-casing';
  const ROUTE_LAYER = 'tds-drive-route-line';
  const ACCURACY_SOURCE = 'tds-user-accuracy';
  const TERRAIN_SOURCE = 'tds-3d-terrain';

/* ==========================================================
   STATE
   ========================================================== */

  let map = null;
  let map3d = null;
  let maplibre = null;
  let threeLibPromise = null;
  let threeInitPromise = null;
  let threeReady = false;
  let threeHasOpened = false;
  let mapMode = '2d';
  let pending3D = false;
  let routeLatLngs = [];
  let destMarker = null;
  let userMarker = null;
  let accuracyCircle = null;
  let routeLine = null;
  let routeCasing = null;
  let routeController = null;
  let dest3DMarker = null;
  let user3DMarker = null;
  let user3DEl = null;
  let watchId = null;
  let lastFix = null;
  let lastFixAt = 0;
  let lastAccuracy = 5;
  let lastRouteOrigin = null;
  let goNowBusy = false;
  let isOpen = false;
  let lastFocused = null;
  let colors = null;

/* ==========================================================
   HELPERS: STATUS + UI UPDATES + PALETTE
   ========================================================== */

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

  function setGpsLabel(message) {
    if (gpsLabel) gpsLabel.textContent = message;
  }

  function setGpsLoading(loading) {
    gpsBtn.disabled = loading;
    gpsBtn.classList.toggle('is-loading', loading);
    gpsBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
    if (loading) setGpsLabel('Finding you...');
  }

  function setGoNowLoading(loading) {
    if (!goNowLink) return;
    goNowLink.classList.toggle('is-loading', loading);
    goNowLink.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

  function setStats(distance, duration) {
    if (distEl) distEl.textContent = distance || '\u2014';
    if (durEl) durEl.textContent = duration || '\u2014';
  }

  function showMapNotice(message, canRetry) {
    if (!mapNotice || !noticeText) return;
    noticeText.textContent = message;
    if (retryBtn) retryBtn.hidden = !canRetry;
    mapNotice.hidden = false;
  }

  function hideMapNotice() {
    if (mapNotice) mapNotice.hidden = true;
  }

  function setThreeLoading(loading) {
    if (threeLoader) threeLoader.hidden = !loading;
    if (stageEl) stageEl.setAttribute('aria-busy', loading ? 'true' : 'false');
  }

/* ==========================================================
   HELPERS: DISTANCE / DURATION / BEARING
   ========================================================== */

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

  function bearingBetween(a, b) {
    const toRad = function (value) { return value * Math.PI / 180; };
    const toDeg = function (value) { return value * 180 / Math.PI; };
    const lat1 = toRad(a[0]);
    const lat2 = toRad(b[0]);
    const dLng = toRad(b[1] - a[1]);
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

/* ==========================================================
   HELPERS: GEOJSON BUILDERS (ROUTE + ACCURACY)
   ========================================================== */

  function emptyGeoJSON() {
    return { type: 'FeatureCollection', features: [] };
  }

  function routeGeoJSON() {
    if (routeLatLngs.length < 2) return emptyGeoJSON();
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: routeLatLngs.map(function (point) {
          return [point[1], point[0]];
        })
      }
    };
  }

  function accuracyGeoJSON() {
    if (!lastFix) return emptyGeoJSON();

    const radius = Math.max(lastAccuracy, 5);
    const latRadius = radius / 111320;
    const lngRadius = radius / (111320 * Math.cos(lastFix.lat * Math.PI / 180));
    const coordinates = [];

    for (let i = 0; i <= 64; i += 1) {
      const angle = (i / 64) * Math.PI * 2;
      coordinates.push([
        lastFix.lng + Math.sin(angle) * lngRadius,
        lastFix.lat + Math.cos(angle) * latRadius
      ]);
    }

    return {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [coordinates] }
    };
  }

/* ==========================================================
   HELPERS: GOOGLE MAPS LINKS
   ========================================================== */

  function directionsUrl(from) {
    const destination = DEST.lat + ',' + DEST.lng;
    return 'https://www.google.com/maps/dir/?api=1' +
      (from ? '&origin=' + from.lat + ',' + from.lng : '') +
      '&destination=' + destination + '&travelmode=driving';
  }

  function updateGoogleLinks(from) {
    if (goNowLink) goNowLink.href = directionsUrl(from);
  }

/* ==========================================================
   HELPERS: MODE UI SYNC (SWITCH BUTTONS, ACCESSIBILITY, CREDIT)
   ========================================================== */

  function syncSwitchButtons(mode) {
    switchBtns.forEach(function (btn) {
      const active = btn.dataset.mapView === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function syncMapAccessibility(mode) {
    const is3D = mode === '3d';

    if (is3D) {
      mapEl.setAttribute('inert', '');
      mapEl.setAttribute('aria-hidden', 'true');
    } else {
      mapEl.removeAttribute('inert');
      mapEl.removeAttribute('aria-hidden');
    }

    if (is3D) {
      map3dEl.removeAttribute('inert');
      map3dEl.removeAttribute('aria-hidden');
    } else {
      map3dEl.setAttribute('inert', '');
      map3dEl.setAttribute('aria-hidden', 'true');
    }
  }

  function updateMapCredit(mode) {
    if (!creditEl) return;
    creditEl.textContent = mode === '3d'
      ? 'Map \u00A9 OpenStreetMap \u00B7 3D \u00A9 OpenFreeMap'
      : 'Map \u00A9 OpenStreetMap contributors';
  }

/* ==========================================================
   2D MAP (LEAFLET): INIT, USER MARKER, ROUTE
   ========================================================== */

  function initMap() {
    if (map) return true;
    if (typeof L === 'undefined' || !mapEl) return false;

    map = L.map(mapEl, {
      zoomControl: false,
      scrollWheelZoom: false
    }).setView([DEST.lat, DEST.lng], 15);

    L.control.zoom({ position: 'topright' }).addTo(map);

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
    );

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
    if (map) {
      if (routeLine) {
        map.removeLayer(routeLine);
        routeLine = null;
      }
      if (routeCasing) {
        map.removeLayer(routeCasing);
        routeCasing = null;
      }
    }

    routeLatLngs = [];
    syncRoute3D();
  }

  async function drawRoute(from) {
    if (!map || !from) return;

    if (routeController) routeController.abort();
    routeController = new AbortController();

    lastRouteOrigin = from;
    setRouteStatus('Calculating your driving route to the resort...', 'loading');
    setStats(null, null);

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

      routeLatLngs = points;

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
      syncRoute3D();

      setStats(formatDistance(route.distance), formatDuration(route.duration));
      setRouteStatus('Your driving route to Terraza de Sukol is ready. Follow the highlighted road on the map.', 'ready');

      map.fitBounds(routeLine.getBounds(), { padding: [40, 40] });

      if (threeReady) focus3DRoute(true);
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      clearRoute();
      updateGoogleLinks(from);
      setStats(null, null);
      setRouteStatus('The route preview is unavailable right now. Use "Go Now" to navigate with Google Maps.', 'error');
    }
  }

/* ==========================================================
   3D MAP (MAPLIBRE, LAZY LOADED): LOADERS, MARKERS, SCENE, INIT, SYNC, FOCUS
   ========================================================== */

  function loadMapLibreStylesheet() {
    if (document.querySelector('link[data-location-maplibre]')) return Promise.resolve();

    return new Promise(function (resolve, reject) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = MAPLIBRE_CSS;
      link.integrity = MAPLIBRE_CSS_SRI;
      link.crossOrigin = 'anonymous';
      link.dataset.locationMaplibre = '';
      link.addEventListener('load', function () { resolve(); }, { once: true });
      link.addEventListener('error', function () {
        link.remove();
        reject(new Error('MapLibre styles failed to load'));
      }, { once: true });
      document.head.appendChild(link);
    });
  }

  function loadMapLibreScript() {
    if (window.maplibregl) return Promise.resolve();

    return new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = MAPLIBRE_JS;
      script.integrity = MAPLIBRE_JS_SRI;
      script.crossOrigin = 'anonymous';
      script.async = true;
      script.dataset.locationMaplibre = '';
      script.addEventListener('load', function () { resolve(); }, { once: true });
      script.addEventListener('error', function () {
        script.remove();
        reject(new Error('MapLibre script failed to load'));
      }, { once: true });
      document.body.appendChild(script);
    });
  }

  function loadMapLibre() {
    if (window.maplibregl) {
      maplibre = window.maplibregl;
      return Promise.resolve(maplibre);
    }
    if (threeLibPromise) return threeLibPromise;

    threeLibPromise = Promise.all([loadMapLibreStylesheet(), loadMapLibreScript()])
      .then(function () {
        if (!window.maplibregl) throw new Error('MapLibre did not initialize');
        maplibre = window.maplibregl;
        return maplibre;
      })
      .catch(function (error) {
        threeLibPromise = null;
        throw error;
      });

    return threeLibPromise;
  }

  function createDestinationMarker() {
    const el = document.createElement('div');
    el.className = 'map-3d-destination';
    el.setAttribute('aria-label', 'Terraza de Sukol destination');
    el.innerHTML =
      '<span class="map-3d-destination__label">Terraza de Sukol</span>' +
      '<span class="map-3d-destination__pin" aria-hidden="true"></span>';
    return el;
  }

  function createUserMarker() {
    const el = document.createElement('div');
    el.className = 'map-3d-user';
    el.innerHTML =
      '<span class="map-3d-user__pulse" aria-hidden="true"></span>' +
      '<span class="map-3d-user__dot" aria-hidden="true"></span>';
    return el;
  }

  function setup3DScene() {
    const c = palette();
    const style = map3d.getStyle();
    const layers = style.layers || [];
    const sources = style.sources || {};
    const firstSymbol = layers.find(function (layer) { return layer.type === 'symbol'; });
    const beforeId = firstSymbol ? firstSymbol.id : undefined;

    let buildingSource = null;
    if (sources.openmaptiles) {
      buildingSource = 'openmaptiles';
    } else {
      Object.keys(sources).some(function (sourceId) {
        if (sources[sourceId] && sources[sourceId].type === 'vector') {
          buildingSource = sourceId;
          return true;
        }
        return false;
      });
    }

    map3d.addSource(TERRAIN_SOURCE, {
      type: 'raster-dem',
      tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 15,
      attribution: 'Terrain &copy; Mapzen / AWS'
    });
    map3d.addLayer({
      id: 'tds-3d-hillshade',
      type: 'hillshade',
      source: TERRAIN_SOURCE,
      paint: {
        'hillshade-exaggeration': .32,
        'hillshade-shadow-color': c.walnut,
        'hillshade-highlight-color': c.cream,
        'hillshade-accent-color': c.olive
      }
    }, beforeId);
    map3d.setTerrain({ source: TERRAIN_SOURCE, exaggeration: 1.25 });

    if (buildingSource) {
      map3d.addLayer({
        id: 'tds-3d-buildings',
        type: 'fill-extrusion',
        source: buildingSource,
        'source-layer': 'building',
        minzoom: 13.5,
        paint: {
          'fill-extrusion-color': c.olive,
          'fill-extrusion-height': [
            'interpolate', ['linear'], ['zoom'],
            13.5, 0,
            15.2, ['coalesce', ['get', 'render_height'], ['get', 'height'], 6]
          ],
          'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
          'fill-extrusion-opacity': .56
        }
      }, beforeId);
    }

    map3d.addSource(ACCURACY_SOURCE, { type: 'geojson', data: accuracyGeoJSON() });
    map3d.addLayer({
      id: 'tds-user-accuracy-fill',
      type: 'fill',
      source: ACCURACY_SOURCE,
      paint: {
        'fill-color': c.olive,
        'fill-opacity': .12
      }
    }, beforeId);

    map3d.addSource(ROUTE_SOURCE, { type: 'geojson', data: routeGeoJSON() });
    map3d.addLayer({
      id: ROUTE_CASING_LAYER,
      type: 'line',
      source: ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': c.cream,
        'line-width': 9,
        'line-opacity': .95
      }
    }, beforeId);
    map3d.addLayer({
      id: ROUTE_LAYER,
      type: 'line',
      source: ROUTE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': c.walnut,
        'line-width': 5,
        'line-opacity': .96
      }
    }, beforeId);

    dest3DMarker = new maplibre.Marker({
      element: createDestinationMarker(),
      anchor: 'bottom'
    }).setLngLat([DEST.lng, DEST.lat]).addTo(map3d);

    user3DEl = createUserMarker();
    user3DEl.hidden = !lastFix;
    user3DMarker = new maplibre.Marker({
      element: user3DEl,
      anchor: 'center'
    }).setLngLat(lastFix ? [lastFix.lng, lastFix.lat] : [DEST.lng, DEST.lat]).addTo(map3d);
  }

  function init3DMap() {
    if (threeReady && map3d) return Promise.resolve();
    if (threeInitPromise) return threeInitPromise;

    setThreeLoading(true);

    threeInitPromise = loadMapLibre().then(function (lib) {
      return new Promise(function (resolve, reject) {
        let settled = false;
        let styleReady = false;
        let timeoutId = null;

        function fail(error) {
          if (settled) return;
          settled = true;
          if (timeoutId) window.clearTimeout(timeoutId);
          reject(error instanceof Error ? error : new Error('3D map initialization failed'));
        }

        try {
          map3d = new lib.Map({
            container: map3dEl,
            style: MAP_3D_STYLE,
            center: [DEST.lng, DEST.lat],
            zoom: MAP_VIEW_ZOOM,
            pitch: MAP_VIEW_PITCH,
            bearing: MAP_VIEW_BEARING,
            minZoom: 10,
            maxZoom: 18,
            maxPitch: 70,
            dragRotate: true,
            scrollZoom: false,
            attributionControl: false
          });

          map3d.addControl(new lib.NavigationControl({ visualizePitch: true }), 'top-right');
          map3d.addControl(new lib.AttributionControl({ compact: true }), 'bottom-right');

          map3d.on('style.load', function () { styleReady = true; });
          map3d.on('error', function (event) {
            if (!styleReady && !settled) {
              fail(event && event.error ? event.error : new Error('3D map style failed'));
            }
          });

          timeoutId = window.setTimeout(function () {
            fail(new Error('3D map timed out'));
          }, 25000);

          map3d.once('load', function () {
            if (settled) return;

            try {
              setup3DScene();
              threeReady = true;
              settled = true;
              window.clearTimeout(timeoutId);
              syncRoute3D();
              syncUser3D();
              resolve();
            } catch (error) {
              fail(error);
            }
          });
        } catch (error) {
          fail(error);
        }
      });
    }).catch(function (error) {
      threeInitPromise = null;
      threeReady = false;

      if (map3d) {
        try { map3d.remove(); } catch (removeError) {}
        map3d = null;
      }

      throw error;
    });

    return threeInitPromise;
  }

  function syncRoute3D() {
    if (!threeReady || !map3d) return;
    const source = map3d.getSource(ROUTE_SOURCE);
    if (source && typeof source.setData === 'function') {
      source.setData(routeGeoJSON());
    }
  }

  function syncUser3D() {
    if (!threeReady || !map3d) return;

    if (user3DEl) user3DEl.hidden = !lastFix;
    if (user3DMarker && lastFix) {
      user3DMarker.setLngLat([lastFix.lng, lastFix.lat]);
    }

    const source = map3d.getSource(ACCURACY_SOURCE);
    if (source && typeof source.setData === 'function') {
      source.setData(accuracyGeoJSON());
    }
  }

  function focus3DDestination(animate) {
    if (!threeReady || !map3d) return;
    map3d.easeTo({
      center: [DEST.lng, DEST.lat],
      zoom: MAP_VIEW_ZOOM,
      pitch: MAP_VIEW_PITCH,
      bearing: MAP_VIEW_BEARING,
      duration: animate ? 1100 : 0
    });
  }

  function focus3DRoute(animate) {
    if (!threeReady || !map3d || routeLatLngs.length < 2) return;

    let north = -90;
    let south = 90;
    let east = -180;
    let west = 180;

    routeLatLngs.forEach(function (point) {
      north = Math.max(north, point[0]);
      south = Math.min(south, point[0]);
      east = Math.max(east, point[1]);
      west = Math.min(west, point[1]);
    });

    const bounds = [[west, south], [east, north]];
    const routeBearing = bearingBetween(routeLatLngs[0], routeLatLngs[routeLatLngs.length - 1]);
    const camera = map3d.cameraForBounds(bounds, {
      padding: { top: 95, bottom: 65, left: 60, right: 75 },
      maxZoom: 16
    });

    if (camera && camera.center && typeof camera.zoom === 'number') {
      map3d.easeTo({
        center: camera.center,
        zoom: camera.zoom,
        pitch: MAP_ROUTE_PITCH,
        bearing: routeBearing,
        duration: animate ? 1200 : 0
      });
    } else {
      map3d.fitBounds(bounds, {
        padding: { top: 95, bottom: 65, left: 60, right: 75 },
        maxZoom: 16,
        duration: animate ? 1200 : 0
      });
    }
  }

/* ==========================================================
   MODE SWITCHING: 2D <-> 3D
   ========================================================== */

  function apply2DMode() {
    mapMode = '2d';
    pending3D = false;
    hideMapNotice();
    setThreeLoading(false);
    if (stageEl) stageEl.classList.remove('is-3d');
    syncSwitchButtons('2d');
    syncMapAccessibility('2d');
    updateMapCredit('2d');

    if (map) {
      window.setTimeout(function () { map.invalidateSize(); }, 60);
    }
  }

  function apply3DMode() {
    mapMode = '3d';
    pending3D = false;
    hideMapNotice();
    setThreeLoading(false);
    if (stageEl) stageEl.classList.add('is-3d');
    syncSwitchButtons('3d');
    syncMapAccessibility('3d');
    updateMapCredit('3d');
    syncRoute3D();
    syncUser3D();

    window.requestAnimationFrame(function () {
      if (!map3d) return;
      map3d.resize();
      if (!threeHasOpened) {
        threeHasOpened = true;
        if (routeLatLngs.length > 1) focus3DRoute(false);
        else focus3DDestination(false);
      }
    });
  }

  function activate3D() {
    if (mapMode === '3d') return;

    hideMapNotice();
    pending3D = true;
    setThreeLoading(true);

    init3DMap().then(function () {
      setThreeLoading(false);
      if (pending3D) apply3DMode();
    }).catch(function () {
      const wasRequested = pending3D;
      apply2DMode();
      if (wasRequested) {
        showMapNotice('The 3D view is unavailable right now. The 2D map is still ready to use.', true);
      }
    });
  }

/* ==========================================================
   GPS / GEOLOCATION + ROUTE DRAWING
   ========================================================== */

  function applyFix(position) {
    const fix = {
      lat: position.coords.latitude,
      lng: position.coords.longitude
    };
    const accuracy = Math.max(position.coords.accuracy || 0, 5);

    lastFix = fix;
    lastFixAt = Date.now();
    lastAccuracy = accuracy;
    updateUserMarker(fix, accuracy);
    updateGoogleLinks(fix);
    syncUser3D();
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

  /* BAGO: itigil ang GPS tracking at ang nakabinbing route request */
  function stopWatching() {
    if (watchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
    }
    watchId = null;
    if (routeController) {
      routeController.abort();
      routeController = null;
    }
  }

  function onFirstFix(position) {
    setGpsLoading(false);
    setGpsLabel('Update My GPS');
    if (!map) return;

    /* BAGO: kung isinara na ang modal habang naghihintay ng GPS, huwag nang mag-watch */
    if (!isOpen) return;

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
    setGpsLabel('Try GPS Again');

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

  function hasFreshFix() {
    return !!(lastFix && Date.now() - lastFixAt < FRESH_FIX_MS);
  }

  function onGoNowClick(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button && event.button !== 0)) return;

    if (goNowBusy) {
      event.preventDefault();
      return;
    }

    if (hasFreshFix()) {
      if (goNowLink) goNowLink.href = directionsUrl(lastFix);
      return;
    }

    if (!navigator.geolocation) {
      setRouteStatus('Geolocation is not supported by this browser. Opening Google Maps...', 'error');
      return;
    }

    const token = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const channel = 'BroadcastChannel' in window
      ? new BroadcastChannel('terraza-go-now-' + token)
      : null;
    let mapsTab = null;

    try {
      mapsTab = window.open('html/location-loading/location.html?token=' + encodeURIComponent(token), '_blank');
    } catch (error) {
      mapsTab = null;
    }

    if (!mapsTab) {
      if (channel) channel.close();
      return;
    }

    try { mapsTab.opener = null; } catch (error) {}

    event.preventDefault();
    goNowBusy = true;
    setGoNowLoading(true);
    setRouteStatus('Getting your location for Google Maps...', 'loading');

    let finished = false;
    let guardId = null;
    let closedCheckId = null;

    function finish(data) {
      if (finished) return;
      finished = true;
      if (guardId) window.clearTimeout(guardId);
      if (closedCheckId) window.clearInterval(closedCheckId);
      if (channel) {
        channel.onmessage = null;
        try { channel.close(); } catch (error) {}
      }

      goNowBusy = false;
      setGoNowLoading(false);

      if (data && data.ok && typeof data.lat === 'number' && typeof data.lng === 'number') {
        const fix = applyFix({
          coords: {
            latitude: data.lat,
            longitude: data.lng,
            accuracy: typeof data.accuracy === 'number' ? data.accuracy : 20
          }
        });
        if (isOpen && map) {
          map.setView([fix.lat, fix.lng], 14);
          drawRoute(fix);
        } else {
          setRouteStatus('Your location is ready. Opening Google Maps...', 'ready');
        }
        return;
      }

      updateGoogleLinks(null);
      if (data && data.message) {
        setRouteStatus(data.message, 'error');
      } else {
        setRouteStatus('Your directions opened in the new Google Maps tab.', 'ready');
      }
    }

    if (channel) {
      channel.onmessage = function (event) {
        const data = event.data;
        if (!data || data.type !== 'terraza:go-now') return;
        finish(data);
      };
    }

    guardId = window.setTimeout(function () { finish(null); }, GO_NOW_FALLBACK_MS);
    closedCheckId = window.setInterval(function () {
      if (mapsTab && mapsTab.closed) {
        finish({
          ok: false,
          message: 'The Google Maps tab was closed before your location was ready. Click Go Now to try again.'
        });
      }
    }, 500);
  }

  function locateUser() {
    if (!navigator.geolocation) {
      setRouteStatus('Geolocation is not supported by this browser. Use "Go Now" for directions instead.', 'error');
      setGpsLabel('Use My GPS');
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

/* ==========================================================
   MODAL: OPEN / CLOSE
   ========================================================== */

  function openModal() {
    if (isOpen) return;

    isOpen = true;
    lastFocused = document.activeElement;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('location-open');
    openBtns.forEach(function (btn) {
      btn.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    });

    updateGoogleLinks(lastFix);

    if (!initMap()) {
      setRouteStatus('The interactive map could not load. Use the Google Maps buttons below for directions.', 'error');
    }

    window.setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 120);

    window.setTimeout(function () {
      if (map) map.invalidateSize();
      if (map3d && mapMode === '3d') map3d.resize();
    }, 420);
  }

  function closeModal() {
    if (!isOpen) return;

    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('location-open');
    openBtns.forEach(function (btn) {
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });

    /* BAGO: itigil ang GPS tracking at OSRM requests pagsara ng modal */
    stopWatching();

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

/* ==========================================================
   EVENT LISTENERS + INITIAL SYNC
   ========================================================== */

  openBtns.forEach(function (btn) {
    btn.addEventListener('click', openModal);
  });
  gpsBtn.addEventListener('click', locateUser);
  if (goNowLink) goNowLink.addEventListener('click', onGoNowClick);

  switchBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.dataset.mapView === '3d') activate3D();
      else apply2DMode();
    });
  });

  if (retryBtn) {
    retryBtn.addEventListener('click', function () {
      hideMapNotice();
      activate3D();
    });
  }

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
    if (!isOpen) return;
    if (map) map.invalidateSize();
    if (map3d && mapMode === '3d') map3d.resize();
  });

  updateGoogleLinks(null);
  syncSwitchButtons('2d');
  syncMapAccessibility('2d');
  updateMapCredit('2d');
})();
