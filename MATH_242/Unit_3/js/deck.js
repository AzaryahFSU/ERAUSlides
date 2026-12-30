(() => {
  'use strict';

  const deck = window.Reveal;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealAfterBullets() {
    document.querySelectorAll('[data-reveal-bullets]').forEach(list => {
      const bullets = [...list.children].filter(item => item.tagName === 'LI');
      bullets.forEach((item, index) => {
        item.classList.add('fragment', 'fade-in');
        item.dataset.fragmentIndex = index + 1;
      });

      list.closest('section').querySelectorAll('[data-reveal-with]').forEach(item => {
        const step = item.dataset.revealWith;
        item.classList.add('fragment', 'fade-in');
        item.dataset.fragmentIndex = step === 'last' ? bullets.length
          : step === 'after' ? bullets.length + 1
          : Number(step);
      });
    });
  }

  function bindGalleries() {
    const galleries = new Map();

    document.querySelectorAll('[data-gallery]').forEach(gallery => {
      const picture = gallery.querySelector('[data-gallery-image]');
      const sources = (gallery.dataset.sources || '').trim().split(/\s+/).filter(Boolean);
      const items = [...gallery.querySelectorAll('[data-gallery-item]')];
      const length = picture ? sources.length : items.length;
      if (!length) return;

      const previous = gallery.querySelector('[data-previous]');
      const next = gallery.querySelector('[data-next]');
      const counter = gallery.querySelector('[data-gallery-counter]');
      let current = 0;

      function render() {
        if (picture) {
          picture.src = sources[current];
          const descriptions = (gallery.dataset.imageAlts || '').split('|');
          picture.alt = descriptions[current] || gallery.dataset.gallery + ' ' + (current + 1);
        } else {
          items.forEach((item, index) => { item.hidden = index !== current; });
        }

        counter.textContent = picture || gallery.hasAttribute('data-gallery-figures')
          ? (current + 1) + ' / ' + length
          : gallery.dataset.gallery + ' ' + (current + 1) + ' of ' + length;
        const atEnd = current === length - 1;
        previous.setAttribute('aria-label', current === 0 ? 'Previous slide or bullet' : 'Previous item');
        next.classList.toggle('is-boundary', atEnd);
        next.setAttribute('aria-label', atEnd ? 'Next slide' : 'Next item');
      }

      function move(step) {
        const target = current + step;
        if (target < 0) deck.prev();
        else if (target >= length) deck.next();
        else {
          current = target;
          render();
        }
      }

      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));
      galleries.set(gallery, move);
      render();
    });

    document.addEventListener('keydown', event => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest?.('input, select, textarea, [contenteditable="true"]')) return;
      if (!deck.getConfig().keyboard || deck.isOverview() || deck.isPaused()) return;

      const active = deck.getCurrentSlide()?.querySelector('[data-gallery]:not(.fragment), [data-gallery].visible');
      const move = galleries.get(active);
      if (!move) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      move(direction);
    }, true);
  }
  function bindStarfield() {
    const canvas = document.querySelector('[data-starfield]');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const slide = canvas.closest('section');
    const {width, height} = canvas;
    const cx = width / 2, cy = height / 2;
    const makeStar = (z = Math.random()) => ({x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z});
    const stars = Array.from({length: 230}, () => makeStar());
    let frame = 0, last = 0;

    function draw(elapsed) {
      ctx.fillStyle = '#080f25';
      ctx.fillRect(0, 0, width, height);
      for (let index = 0; index < stars.length; index++) {
        const star = stars[index];
        star.z -= elapsed * .3;
        if (star.z <= .05) {
          stars[index] = makeStar(1);
          continue;
        }
        const x = cx + star.x * cx / star.z;
        const y = cy + star.y * cy / star.z;
        if (x < 0 || y < 0 || x > width || y > height) continue;
        ctx.globalAlpha = .24 + .65 * (1 - star.z);
        ctx.fillStyle = index % 5 === 0 ? '#fcca22' : '#dcecff';
        const radius = 1.1 + 1.6 * (1 - star.z);
        ctx.fillRect(x, y, radius, radius);
      }
      ctx.globalAlpha = 1;
    }

    function animate(now) {
      draw(last ? Math.min((now - last) / 1000, .05) : 0);
      last = now;
      frame = requestAnimationFrame(animate);
    }

    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      draw(0);
      if (!reduceMotion && !document.hidden && deck.getCurrentSlide() === slide) {
        frame = requestAnimationFrame(animate);
      }
    }

    deck.on('ready', sync);
    deck.on('slidechanged', sync);
    document.addEventListener('visibilitychange', sync);
  }
  function bindInlineVideos() {
    const videos = [...document.querySelectorAll('[data-reveal-video] video')];
    let active;
    const pauseOtherVideos = current => {
      for (const video of videos) {
        if (video !== current && !video.paused) video.pause();
      }
    };

    for (const video of videos) {
      video.addEventListener('play', () => pauseOtherVideos(video));
    }

    function sync() {
      const revealed = deck.getCurrentSlide()?.querySelectorAll('[data-reveal-video].visible video');
      const next = revealed?.[revealed.length - 1];
      if (next === active) return;
      pauseOtherVideos(next);
      if (active?.readyState) active.currentTime = 0;
      active = next;
      if (active && !reduceMotion) active.play().catch(() => {});
    }

    for (const event of ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden']) {
      deck.on(event, sync);
    }
  }

  function bindMediaDialog() {
    const dialog = document.getElementById('deck-dialog');
    const title = dialog.querySelector('h2');
    const picture = dialog.querySelector('img');
    const player = dialog.querySelector('video');
    const toolPanel = dialog.querySelector('.dialog-tool');
    let trigger;
    let previousKeyboard;

    for (const control of document.querySelectorAll('[data-zoom-image], [data-open-video], [data-open-tool]')) {
      control.addEventListener('click', event => {
        if (dialog.open) return;
        event.preventDefault();
        trigger = control;
        previousKeyboard = deck.getConfig().keyboard;
        const openVideo = control.hasAttribute('data-open-video');
        const tool = control.dataset.openTool;
        picture.hidden = openVideo || Boolean(tool);
        player.hidden = !openVideo;
        toolPanel.hidden = !tool;

        if (openVideo) {
          title.textContent = control.getAttribute('aria-label');
          player.src = control.href;
        } else if (tool) {
          const template = document.getElementById(tool);
          const frame = template.content.querySelector('iframe').cloneNode(true);
          if (frame.dataset.src) frame.src = frame.dataset.src;
          title.textContent = frame.getAttribute('title');
          toolPanel.replaceChildren(frame);
        } else {
          const preview = control.querySelector('img');
          title.textContent = control.dataset.zoomImage;
          picture.src = preview.currentSrc || preview.src;
          picture.alt = preview.alt;
        }

        dialog.showModal();
        deck.configure({ keyboard: false });
        if (openVideo && !reduceMotion) player.play().catch(() => {});
      });
    }

    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      player.pause();
      if (player.readyState) player.currentTime = 0;
      toolPanel.replaceChildren();
      toolPanel.hidden = true;
      deck.configure({ keyboard: previousKeyboard });
      trigger?.focus();
    });
    deck.on('slidechanged', () => { if (dialog.open) dialog.close(); });
  }

  revealAfterBullets();
  bindGalleries();
  bindStarfield();
  bindInlineVideos();
  bindMediaDialog();

  deck.initialize({
    width: 1000,
    height: 750,
    margin: 0,
    minScale: .2,
    maxScale: 2,
    hash: true,
    center: false,
    slideNumber: 'c/t',
    // Preserve native activation when a slide control has keyboard focus.
    keyboardCondition: event => {
      if (event.target?.closest?.('video')) return false;
      const activationKey = event.key === ' ' || event.key === 'Enter';
      return !(activationKey && event.target?.closest?.('button, a[href], summary'));
    },
    transition: reduceMotion ? 'none' : 'slide',
    backgroundTransition: reduceMotion ? 'none' : 'fade',
  });
})();
