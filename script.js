// Portfolio script: background particles, themes, welcome screen, nav highlight.
(function () {
    'use strict';

    var root = document.documentElement;
    var rand = Math.random;

    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
    };

    var THEMES = ['ember', 'midnight', 'aurora', 'sakura', 'matrix', 'sunset', 'ice', 'mono'];
    var THEME_NAMES = { ember: 'Ember', midnight: 'Midnight', aurora: 'Aurora', sakura: 'Sakura', matrix: 'Matrix', sunset: 'Sunset', ice: 'Ice', mono: 'Mono' };
    var EFFECTS = ['stars', 'snow', 'rain', 'matrix', 'embers', 'fireflies', 'off'];
    var EFFECT_NAMES = { stars: 'Stars', snow: 'Snow', rain: 'Rain', matrix: 'Matrix', embers: 'Embers', fireflies: 'Fireflies', off: 'Off' };

    var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

    /* =====================================================================
       Background particles
       ===================================================================== */
    var canvas = document.getElementById('fx');
    var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    var W = 0, H = 0, parts = [], colors = { a: '#ffffff', b: '#ffffff' };
    var mode = 'stars', raf = 0, last = 0, acc = 0;
    var matrixCols = [], MATRIX_SIZE = 16, MATRIX_CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789';

    function readColors() {
        var cs = getComputedStyle(root);
        colors.a = cs.getPropertyValue('--accent').trim() || '#ffffff';
        colors.b = cs.getPropertyValue('--accent-2').trim() || '#ffffff';
    }

    var effects = {
        stars: {
            setup: function () {
                var n = Math.min(260, Math.floor(W * H / 7000));
                parts = [];
                for (var i = 0; i < n; i++) {
                    parts.push({ x: rand() * W, y: rand() * H, r: rand() * 1.2 + 0.3, p: rand() * 6.28, s: rand() * 0.03 + 0.008, big: rand() < 0.1 });
                }
            },
            draw: function (dt) {
                ctx.clearRect(0, 0, W, H);
                var k = dt / 16.7, i, p;
                ctx.fillStyle = colors.b;
                ctx.shadowBlur = 0;
                for (i = 0; i < parts.length; i++) {
                    p = parts[i];
                    p.p += p.s * k;
                    if (p.big) continue;
                    ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(p.p));
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
                }
                ctx.shadowColor = colors.a;
                ctx.shadowBlur = 10;
                for (i = 0; i < parts.length; i++) {
                    p = parts[i];
                    if (!p.big) continue;
                    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(p.p));
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 0.6, 0, 6.2832); ctx.fill();
                }
                ctx.shadowBlur = 0;
                ctx.globalAlpha = 1;
            }
        },

        snow: {
            setup: function () {
                var n = Math.min(160, Math.floor(W * H / 12000));
                parts = [];
                for (var i = 0; i < n; i++) parts.push({ x: rand() * W, y: rand() * H, r: rand() * 2.2 + 0.8, vy: rand() * 0.7 + 0.35, ph: rand() * 6.28, sw: rand() * 0.012 + 0.004 });
            },
            draw: function (dt) {
                ctx.clearRect(0, 0, W, H);
                var k = dt / 16.7;
                ctx.fillStyle = colors.b;
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    p.y += p.vy * k;
                    p.ph += p.sw * k;
                    p.x += Math.sin(p.ph) * 0.5 * k;
                    if (p.y > H + 5) { p.y = -5; p.x = rand() * W; }
                    ctx.globalAlpha = 0.35 + p.r / 5;
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
        },

        rain: {
            setup: function () {
                var n = Math.min(220, Math.floor(W * H / 6500));
                parts = [];
                for (var i = 0; i < n; i++) parts.push({ x: rand() * (W + 120), y: rand() * H, len: rand() * 14 + 8, vy: rand() * 9 + 11 });
            },
            draw: function (dt) {
                ctx.clearRect(0, 0, W, H);
                var k = dt / 16.7;
                ctx.strokeStyle = colors.a;
                ctx.lineWidth = 1;
                ctx.globalAlpha = 0.4;
                ctx.beginPath();
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    p.y += p.vy * k;
                    p.x -= p.vy * 0.12 * k;
                    if (p.y > H + 20) { p.y = -20; p.x = rand() * (W + 120); }
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x + p.len * 0.12, p.y - p.len);
                }
                ctx.stroke();
                ctx.globalAlpha = 1;
            }
        },

        matrix: {
            setup: function () {
                var cols = Math.ceil(W / MATRIX_SIZE);
                matrixCols = [];
                for (var i = 0; i < cols; i++) matrixCols.push(Math.floor(rand() * -40) + rand() * (H / MATRIX_SIZE));
                ctx.clearRect(0, 0, W, H);
            },
            draw: function (dt) {
                acc += dt;
                if (acc < 55) return;
                acc = 0;
                // Fade what is already drawn so each column leaves a trail, without painting a background.
                ctx.globalCompositeOperation = 'destination-out';
                ctx.fillStyle = 'rgba(0, 0, 0, 0.09)';
                ctx.fillRect(0, 0, W, H);
                ctx.globalCompositeOperation = 'source-over';
                ctx.font = MATRIX_SIZE + 'px "JetBrains Mono", monospace';
                for (var i = 0; i < matrixCols.length; i++) {
                    var y = matrixCols[i] * MATRIX_SIZE;
                    var ch = MATRIX_CHARS.charAt(Math.floor(rand() * MATRIX_CHARS.length));
                    ctx.fillStyle = colors.a;
                    ctx.globalAlpha = 0.85;
                    ctx.fillText(ch, i * MATRIX_SIZE, y);
                    ctx.fillStyle = colors.b;
                    ctx.globalAlpha = 1;
                    ctx.fillText(ch, i * MATRIX_SIZE, y);
                    if (y > H && rand() > 0.975) matrixCols[i] = 0; else matrixCols[i]++;
                }
                ctx.globalAlpha = 1;
            }
        },

        embers: {
            setup: function () {
                var n = Math.min(70, Math.floor(W * H / 18000));
                parts = [];
                for (var i = 0; i < n; i++) parts.push(newEmber(true));
            },
            draw: function (dt) {
                ctx.clearRect(0, 0, W, H);
                var k = dt / 16.7;
                ctx.shadowColor = colors.a;
                ctx.shadowBlur = 12;
                ctx.fillStyle = colors.a;
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    p.y -= p.vy * k;
                    p.ph += 0.03 * k;
                    p.x += Math.sin(p.ph) * 0.4 * k;
                    p.life -= 0.0025 * k;
                    if (p.life <= 0 || p.y < -10) { parts[i] = p = newEmber(false); }
                    ctx.globalAlpha = Math.max(0, p.life) * (0.6 + 0.4 * Math.sin(p.ph * 3));
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
                }
                ctx.shadowBlur = 0;
                ctx.globalAlpha = 1;
            }
        },

        fireflies: {
            setup: function () {
                var n = Math.min(40, Math.floor(W * H / 30000) + 12);
                parts = [];
                for (var i = 0; i < n; i++) parts.push({ x: rand() * W, y: rand() * H, a: rand() * 6.28, sp: rand() * 0.4 + 0.15, ph: rand() * 6.28, r: rand() * 1.4 + 1 });
            },
            draw: function (dt) {
                ctx.clearRect(0, 0, W, H);
                var k = dt / 16.7;
                ctx.shadowColor = colors.b;
                ctx.shadowBlur = 16;
                ctx.fillStyle = colors.b;
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    p.a += (rand() - 0.5) * 0.15 * k;
                    p.x += Math.cos(p.a) * p.sp * k;
                    p.y += Math.sin(p.a) * p.sp * k;
                    p.ph += 0.02 * k;
                    if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
                    if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
                    ctx.globalAlpha = 0.15 + 0.85 * Math.pow(Math.max(0, Math.sin(p.ph)), 2);
                    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
                }
                ctx.shadowBlur = 0;
                ctx.globalAlpha = 1;
            }
        },

        off: {
            setup: function () { parts = []; if (ctx) ctx.clearRect(0, 0, W, H); },
            draw: function () {}
        }
    };

    function newEmber(anywhere) {
        return { x: rand() * W, y: anywhere ? rand() * H : H + rand() * 20, r: rand() * 1.8 + 0.7, vy: rand() * 0.8 + 0.3, ph: rand() * 6.28, life: anywhere ? rand() : 0.6 + rand() * 0.4 };
    }

    function resize() {
        if (!ctx) return;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.floor(W * dpr);
        canvas.height = Math.floor(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        effects[mode].setup();
    }

    function loop(ts) {
        raf = requestAnimationFrame(loop);
        var dt = Math.min(50, ts - (last || ts));
        last = ts;
        effects[mode].draw(dt);
    }

    function startLoop() {
        if (!ctx || raf || mode === 'off' || document.hidden) return;
        last = 0;
        raf = requestAnimationFrame(loop);
    }

    function stopLoop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    }

    function setEffect(name, save) {
        if (EFFECTS.indexOf(name) < 0) name = 'stars';
        mode = name;
        if (save !== false) store.set('zach-fx', name);
        stopLoop();
        acc = 0;
        if (ctx) { readColors(); effects[mode].setup(); }
        startLoop();
        markPressed('#fx-chips .chip', function (el) { return el.dataset.fx === mode; });
    }

    /* =====================================================================
       Themes
       ===================================================================== */
    function setTheme(name) {
        if (THEMES.indexOf(name) < 0) name = 'ember';
        root.dataset.theme = name;
        store.set('zach-theme', name);
        readColors();
        markPressed('#theme-swatches .swatch', function (el) { return el.dataset.theme === name; });
    }

    function markPressed(selector, test) {
        document.querySelectorAll(selector).forEach(function (el) {
            el.setAttribute('aria-pressed', String(test(el)));
        });
    }

    /* =====================================================================
       Style menu
       ===================================================================== */
    var styleBtn = document.getElementById('style-btn');
    var stylePanel = document.getElementById('style-panel');
    var swatchBox = document.getElementById('theme-swatches');
    var chipBox = document.getElementById('fx-chips');

    if (swatchBox) {
        THEMES.forEach(function (t) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'swatch';
            b.dataset.theme = t;           // each swatch previews its own theme colors
            b.title = THEME_NAMES[t];
            b.setAttribute('aria-label', THEME_NAMES[t] + ' theme');
            b.setAttribute('aria-pressed', 'false');
            b.addEventListener('click', function () { setTheme(t); });
            swatchBox.appendChild(b);
        });
    }

    if (chipBox) {
        EFFECTS.forEach(function (name) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'chip';
            b.dataset.fx = name;
            b.textContent = EFFECT_NAMES[name];
            b.setAttribute('aria-pressed', 'false');
            b.addEventListener('click', function () { setEffect(name); });
            chipBox.appendChild(b);
        });
    }

    function setPanel(open) {
        if (!stylePanel || !styleBtn) return;
        stylePanel.hidden = !open;
        styleBtn.setAttribute('aria-expanded', String(open));
    }

    if (styleBtn && stylePanel) {
        styleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            setPanel(stylePanel.hidden);
        });
        document.addEventListener('click', function (e) {
            if (!stylePanel.hidden && !stylePanel.contains(e.target) && e.target !== styleBtn) setPanel(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !stylePanel.hidden) { setPanel(false); styleBtn.focus(); }
        });
    }

    /* =====================================================================
       Welcome screen
       ===================================================================== */
    var welcome = document.getElementById('welcome');
    var enterBtn = document.getElementById('welcome-enter');

    function closeWelcome() {
        if (!welcome || !root.classList.contains('welcome-pending')) return;
        try { sessionStorage.setItem('zach-welcomed', '1'); } catch (e) { /* ignore */ }
        welcome.classList.add('leaving');
        document.removeEventListener('keydown', welcomeKeys);
        setTimeout(function () {
            root.classList.remove('welcome-pending');
            welcome.classList.remove('leaving');
            welcome.style.display = '';
        }, reduceMotion.matches ? 0 : 500);
    }

    function welcomeKeys(e) {
        if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); closeWelcome(); }
        else if (e.key === 'Tab') { e.preventDefault(); if (enterBtn) enterBtn.focus(); }   // keep focus inside the dialog
    }

    if (welcome && root.classList.contains('welcome-pending')) {
        var hello = document.getElementById('welcome-hello');
        var hour = new Date().getHours();
        if (hello) hello.textContent = hour < 5 ? 'Up late?' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
        welcome.style.animation = 'none';          // the script is running, so the no-script safety fade isn't needed
        if (enterBtn) { enterBtn.addEventListener('click', closeWelcome); enterBtn.focus(); }
        document.addEventListener('keydown', welcomeKeys);
    }

    /* =====================================================================
       Nav highlight, footer year, screenshot fallback
       ===================================================================== */
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    var links = document.querySelectorAll('nav a[data-section]');
    var sections = [];
    links.forEach(function (link) {
        var section = document.getElementById(link.dataset.section);
        if (section) sections.push({ link: link, section: section });
    });

    function setCurrent(active) {
        links.forEach(function (link) {
            if (link === active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }

    if ('IntersectionObserver' in window && sections.length) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var match = sections.find(function (s) { return s.section === entry.target; });
                if (match) setCurrent(match.link);
            });
        }, { rootMargin: '-35% 0px -55% 0px' });
        sections.forEach(function (s) { observer.observe(s.section); });
        window.addEventListener('scroll', function () { if (window.scrollY < 120) setCurrent(null); }, { passive: true });
    }

    document.querySelectorAll('.shot img').forEach(function (img) {
        function hide() { var f = img.closest('figure'); if (f) f.hidden = true; }
        img.addEventListener('error', hide);
        if (img.complete && img.naturalWidth === 0) hide();
    });

    /* =====================================================================
       Link picker modal
       ===================================================================== */
    document.querySelectorAll('[data-open-links]').forEach(function (btn) {
        var modal = document.getElementById(btn.dataset.openLinks);
        if (!modal) return;

        // Show each link's address (without https://) under its name.
        modal.querySelectorAll('.link-list a').forEach(function (a) {
            var url = a.querySelector('.link-url');
            if (url) url.textContent = a.href.replace(/^https?:\/\//, '').replace(/\/$/, '');
        });

        // Browsers without <dialog> support: just open the first link.
        if (typeof modal.showModal !== 'function') {
            btn.addEventListener('click', function () {
                var first = modal.querySelector('.link-list a');
                if (first) window.open(first.href, '_blank', 'noopener');
            });
            return;
        }

        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            setPanel(false);
            modal.showModal();
            var first = modal.querySelector('.link-list a');
            if (first) first.focus();
        });

        modal.addEventListener('click', function (e) {
            if (e.target === modal || e.target.closest('[data-close-modal]')) modal.close();   // backdrop or close button
        });

        modal.addEventListener('close', function () { btn.focus(); });

        modal.querySelectorAll('.copy-btn').forEach(function (copy) {
            copy.addEventListener('click', function () {
                var a = copy.parentElement.querySelector('a');
                if (!a) return;
                function done(ok) {
                    copy.textContent = ok ? 'Copied' : 'Failed';
                    setTimeout(function () { copy.textContent = 'Copy'; }, 1400);
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(a.href).then(function () { done(true); }, function () { done(false); });
                } else {
                    var t = document.createElement('textarea');
                    t.value = a.href; modal.appendChild(t); t.select();
                    var ok = false; try { ok = document.execCommand('copy'); } catch (err) {}
                    modal.removeChild(t); done(ok);
                }
            });
        });
    });

    /* =====================================================================
       Start
       ===================================================================== */
    setTheme(root.dataset.theme || store.get('zach-theme') || 'ember');

    var savedFx = store.get('zach-fx');
    var startFx = savedFx || (reduceMotion.matches ? 'off' : 'stars');   // visitors who prefer less motion start with it off
    resize();
    setEffect(startFx, false);

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopLoop(); else startLoop();
    });
})();
