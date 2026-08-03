/* Adiva — progressive enhancement. Nothing here is load-bearing. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------------------------------------------------------- header state */
  const header = $('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------------------------------- announcement */
  const items = $$('.announce__item');
  if (items.length > 1) {
    let i = 0;
    setInterval(() => {
      items[i].classList.remove('is-active');
      i = (i + 1) % items.length;
      items[i].classList.add('is-active');
    }, 4000);
  }

  /* ------------------------------------------------------------ drawers */
  const openLayer = (el) => {
    el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => (el.querySelector('input, button, a') || el).focus(), 80);
  };
  const closeLayer = (el) => {
    el.classList.remove('is-open');
    document.body.style.overflow = '';
  };
  $$('[data-open]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const t = $('#' + btn.dataset.open);
      if (t) openLayer(t);
    })
  );
  $$('[data-close]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const l = btn.closest('.drawer, .search-panel');
      if (l) closeLayer(l);
    })
  );
  $$('.drawer__screen').forEach((s) =>
    s.addEventListener('click', () => closeLayer(s.closest('.drawer')))
  );

  /* ------------------------------------------------------- search panel */
  const search = $('#search');
  $$('[data-search-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      if (!search) return;
      search.classList.contains('is-open') ? closeLayer(search) : openLayer(search);
    })
  );

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    $$('.drawer.is-open, .search-panel.is-open').forEach(closeLayer);
  });

  /* ------------------------------------------------- collapsibles (nav) */
  $$('[data-toggle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const panel = $('#' + btn.dataset.toggle);
      if (!panel) return;
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('is-open', !open);
    })
  );

  /* --------------------------------------------------------- accordions */
  $$('.acc__head').forEach((head) =>
    head.addEventListener('click', () => {
      const panel = head.nextElementSibling;
      const open = head.getAttribute('aria-expanded') === 'true';
      head.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('is-open', !open);
    })
  );

  /* ------------------------------------------------------- PDP gallery */
  const stage = $('.gallery__stage img');
  if (stage) {
    $$('.gallery__thumbs button').forEach((thumb) =>
      thumb.addEventListener('click', () => {
        $$('.gallery__thumbs button').forEach((t) => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
        stage.src = thumb.dataset.full || thumb.querySelector('img').src;
      })
    );
  }

  /* ---------------------------------------------------------- swatches */
  $$('.swatches').forEach((group) =>
    $$('button', group).forEach((b) =>
      b.addEventListener('click', () => {
        $$('button', group).forEach((x) => x.classList.remove('is-active'));
        b.classList.add('is-active');
        const label = group.parentElement.querySelector('.pdp__label b');
        if (label) label.textContent = b.getAttribute('aria-label');
      })
    )
  );

  /* -------------------------------------------------------------- qty */
  $$('.qty').forEach((q) => {
    const input = $('input', q);
    $$('button', q).forEach((b) =>
      b.addEventListener('click', () => {
        const next = Math.max(1, (parseInt(input.value, 10) || 1) + (b.dataset.step === 'up' ? 1 : -1));
        input.value = next;
      })
    );
  });

  /* ------------------------------------------------------ sticky ATC */
  const sticky = $('.sticky-atc');
  const buyRow = $('[data-buy-row]');
  if (sticky && buyRow && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([e]) => sticky.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0),
      { threshold: 0 }
    ).observe(buyRow);
  }

  /* ---------------------------------------------------------- reveal --
     Opt-in: the CSS only hides things once `reveal-armed` is set, and every
     failure path removes it, so content can never be stranded invisible. */
  const disarm = () => root.classList.remove('reveal-armed');
  const targets = $$('[data-reveal]');
  if (targets.length) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      disarm();
    } else {
      root.classList.add('reveal-armed');
      let reported = false;
      const io = new IntersectionObserver(
        (entries) => {
          reported = true;
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.style.transitionDelay = (e.target.dataset.revealDelay || 0) + 'ms';
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px' }
      );
      targets.forEach((t) => io.observe(t));
      setTimeout(() => { if (!reported) disarm(); }, 1200);
      window.addEventListener('load', () =>
        setTimeout(() => {
          if (root.classList.contains('reveal-armed') && !$('[data-reveal].is-in')) disarm();
        }, 2000)
      );
    }
  }

  /* -------------------------------------------------- stagger children */
  $$('[data-stagger]').forEach((g) =>
    $$('[data-reveal]', g).forEach((c, i) => (c.dataset.revealDelay = Math.min(i * 60, 420)))
  );

  /* ------------------------------------------------------ reel preview */
  $$('.reel').forEach((reel) => {
    const v = $('video', reel);
    if (!v) return;
    reel.addEventListener('mouseenter', () => v.play().catch(() => {}));
    reel.addEventListener('mouseleave', () => { v.pause(); v.currentTime = 0; });
  });
})();
