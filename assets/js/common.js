(function () {
    'use strict';
    var root = document.documentElement;
    var calm = matchMedia('(prefers-reduced-motion: reduce)');

    /* Theme: follows the system until the visitor picks one. */
    var toggle = document.querySelector('[data-theme-toggle]');
    if (toggle) toggle.addEventListener('click', function () {
        var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
        root.dataset.theme = dark ? 'light' : 'dark';
        try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    });

    /* Header slips away while reading down and returns on the way up. */
    var bar = document.querySelector('[data-topbar]');
    var last = scrollY;
    addEventListener('scroll', function () {
        var y = Math.max(scrollY, 0);
        bar.classList.toggle('is-stuck', y > 8);
        if (Math.abs(y - last) < 6) return;
        bar.classList.toggle('is-away', y > last && y > 160);
        last = y;
    }, { passive: true });

    /* Reveal on scroll, and draw the cover art the first time it is seen. */
    var targets = document.querySelectorAll('[data-reveal], .pub__media, .post-cover');
    if (calm.matches || !('IntersectionObserver' in window)) {
        targets.forEach(function (el) { el.classList.add('is-in'); });
    } else {
        var seen = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                seen.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -6% 0px' });
        targets.forEach(function (el) { seen.observe(el); });
    }

    /* "Show earlier items" */
    document.querySelectorAll('[data-show-all]').forEach(function (button) {
        button.addEventListener('click', function () {
            document.getElementById(button.dataset.showAll).classList.add('is-open');
            button.remove();
        });
    });

    /* Publication filter, mirrored in the URL hash so areas can be linked to. */
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    function apply(topic) {
        chips.forEach(function (chip) { chip.setAttribute('aria-pressed', String(chip.dataset.filter === topic)); });
        document.querySelectorAll('[data-year]').forEach(function (year) {
            var any = false;
            year.querySelectorAll('[data-topic]').forEach(function (pub) {
                pub.hidden = topic !== 'all' && pub.dataset.topic !== topic;
                pub.classList.toggle('is-first', !pub.hidden && !any);
                any = any || !pub.hidden;
            });
            year.hidden = !any;
        });
    }
    function fromHash() {
        var id = location.hash.slice(1);
        if (chips.some(function (chip) { return chip.dataset.filter === id; })) apply(id);
        else if (!id) apply('all');
    }
    if (chips.length) {
        chips.forEach(function (chip) {
            chip.addEventListener('click', function () {
                var topic = chip.dataset.filter;
                history.replaceState(null, '', topic === 'all' ? location.pathname : '#' + topic);
                if (document.startViewTransition && !calm.matches) document.startViewTransition(function () { apply(topic); });
                else apply(topic);
            });
        });
        addEventListener('hashchange', fromHash);
        fromHash();
    }
})();
