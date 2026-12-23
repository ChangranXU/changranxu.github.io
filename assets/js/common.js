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
        var reported = false;
        var seen = new IntersectionObserver(function (entries) {
            reported = true;
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                seen.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -6% 0px' });
        targets.forEach(function (el) { seen.observe(el); });
        /* Never leave content hidden if the browser does not report what is on screen. */
        setTimeout(function () {
            if (!reported) targets.forEach(function (el) { el.classList.add('is-in'); });
        }, 1500);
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
    var track = document.querySelector('[data-chips]');
    function movePill() {
        var on = track.querySelector('[aria-pressed="true"]');
        [['--x', on.offsetLeft], ['--y', on.offsetTop], ['--w', on.offsetWidth], ['--h', on.offsetHeight]].forEach(function (v) {
            track.style.setProperty(v[0], v[1] + 'px');
        });
    }
    function apply(topic) {
        chips.forEach(function (chip) { chip.setAttribute('aria-pressed', String(chip.dataset.filter === topic)); });
        movePill();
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
    /* The list eases in on its own, so the buttons never wait for it. */
    function settle() {
        Array.prototype.filter.call(document.querySelectorAll('.pub'), function (pub) {
            return pub.offsetParent && pub.getBoundingClientRect().top < innerHeight;
        }).forEach(function (pub, i) {
            pub.animate(
                [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
                { duration: 340, delay: i * 45, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }
            );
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
                if (chip.getAttribute('aria-pressed') === 'true') return;
                apply(topic);
                if (!calm.matches) settle();
            });
        });
        addEventListener('hashchange', fromHash);
        fromHash();
        /* When the font arrives or the window resizes, snap into place; glide only on a choice. */
        var snap = function () {
            track.classList.remove('is-ready');
            movePill();
            track.getBoundingClientRect();
            track.classList.add('is-ready');
        };
        if ('ResizeObserver' in window) {
            var fit = new ResizeObserver(snap);
            chips.concat(track).forEach(function (el) { fit.observe(el); });
        } else {
            addEventListener('resize', snap);
            snap();
        }
    }
})();
