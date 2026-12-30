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
  revealAfterBullets();
  bindGalleries();
  bindStarfield();
    (() => {
      const svg = document.getElementById('grade-pie');
      if (!svg) return;

      const NS = 'http://www.w3.org/2000/svg';
      const slide = svg.closest('section');
      const chart = slide.querySelector('.grade-chart');
      const tooltip = slide.querySelector('#grade-pie-tooltip');
      const legendRows = [...slide.querySelectorAll('.legend-row')];
      const cx = 180;
      const cy = 180;
      const radius = 150;
      const startAngle = -Math.PI / 2;
      const animationDuration = 5000;
      const data = legendRows.map(row => ({
        name: row.querySelector('.legend-label').textContent,
        value: Number(row.dataset.weight),
        color: row.dataset.color
      }));
      const totalValue = data.reduce((total, item) => total + item.value, 0);
      const slices = [];
      let angle = startAngle;
      let runToken = 0;
      let animationComplete = false;

      function pointAt(angleRadians) {
        return {
          x: cx + radius * Math.cos(angleRadians),
          y: cy + radius * Math.sin(angleRadians)
        };
      }

      function wedgePath(start, end) {
        const startPoint = pointAt(start);
        const endPoint = pointAt(end);
        const largeArc = end - start > Math.PI ? 1 : 0;
        return [
          `M ${cx} ${cy}`,
          `L ${startPoint.x} ${startPoint.y}`,
          `A ${radius} ${radius} 0 ${largeArc} 1 ${endPoint.x} ${endPoint.y}`,
          'Z'
        ].join(' ');
      }

      function setTooltip(index, event) {
        if (!animationComplete || !tooltip) return;
        const item = data[index];
        const chartRect = chart.getBoundingClientRect();
        const x = event ? event.clientX - chartRect.left + 12 : 320;
        const y = event ? event.clientY - chartRect.top - 12 : 260;
        tooltip.textContent = `${item.name}: ${item.value}%`;
        tooltip.style.left = `${Math.max(6, Math.min(chartRect.width - 196, x))}px`;
        tooltip.style.top = `${Math.max(6, y)}px`;
        tooltip.classList.add('visible');
      }

      function setActive(index, event) {
        if (!animationComplete) return;
        svg.classList.add('is-hovering');
        slices.forEach(({ element }, sliceIndex) => {
          element.classList.toggle('is-hovered', sliceIndex === index);
        });
        legendRows.forEach((row, rowIndex) => {
          row.classList.toggle('is-hovered', rowIndex === index);
        });
        setTooltip(index, event);
      }

      function clearActive() {
        svg.classList.remove('is-hovering');
        slices.forEach(({ element }) => element.classList.remove('is-hovered'));
        legendRows.forEach(row => row.classList.remove('is-hovered'));
        tooltip?.classList.remove('visible');
      }

      function buildChart() {
        data.forEach((item, index) => {
          const start = angle;
          const end = start + item.value / totalValue * Math.PI * 2;
          const path = document.createElementNS(NS, 'path');
          path.setAttribute('d', wedgePath(start, start));
          path.setAttribute('fill', item.color);
          path.setAttribute('class', 'pie-segment');
          path.setAttribute('tabindex', '0');
          path.setAttribute('role', 'img');
          path.setAttribute('aria-label', `${item.name}: ${item.value}%`);
          path.addEventListener('pointerenter', event => setActive(index, event));
          path.addEventListener('pointermove', event => setTooltip(index, event));
          path.addEventListener('pointerleave', clearActive);
          path.addEventListener('focus', () => setActive(index));
          path.addEventListener('blur', clearActive);
          svg.appendChild(path);
          slices.push({ element: path, start, end });

          const row = legendRows[index];
          row.addEventListener('pointerenter', event => setActive(index, event));
          row.addEventListener('pointerleave', clearActive);
          row.addEventListener('focus', () => setActive(index));
          row.addEventListener('blur', clearActive);
          angle = end;
        });

        const hole = document.createElementNS(NS, 'circle');
        hole.classList.add('pie-hole');
        hole.setAttribute('cx', String(cx));
        hole.setAttribute('cy', String(cy));
        hole.setAttribute('r', '60');
        svg.appendChild(hole);

        const centerLabel = document.createElementNS(NS, 'text');
        centerLabel.classList.add('pie-center-label');
        centerLabel.setAttribute('x', String(cx));
        centerLabel.setAttribute('y', String(cy + 7));
        centerLabel.textContent = '100%';
        svg.appendChild(centerLabel);
        return { hole, centerLabel };
      }

      const chartCenter = buildChart();

      function resetChart() {
        runToken += 1;
        animationComplete = false;
        clearActive();
        svg.classList.remove('is-ready');
        chartCenter.hole.classList.remove('visible');
        chartCenter.centerLabel.classList.remove('visible');
        tooltip?.classList.remove('visible');
        slices.forEach(({ element, start }) => {
          element.classList.remove('visible', 'is-hovered');
          element.style.pointerEvents = 'none';
          element.setAttribute('d', wedgePath(start, start));
        });
        legendRows.forEach(row => row.classList.remove('is-revealed'));
      }

      function finishChart(token) {
        if (token !== runToken) return;
        animationComplete = true;
        slices.forEach(({ element }) => {
          element.style.pointerEvents = 'visiblePainted';
        });
        svg.classList.add('is-ready');
        chartCenter.hole.classList.add('visible');
        chartCenter.centerLabel.classList.add('visible');
      }

      function animateSlice(index, token) {
        if (token !== runToken) return;
        if (index >= slices.length) {
          finishChart(token);
          return;
        }

        const slice = slices[index];
        const row = legendRows[index];
        const duration = animationDuration * (data[index].value / totalValue);
        const startedAt = performance.now();
        slice.element.classList.add('visible');
        row.classList.add('is-revealed');

        function frame(now) {
          if (token !== runToken) return;
          const progress = Math.min(1, (now - startedAt) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const currentEnd = slice.start + (slice.end - slice.start) * eased;
          slice.element.setAttribute('d', wedgePath(slice.start, currentEnd));
          if (progress < 1) {
            requestAnimationFrame(frame);
          } else {
            slice.element.setAttribute('d', wedgePath(slice.start, slice.end));
            animateSlice(index + 1, token);
          }
        }

        requestAnimationFrame(frame);
      }

      function play() {
        resetChart();
        const token = runToken;
        requestAnimationFrame(() => animateSlice(0, token));
      }

      deck.on('ready', event => {
        if (event.currentSlide === slide) play();
      });

      deck.on('slidechanged', event => {
        if (event.currentSlide === slide) {
          play();
        } else if (event.previousSlide === slide) {
          runToken += 1;
          animationComplete = false;
        }
      });
    })();
    (() => {
      const schedule = document.querySelector('.schedule-trigger');
      const modal = document.getElementById('schedule-modal');
      const closeButton = modal?.querySelector('.schedule-modal__close');
      if (!schedule || !modal || !closeButton) return;

      const openModal = () => {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('schedule-modal-open');
        if (window.Reveal) deck.configure({ keyboard: false });
        closeButton.focus();
      };

      const closeModal = () => {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('schedule-modal-open');
        if (window.Reveal) deck.configure({ keyboard: true });
        schedule.focus();
      };

      schedule.addEventListener('click', (event) => {
        event.stopPropagation();
        openModal();
      });

      schedule.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openModal();
        }
      });

      closeButton.addEventListener('click', closeModal);
      modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal();
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
      });
    })();
  function bindAnswerTiles() {
    document.querySelectorAll('.answer-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const visible = tile.getAttribute('aria-expanded') !== 'true';
        tile.setAttribute('aria-expanded', String(visible));
        tile.querySelector('.tile-answer').setAttribute('aria-hidden', String(!visible));
      });
    });
  }

  function bindGraphDialog() {
    const dialog = document.getElementById('deck-dialog');
    const title = dialog.querySelector('h2');
    const image = dialog.querySelector('img');
    let trigger;
    let previousKeyboard;

    for (const link of document.querySelectorAll('a[data-zoom-image]')) {
      link.addEventListener('click', event => {
        if (dialog.open || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        trigger = link;
        previousKeyboard = deck.getConfig().keyboard;
        title.textContent = link.dataset.zoomImage;
        image.alt = link.dataset.zoomImage;
        image.src = link.href;
        dialog.showModal();
        deck.configure({ keyboard: false });
      });
    }

    function restoreKeyboard() {
      if (dialog.open || !trigger) return;
      deck.configure({ keyboard: previousKeyboard });
      trigger.focus();
      trigger = undefined;
    }

    function closeGraph() {
      if (!dialog.open) return;
      dialog.close();
      restoreKeyboard();
    }

    dialog.querySelector('.dialog-close').addEventListener('click', closeGraph);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeGraph();
    });
    dialog.addEventListener('close', restoreKeyboard);
    deck.on('slidechanged', closeGraph);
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

  bindAnswerTiles();
  bindInlineVideos();
  bindGraphDialog();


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
      return !(activationKey && event.target?.closest?.('button, a[href]'));
    },
    transition: reduceMotion ? 'none' : 'slide',
    backgroundTransition: reduceMotion ? 'none' : 'fade',
  });
})();
