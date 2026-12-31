(() => {
  'use strict';

  const deck = window.Reveal;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = motionPreference.matches;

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

  function bindAnswerTiles() {
    document.querySelectorAll('.answer-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const visible = tile.getAttribute('aria-expanded') !== 'true';
        tile.setAttribute('aria-expanded', String(visible));
        tile.querySelector('.tile-answer').setAttribute('aria-hidden', String(!visible));
      });
    });
  }

  function bindDialog() {
    const dialog = document.querySelector('#deck-dialog');
    if (!dialog) return;
    const dialogTitle = dialog.querySelector('h2');
    const image = dialog.querySelector('img');
    const activity = dialog.querySelector('iframe');
    let trigger;
    let previousKeyboard;
    let activityUrl;

    document.querySelectorAll('[data-zoom-image], [data-open-activity]').forEach(button => {
      button.addEventListener('click', () => {
        if (dialog.open) return;
        trigger = button;
        previousKeyboard = deck.getConfig().keyboard;
        const showActivity = button.hasAttribute('data-open-activity');
        activity.hidden = !showActivity;
        image.hidden = showActivity;

        if (showActivity) {
          dialogTitle.textContent = activity.title;
          if (!activity.hasAttribute('srcdoc') && activityUrl !== activity.dataset.src) {
            activityUrl = activity.dataset.src;
            activity.src = activityUrl;
          }
        } else {
          const source = button.querySelector('img');
          dialogTitle.textContent = button.dataset.zoomImage;
          image.src = button.dataset.zoomSrc || source?.currentSrc || source?.src;
          image.alt = button.dataset.zoomAlt || source?.alt || '';
        }

        dialog.showModal();
        deck.configure({ keyboard: false });
      });
    });

    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      deck.configure({ keyboard: previousKeyboard });
      trigger?.focus();
    });
    window.addEventListener('message', event => {
      if (dialog.open && !activity.hidden && event.source === activity.contentWindow
          && event.data === 'close-deck-activity') dialog.close();
    });
    deck.on('slidechanged', () => { if (dialog.open) dialog.close(); });
  }

  function bindVideo() {
    let playing;
    function syncVideo() {
      const video = deck.getCurrentSlide()?.querySelector('[data-reveal-video]:not(.fragment) video, [data-reveal-video].visible video');
      if (playing === video) return;
      if (playing) {
        playing.pause();
        if (playing.readyState) playing.currentTime = 0;
      }
      playing = video;
      if (playing && !reduceMotion) {
        // The visible player remains available if browser autoplay is blocked.
        playing.play().catch(() => {});
      }
    }
    for (const event of ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden']) {
      deck.on(event, syncVideo);
    }
  }

  function bindStarfield() {
    const canvas = document.querySelector('[data-starfield]');
    const context = canvas?.getContext('2d', {alpha: false});
    if (!context) return;

    const slide = canvas.closest('section');
    const {width, height} = canvas;
    const padding = 32;
    const spanX = width + 2 * padding;
    const spanY = height + 2 * padding;
    const angle = 30 * Math.PI / 180;
    const horizontal = Math.cos(angle);
    const downward = Math.sin(angle);
    const wrap = (value, span) => ((value % span) + span) % span;
    const layers = [
      {count: 344, speed: [60, 116], trail: [1.4, 3.8], width: [.65, 1.05], opacity: [.22, .52]},
      {count: 168, speed: [140, 238], trail: [4.5, 10], width: [.85, 1.5], opacity: [.38, .72]},
      {count: 60, speed: [260, 372], trail: [12, 24], width: [1.2, 2.1], opacity: [.57, .92]}
    ];
    const colors = ['236, 243, 255', '157, 202, 255', '255, 206, 133'];

    // Use the same initial star positions each time the cover loads.
    let seed = 24102;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    }
    const between = ([low, high]) => low + (high - low) * random();
    const stars = layers.flatMap(layer => Array.from({length: layer.count}, () => {
      const tint = random();
      return {
        x: random() * spanX,
        y: random() * spanY,
        speed: between(layer.speed),
        trail: between(layer.trail),
        width: between(layer.width),
        opacity: between(layer.opacity),
        color: tint < .07 ? colors[1] : tint < .10 ? colors[2] : colors[0]
      };
    }));

    let seconds = 0;
    let lastFrame = null;
    let frame = 0;

    function draw() {
      context.fillStyle = '#000';
      context.fillRect(0, 0, width, height);
      context.lineCap = 'round';
      for (const star of stars) {
        const distance = star.speed * seconds;
        const x = wrap(star.x - distance * horizontal, spanX) - padding;
        const y = wrap(star.y + distance * downward, spanY) - padding;
        const tailX = x + star.trail * horizontal;
        const tailY = y - star.trail * downward;

        const trail = context.createLinearGradient(tailX, tailY, x, y);
        trail.addColorStop(0, `rgba(${star.color}, 0)`);
        trail.addColorStop(.72, `rgba(${star.color}, ${star.opacity * .52})`);
        trail.addColorStop(1, `rgba(${star.color}, ${star.opacity})`);
        context.strokeStyle = trail;
        context.lineWidth = star.width;
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(x, y);
        context.stroke();

        context.fillStyle = `rgba(${star.color}, ${star.opacity})`;
        context.beginPath();
        context.arc(x, y, star.width * .48, 0, Math.PI * 2);
        context.fill();
      }
    }

    function resize() {
      if (deck.getCurrentSlide() !== slide) return;
      const displayWidth = canvas.getBoundingClientRect().width || width;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(4, 4 * Math.round(displayWidth * pixelRatio / 4));
      if (canvas.width !== pixelWidth) {
        canvas.width = pixelWidth;
        canvas.height = pixelWidth * height / width;
        const scale = pixelWidth / width;
        context.setTransform(scale, 0, 0, scale, 0, 0);
      }
      draw();
    }

    function animate(now) {
      if (lastFrame !== null) seconds += (now - lastFrame) / 1000;
      lastFrame = now;
      draw();
      frame = requestAnimationFrame(animate);
    }

    function sync() {
      cancelAnimationFrame(frame);
      lastFrame = null;
      if (document.hidden || deck.getCurrentSlide() !== slide) return;
      resize();
      if (!motionPreference.matches) frame = requestAnimationFrame(animate);
    }

    deck.on('ready', sync);
    deck.on('slidechanged', sync);
    deck.on('resize', resize);
    document.addEventListener('visibilitychange', sync);
    motionPreference.addEventListener('change', sync);
  }

  function bindCharts() {
    document.querySelectorAll('[data-pie-chart]').forEach(chart => {
      const canvas = chart.querySelector('canvas');
      const context = canvas.getContext('2d');
      if (!context) return;
      const slide = chart.closest('section');
      const labels = [...chart.querySelectorAll('[data-value]')];
      const values = labels.map(label => Number(label.dataset.value));
      const total = values.reduce((sum, value) => sum + value, 0);
      if (!total || values.some(value => !Number.isFinite(value) || value <= 0)) return;

      const colors = labels.map(label => label.style.getPropertyValue('--series-color').trim());
      const center = canvas.width / 2;
      const radius = center - 12;
      const start = -Math.PI / 2;
      let progress = 0, hot = -1, selected = -1, frame = 0;
      const ends = values.map((_, index) => values.slice(0, index + 1).reduce((a, b) => a + b, 0) / total);
      labels.forEach((label, index) => {
        label.querySelector('[data-percent]').textContent = Math.round(100 * values[index] / total) + '%';
        label.setAttribute('aria-pressed', 'false');
        label.addEventListener('pointerenter', () => { hot = index; draw(); });
        label.addEventListener('pointerleave', () => { hot = -1; draw(); });
        label.addEventListener('focus', () => { hot = index; draw(); });
        label.addEventListener('blur', () => { hot = -1; draw(); });
        label.addEventListener('click', () => {
          selected = selected === index ? -1 : index;
          labels.forEach((button, i) => button.setAttribute('aria-pressed', String(selected === i)));
          draw();
        });
      });

      function draw() {
        context.clearRect(0, 0, canvas.width, canvas.height);
        const active = hot < 0 ? selected : hot;
        for (const [i, end] of ends.entries()) {
          const from = ends[i - 1] || 0;
          if (progress <= from) break;
          context.beginPath();
          context.moveTo(center, center);
          context.arc(center, center, radius, start + from * 2 * Math.PI, start + Math.min(progress, end) * 2 * Math.PI);
          context.closePath();
          context.globalAlpha = active === -1 || active === i ? 1 : .22;
          context.fillStyle = colors[i];
          context.fill();
          context.globalAlpha = 1;
          context.strokeStyle = '#fff';
          context.lineWidth = 3;
          context.stroke();
        }
      }

      function sync() {
        cancelAnimationFrame(frame);
        if (deck.getCurrentSlide() !== slide) return;
        hot = -1;
        progress = reduceMotion ? 1 : 0;
        draw();
        if (reduceMotion) return;
        const origin = performance.now();
        function animate(now) {
          progress = Math.min(1, (now - origin) / 5000);
          draw();
          if (progress < 1) frame = requestAnimationFrame(animate);
        }
        frame = requestAnimationFrame(animate);
      }

      canvas.addEventListener('pointermove', event => {
        const bounds = canvas.getBoundingClientRect();
        const x = (event.clientX - bounds.left) * canvas.width / bounds.width - center;
        const y = (event.clientY - bounds.top) * canvas.height / bounds.height - center;
        const turn = ((Math.atan2(y, x) - start + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI);
        hot = Math.hypot(x, y) <= radius ? ends.findIndex(value => turn < value) : -1;
        draw();
      });
      canvas.addEventListener('pointerleave', () => { hot = -1; draw(); });
      deck.on('ready', sync);
      deck.on('slidechanged', sync);
    });
  }

  revealAfterBullets();
  bindGalleries();
  bindAnswerTiles();
  bindDialog();
  bindVideo();
  bindStarfield();
  bindCharts();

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
      const activationKey = event.key === ' ' || event.key === 'Enter';
      return !(activationKey && event.target?.closest?.('button, a[href]'));
    },
    transition: reduceMotion ? 'none' : 'slide',
    backgroundTransition: reduceMotion ? 'none' : 'fade',
  });
})();
