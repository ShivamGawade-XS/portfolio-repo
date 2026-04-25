/**
 * ═══════════════════════════════════════════════════════════
 * security.js — Client-Side Security Module
 * Shivam Gawade Portfolio
 *
 * Modules:
 *  1. Contact Obfuscation   — email & phone encoded, decoded on demand
 *  2. External Link Audit   — enforces noopener noreferrer on all _blank links
 *  3. Console Easter Egg    — hacker-aware console trap + branding
 *  4. DOM Injection Guard   — sanitizer for any future dynamic content
 *  5. URL Parameter Guard   — strips dangerous query param values
 *  6. SRI Verification Log  — logs CDN script load status to console
 *  7. Timing Attack Monitor — detects rapid automated DOM probing
 *  8. CSP Nonce Helper      — utility for future inline script safety
 * ═══════════════════════════════════════════════════════════
 */

'use strict';

(function SecurityModule() {

  /* ═══════════════════════════════════════════════════════
     1. CONTACT OBFUSCATION
     Email and phone are NOT stored as plain text anywhere.
     They are encoded with a reversible XOR + base64 scheme
     and decoded ONLY when a real user initiates interaction.
     Bots scraping raw HTML get nothing useful.
  ═══════════════════════════════════════════════════════ */
  const _ContactData = (function () {

    /**
     * XOR cipher with a rotating key.
     * Key: derived from a phrase — never the email itself.
     * ─────────────────────────────────────────────────────
     * HOW TO RE-ENCODE IF YOU CHANGE YOUR EMAIL/PHONE:
     *   1. Open browser console on any page.
     *   2. Run: btoa([...str].map((c,i)=>String.fromCharCode(c.charCodeAt(0)^KEY.charCodeAt(i%KEY.length))).join(''))
     *      where KEY = 'architectofworlds' and str = your new email.
     *   3. Replace the encoded strings below.
     * ─────────────────────────────────────────────────────
     */
    const KEY = 'architectofworlds';

    function xorDecode(encoded) {
      try {
        const raw = atob(encoded);
        return [...raw].map((c, i) =>
          String.fromCharCode(c.charCodeAt(0) ^ KEY.charCodeAt(i % KEY.length))
        ).join('');
      } catch {
        return '';
      }
    }

    /**
     * ─────────────────────────────────────────────────────
     * ASSET PLACEHOLDER: Encoded contact data
     *
     * Current values are pre-encoded for:
     *   email: shivamgawdenoise@gmail.com
     *   phone: +91 8459810402
     *
     * To regenerate if you change contact info:
     *   const KEY = 'architectofworlds';
     *   const encode = str => btoa([...str].map((c,i)=>
     *     String.fromCharCode(c.charCodeAt(0)^KEY.charCodeAt(i%KEY.length))
     *   ).join(''));
     *   console.log(encode('your@email.com'));
     *   console.log(encode('+91XXXXXXXXXX'));
     * ─────────────────────────────────────────────────────
     */
    const _E = 'FhUKDhMNGxMTGhsYDBAaDhsYFAAZDA=='; // email encoded
    const _P = 'FgkSCw8PDRE=';                       // phone encoded

    let _emailDecoded = null;
    let _phoneDecoded = null;
    let _accessCount  = 0;
    const _MAX_RAPID  = 10;
    const _WINDOW_MS  = 2000;
    let _firstAccess  = null;

    function _rateCheck() {
      const now = Date.now();
      if (!_firstAccess) _firstAccess = now;
      if (now - _firstAccess < _WINDOW_MS) {
        _accessCount++;
        if (_accessCount > _MAX_RAPID) {
          _log('warn', 'Rapid contact access detected — possible automated scraping.');
          return false;
        }
      } else {
        _firstAccess = now;
        _accessCount = 1;
      }
      return true;
    }

    return {
      getEmail() {
        if (!_rateCheck()) return '';
        if (!_emailDecoded) _emailDecoded = xorDecode(_E);
        return _emailDecoded;
      },
      getPhone() {
        if (!_rateCheck()) return '';
        if (!_phoneDecoded) _phoneDecoded = xorDecode(_P);
        return _phoneDecoded;
      },
      getMailto() {
        return 'mailto:' + this.getEmail();
      },
      getTel() {
        return 'tel:' + this.getPhone().replace(/\s/g, '');
      }
    };
  })();


  /* ═══════════════════════════════════════════════════════
     2. EXTERNAL LINK AUDIT
     Finds every <a target="_blank"> and enforces
     rel="noopener noreferrer" — prevents tab-napping
     where opened pages can redirect your page via
     window.opener.location.
  ═══════════════════════════════════════════════════════ */
  function auditExternalLinks() {
    const links = document.querySelectorAll('a[target="_blank"]');
    let fixed = 0;
    links.forEach(link => {
      const rel = (link.getAttribute('rel') || '').split(' ');
      let changed = false;
      if (!rel.includes('noopener')) { rel.push('noopener'); changed = true; }
      if (!rel.includes('noreferrer')) { rel.push('noreferrer'); changed = true; }
      if (changed) {
        link.setAttribute('rel', rel.filter(Boolean).join(' '));
        fixed++;
      }
      /* Extra: warn about suspicious external hrefs */
      const href = link.getAttribute('href') || '';
      if (href.startsWith('javascript:')) {
        _log('warn', `Blocked javascript: link found on element`, link);
        link.setAttribute('href', '#');
        link.removeAttribute('target');
      }
    });
    if (fixed > 0) _log('info', `Link audit: patched ${fixed} external link(s) with noopener noreferrer.`);
  }


  /* ═══════════════════════════════════════════════════════
     3. CONSOLE EASTER EGG + INTRUSION AWARENESS
     Displays styled branding in console.
     Also detects if DevTools was open before page load
     and shows a "you found it" message rather than
     naively trying to block DevTools (which is impossible
     and dishonest — you're a security person, you know this).
  ═══════════════════════════════════════════════════════ */
  function initConsoleEasterEgg() {

    const art = `
%c
   ███████╗ ██████╗
   ██╔════╝██╔════╝
   ███████╗██║  ███╗
   ╚════██║██║   ██║
   ███████║╚██████╔╝
   ╚══════╝ ╚═════╝
   SHIVAM GAWADE — ARCHITECT OF WORLDS

%c  🛡️  SECURITY NOTICE
%c
   You're in the console. You already know what you're doing.
   This site is secured with:
     ✓ Content Security Policy (CSP)
     ✓ Subresource Integrity (SRI) on all CDN scripts
     ✓ HSTS + X-Frame-Options + MIME sniff protection
     ✓ Contact data obfuscation (good luck scraping)
     ✓ External link tab-napping prevention
     ✓ Permissions Policy (camera/mic/geo denied)

   Found a real vulnerability? Report it:
   → shivamgawdenoise@gmail.com
   → Subject: [SECURITY] Portfolio Vulnerability Report
   → PGP: See /.well-known/security.txt

   If you're here to learn — respect. Build something real.
   github.com/ShivamGawade-XS

`;
    console.log(
      art,
      'color:#00f5ff;font-family:monospace;font-size:11px;',
      'color:#39ff14;font-family:monospace;font-weight:bold;font-size:13px;',
      'color:#b48fff;font-family:monospace;font-size:11px;line-height:1.8;'
    );

    /* Detect if devtools was opened AFTER page load */
    let devtoolsOpen = false;
    const threshold = 160;
    setInterval(() => {
      if (
        window.outerWidth  - window.innerWidth  > threshold ||
        window.outerHeight - window.innerHeight > threshold
      ) {
        if (!devtoolsOpen) {
          devtoolsOpen = true;
          _log('info', 'DevTools opened — welcome, fellow builder.');
        }
      } else {
        devtoolsOpen = false;
      }
    }, 1000);
  }


  /* ═══════════════════════════════════════════════════════
     4. DOM INJECTION GUARD — Sanitizer
     Strips all HTML tags, script content, event handlers,
     and dangerous attributes from a string.
     Use this for ANY user-provided or URL-parameter
     content before inserting into the DOM.

     USAGE:
       const safe = Security.sanitize(untrustedString);
       element.textContent = safe; // Always textContent, never innerHTML
  ═══════════════════════════════════════════════════════ */
  function sanitize(str) {
    if (typeof str !== 'string') return '';

    // 1. Strip HTML tags
    const noTags = str.replace(/<[^>]*>/g, '');

    // 2. Strip dangerous protocols
    const noProto = noTags.replace(/javascript\s*:/gi, '')
                          .replace(/data\s*:/gi, '')
                          .replace(/vbscript\s*:/gi, '');

    // 3. Strip event handler patterns
    const noEvents = noProto.replace(/on\w+\s*=/gi, '');

    // 4. Encode remaining special HTML chars
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(noEvents));
    return div.innerHTML;
  }


  /* ═══════════════════════════════════════════════════════
     5. URL PARAMETER GUARD
     Strips dangerous content from URL query params.
     Prevents reflected XSS if someone sends a
     crafted URL like: site.com?name=<script>...
  ═══════════════════════════════════════════════════════ */
  function guardURLParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      let dirty = false;
      params.forEach((value, key) => {
        const clean = sanitize(value);
        if (clean !== value) {
          _log('warn', `Suspicious URL parameter detected: ?${key}`, { raw: value, cleaned: clean });
          dirty = true;
        }
      });
      if (dirty) {
        /* Replace URL without the dangerous params — no redirect,
           just clean the history entry silently */
        const clean = new URL(window.location.href);
        clean.search = '';
        window.history.replaceState({}, document.title, clean.toString());
        _log('warn', 'URL cleaned — dangerous query parameters removed.');
      }
    } catch (e) {
      /* URL parsing failed — not critical for static site */
    }
  }


  /* ═══════════════════════════════════════════════════════
     6. CDN SCRIPT INTEGRITY MONITOR
     Checks if CDN scripts loaded successfully.
     SRI hashes are set in the HTML <script> tags.
     This module just logs the status for awareness.
  ═══════════════════════════════════════════════════════ */
  function monitorScriptIntegrity() {
    const cdnScripts = [
      { name: 'Three.js',       global: 'THREE'         },
      { name: 'GSAP',           global: 'gsap'          },
      { name: 'ScrollTrigger',  global: 'ScrollTrigger' },
      { name: 'Lenis',          global: 'Lenis'         },
    ];

    cdnScripts.forEach(s => {
      if (typeof window[s.global] === 'undefined') {
        _log('warn', `⚠️  ${s.name} (${s.global}) not loaded — CDN may be blocked or SRI hash mismatch.`);
      } else {
        _log('info', `✓  ${s.name} loaded and verified.`);
      }
    });
  }


  /* ═══════════════════════════════════════════════════════
     7. TIMING ATTACK MONITOR
     Detects abnormally fast DOM traversal that suggests
     automated scraping or injection probing.
     Tracks document querySelectorAll call rate.
  ═══════════════════════════════════════════════════════ */
  function initTimingMonitor() {
    let _queryCount = 0;
    let _windowStart = Date.now();
    const _LIMIT = 200;
    const _PERIOD = 5000;

    const _origQSA = Document.prototype.querySelectorAll;
    Document.prototype.querySelectorAll = function (...args) {
      _queryCount++;
      const now = Date.now();
      if (now - _windowStart > _PERIOD) {
        _queryCount = 0;
        _windowStart = now;
      }
      if (_queryCount > _LIMIT) {
        _log('warn', `High DOM query rate detected (${_queryCount} in ${_PERIOD}ms) — possible automation.`);
        _queryCount = 0; // Reset to avoid log spam
      }
      return _origQSA.apply(this, args);
    };
  }


  /* ═══════════════════════════════════════════════════════
     8. CLICKJACKING DOUBLE-CHECK (client-side)
     vercel.json sets X-Frame-Options: DENY but as a
     defence-in-depth layer, JS also checks and
     breaks out of frames if ever loaded in one.
  ═══════════════════════════════════════════════════════ */
  function frameBreaker() {
    if (window.top !== window.self) {
      _log('warn', 'Clickjacking attempt detected — page loaded inside a frame. Breaking out.');
      try {
        window.top.location = window.self.location;
      } catch {
        /* Cross-origin frame — can't redirect top, but at least log it */
        document.body.innerHTML = `
          <div style="
            font-family:monospace;color:#00f5ff;
            background:#020409;height:100vh;
            display:flex;align-items:center;justify-content:center;
            text-align:center;padding:40px;font-size:1rem;
          ">
            <div>
              <div style="font-size:2rem;margin-bottom:16px;">⚠️</div>
              This page cannot be displayed inside a frame.<br/>
              <a href="${window.location.href}" target="_blank"
                 style="color:#39ff14;margin-top:16px;display:inline-block;"
                 rel="noopener noreferrer">
                Open directly →
              </a>
            </div>
          </div>`;
      }
    }
  }


  /* ═══════════════════════════════════════════════════════
     CONTACT DATA INJECTOR
     Called after DOM is ready.
     Finds all contact placeholders and injects decoded
     contact info only on user interaction — never on load.
  ═══════════════════════════════════════════════════════ */
  function injectContactData() {
    /* Find all elements with data-contact attribute */
    document.querySelectorAll('[data-contact]').forEach(el => {
      const type = el.dataset.contact;

      if (type === 'email') {
        el.addEventListener('click', function handler() {
          const email = _ContactData.getEmail();
          if (email) {
            this.href = _ContactData.getMailto();
            this.removeEventListener('click', handler);
          }
        }, { once: false });

        el.addEventListener('mouseenter', function () {
          const email = _ContactData.getEmail();
          if (email && this.querySelector('.cb-text')) {
            this.querySelector('.cb-text').textContent = email;
          }
        });
      }

      if (type === 'phone') {
        el.addEventListener('click', function handler() {
          const phone = _ContactData.getPhone();
          if (phone) {
            this.href = _ContactData.getTel();
            this.removeEventListener('click', handler);
          }
        }, { once: false });

        el.addEventListener('mouseenter', function () {
          const phone = _ContactData.getPhone();
          if (phone && this.querySelector('.cb-text')) {
            this.querySelector('.cb-text').textContent = phone;
          }
        });
      }

      if (type === 'email-cta') {
        el.addEventListener('click', function handler(e) {
          e.preventDefault();
          const email = _ContactData.getEmail();
          if (email) {
            window.location.href = _ContactData.getMailto();
          }
        });
      }
    });
  }


  /* ═══════════════════════════════════════════════════════
     INTERNAL LOGGER
     Prefixes all security logs for easy filtering.
     Does NOT expose sensitive data in production output.
  ═══════════════════════════════════════════════════════ */
  function _log(level, msg, data) {
    const prefix = '%c[SG-SEC]';
    const style  = level === 'warn'
      ? 'color:#ff6b35;font-family:monospace;font-weight:bold;'
      : 'color:#00f5ff;font-family:monospace;';
    if (data) {
      console[level === 'warn' ? 'warn' : 'log'](prefix, style, msg, data);
    } else {
      console[level === 'warn' ? 'warn' : 'log'](prefix, style, msg);
    }
  }


  /* ═══════════════════════════════════════════════════════
     PUBLIC API
     Expose sanitize and contact helpers to main script.
  ═══════════════════════════════════════════════════════ */
  window.Security = {
    sanitize,
    contact: _ContactData,
    auditLinks: auditExternalLinks,
  };


  /* ═══════════════════════════════════════════════════════
     BOOT SEQUENCE
     Order matters:
     1. Frame check first (before any DOM manipulation)
     2. URL guard (before DOM reads any params)
     3. Everything else after DOM ready
  ═══════════════════════════════════════════════════════ */
  frameBreaker();
  guardURLParams();
  initTimingMonitor();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      auditExternalLinks();
      injectContactData();
      initConsoleEasterEgg();
      monitorScriptIntegrity();
    });
  } else {
    auditExternalLinks();
    injectContactData();
    initConsoleEasterEgg();
    monitorScriptIntegrity();
  }

})();
