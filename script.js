// Portfolio script: theme toggle, current-section highlight, footer year, screenshot fallback.
(function () {
    'use strict';

    var root = document.documentElement;
    var STORAGE_KEY = 'zach-theme';

    /* ---------- Theme toggle ---------- */
    var toggle = document.getElementById('theme-toggle');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function currentTheme() {
        return root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
    }

    function updateToggleLabel() {
        if (!toggle) return;
        toggle.textContent = currentTheme() === 'dark' ? 'Light mode' : 'Dark mode';
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            var next = currentTheme() === 'dark' ? 'light' : 'dark';
            root.dataset.theme = next;
            try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* storage unavailable */ }
            updateToggleLabel();
        });
        // If the visitor hasn't chosen, follow their system setting when it changes.
        systemDark.addEventListener('change', updateToggleLabel);
        updateToggleLabel();
    }

    /* ---------- Footer year ---------- */
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    /* ---------- Highlight the nav link for the section in view ---------- */
    var links = document.querySelectorAll('nav a[data-section]');
    var sections = [];
    links.forEach(function (link) {
        var section = document.getElementById(link.dataset.section);
        if (section) sections.push({ link: link, section: section });
    });

    function setCurrent(activeLink) {
        links.forEach(function (link) {
            if (link === activeLink) link.setAttribute('aria-current', 'true');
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

        // Clear the highlight when scrolled back to the top intro.
        window.addEventListener('scroll', function () {
            if (window.scrollY < 120) setCurrent(null);
        }, { passive: true });
    }

    /* ---------- Hide the screenshot block if the image is missing ---------- */
    document.querySelectorAll('.shot img').forEach(function (img) {
        function hide() {
            var figure = img.closest('figure');
            if (figure) figure.hidden = true;
        }
        img.addEventListener('error', hide);
        if (img.complete && img.naturalWidth === 0) hide();
    });
})();
