/* Ahmed Nabil — portfolio interactions.
   Everything here is enhancement: the page reads fine without it. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Letter-by-letter hero reveal
  var h = document.getElementById('name');
  if (h && !reduce) {
    var d = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split('').forEach(function (ch) {
            var s = document.createElement('span');
            s.className = 'ch';
            s.textContent = ch === ' ' ? '\u00a0' : ch;
            s.style.transitionDelay = (d++ * 55) + 'ms';
            frag.appendChild(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) {
          split(c);
        }
      });
    })(h);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { h.classList.add('in'); });
    });
  }

  // Scroll reveals, with a no-observer fallback so nothing stays hidden
  var items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
  }

  // Scroll progress
  var bar = document.getElementById('bar');
  var tick = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    tick = false;
  }
  window.addEventListener('scroll', function () {
    if (!tick) { tick = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Year
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
