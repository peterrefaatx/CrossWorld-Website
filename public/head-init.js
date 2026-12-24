(function () {
  // 1. Instant Theme & Canvas Initialization (Zero-FOUC, executed synchronously before first layout)
  try {
    var p = window.location.pathname;
    var isContact = p.indexOf('/contact') !== -1;
    var isLinktree = p.indexOf('/linktree') !== -1;
    var isTeam = p.indexOf('/team') !== -1 || p.indexOf('/datacenter') !== -1;
    var isAdmin = p.indexOf('/islamworld') !== -1;
    var isApp = isTeam || isAdmin;

    var savedAdminTheme = localStorage.getItem('cw_admin_theme');
    var savedTheme = localStorage.getItem('theme');

    var isDark = isApp
      ? (savedAdminTheme !== 'zinc')
      : (!isContact && !isLinktree && savedTheme !== 'light');

    var root = document.documentElement;
    if (isTeam) {
      root.setAttribute('data-app', 'team');
    } else if (isAdmin) {
      root.setAttribute('data-app', 'admin');
    } else {
      root.removeAttribute('data-app');
    }

    var themeColor, bgColor;

    if (isContact) {
      root.classList.add('contact-active');
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      themeColor = '#ffffff';
      bgColor = '#F8FAFB';
    } else if (isLinktree) {
      root.classList.remove('contact-active');
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      themeColor = '#ffffff';
      bgColor = '#ffffff';
    } else if (isApp) {
      root.classList.remove('contact-active');
      if (isDark) {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
        themeColor = '#081726';
        bgColor = '#081726';
      } else {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
        themeColor = '#ffffff';
        bgColor = isTeam ? '#F0F4F9' : '#F4F4F5';
      }
    } else {
      root.classList.remove('contact-active');
      if (isDark) {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
        themeColor = '#01111d';
        bgColor = '#01111d';
      } else {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
        themeColor = '#ffffff';
        bgColor = '#F9F9FA';
      }
    }

    root.style.backgroundColor = bgColor;
    if (document.body) {
      document.body.style.backgroundColor = bgColor;
    }

    var meta = document.getElementById('theme-color-meta');
    if (meta) meta.content = themeColor;
  } catch (e) {}

  document.documentElement.classList.add('js');

  // 2. Instant Trailing Slash Normalization so copied links always have trailing slash
  try {
    var pathSlash = window.location.pathname;
    if (
      pathSlash &&
      pathSlash.length > 1 &&
      !pathSlash.endsWith('/') &&
      !pathSlash.includes('.') &&
      (pathSlash.startsWith('/ar') || pathSlash.startsWith('/en'))
    ) {
      window.history.replaceState(null, '', pathSlash + '/' + window.location.search + window.location.hash);
    }
  } catch (e) {}

  // 3. Google Consent Mode v2 (EEA compliance) & Deferred Google Tag Manager
  window.GA_MEASUREMENT_ID = 'G-4J9QP61N4W';

  var initialPath = (window.location.pathname || '').toLowerCase();
  var isExcludedInternalRoute =
    initialPath.startsWith('/team') ||
    initialPath.startsWith('/islamworld') ||
    initialPath.startsWith('/datacenter');
  if (isExcludedInternalRoute) {
    window['ga-disable-G-4J9QP61N4W'] = true;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  try {
    var savedConsent = localStorage.getItem('crossworld_cookie_consent_v2');
    var analyticsGranted = savedConsent === 'accepted';
    var adsGranted = savedConsent === 'accepted';
    if (savedConsent && savedConsent.charAt(0) === '{') {
      var parsedConsent = JSON.parse(savedConsent);
      analyticsGranted = Boolean(parsedConsent.analytics);
      adsGranted = Boolean(parsedConsent.ads);
    }
    gtag('consent', 'default', {
      analytics_storage: analyticsGranted ? 'granted' : 'denied',
      ad_storage: adsGranted ? 'granted' : 'denied',
      ad_user_data: adsGranted ? 'granted' : 'denied',
      ad_personalization: adsGranted ? 'granted' : 'denied'
    });
  } catch (e) {
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
  }

  if (!isExcludedInternalRoute) {
    gtag('js', new Date());
    gtag('config', 'G-4J9QP61N4W', {
      page_path: window.location.pathname,
      cookie_flags: 'SameSite=None;Secure'
    });

    (function () {
      var loaded = false;
      function loadGTM() {
        if (loaded) return;
        var currentP = (window.location.pathname || '').toLowerCase();
        if (
          currentP.startsWith('/team') ||
          currentP.startsWith('/islamworld') ||
          currentP.startsWith('/datacenter') ||
          window['ga-disable-G-4J9QP61N4W']
        ) {
          return;
        }
        loaded = true;
        ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (evt) {
          window.removeEventListener(evt, loadGTM, { passive: true });
        });
        window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
        var f = document.getElementsByTagName('script')[0];
        var j = document.createElement('script');
        j.async = true;
        j.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MKRXKBGV';
        f.parentNode.insertBefore(j, f);
      }

      ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (evt) {
        window.addEventListener(evt, loadGTM, { once: true, passive: true });
      });

      var scheduleLoad = function () {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(function () { setTimeout(loadGTM, 1200); }, { timeout: 3000 });
        } else {
          setTimeout(loadGTM, 1800);
        }
      };

      if (document.readyState === 'complete') {
        scheduleLoad();
      } else {
        window.addEventListener('load', scheduleLoad, { once: true });
      }
    })();
  }

  // 4. Manual scroll restoration
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // 5. Instant Team & Admin PWA Meta Evaluator
  try {
    var path = window.location.pathname;
    if (path.indexOf('/team') === 0) {
      var touch = document.querySelector('link[rel="apple-touch-icon"]');
      if (touch) touch.setAttribute('href', '/team-apple-touch-icon.png?v=21');
      var manifest = document.querySelector('link[rel="manifest"]');
      if (manifest) manifest.setAttribute('href', '/team.webmanifest?v=21');
      var title = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (title) title.setAttribute('content', 'CrossWorld Tasks');
    } else if (path.indexOf('/islamworld') === 0) {
      var touchAdmin = document.querySelector('link[rel="apple-touch-icon"]');
      if (touchAdmin) touchAdmin.setAttribute('href', '/admin-apple-touch-icon.png?v=21');
      var manifestAdmin = document.querySelector('link[rel="manifest"]');
      if (manifestAdmin) manifestAdmin.setAttribute('href', '/admin.webmanifest?v=21');
      var titleAdmin = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (titleAdmin) titleAdmin.setAttribute('content', 'CrossWorld Admin');
    }
  } catch (e) {}

  // 6. CSP-safe deferred Google Fonts activation (replaces inline onload handler)
  function activateDeferredFonts() {
    try {
      var fontLink = document.getElementById('google-fonts-css');
      if (!fontLink) return;
      if (fontLink.sheet) {
        fontLink.media = 'all';
      } else {
        fontLink.addEventListener('load', function () {
          fontLink.media = 'all';
        }, { once: true });
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', activateDeferredFonts, { once: true });
  } else {
    activateDeferredFonts();
  }
})();
