/* 八幅画围成一圈。角度单位为“一幅”，数值可跨过零，首尾衔接无需重排。 */
(() => {
  const $ = (q) => document.querySelector(q);
  const names = [
    '余游 · 桥上赠花',
    '衔春 · 桂树下',
    '听井 · 三盏灯',
    '认瓷 · 合力送货',
    '踏潮 · 两岸印',
    '出海 · 穿灯门',
    '来信 · 三重印轮',
    '归镜 · 塔前接光',
  ];
  const n = names.length,
    step = 360 / n,
    wrap = (x) => ((x % n) + n) % n;
  const source = (i) => 'assets/shots/' + String(i + 1).padStart(2, '0') + '.jpg';
  const label = (i) => '0' + (i + 1) + ' / 08　' + names[i];
  const orbit = $('.orbit'),
    ring = $('.ring'),
    viewer = $('#viewer'),
    auto = $('#auto');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let angle = 0,
    goal = 0,
    last = -1,
    visible = false,
    playing = !motion.matches;
  let timer = 0,
    frame = 0,
    drag = null,
    focusIndex = 0;
  const cards = [],
    dots = [];
  names.forEach((name, i) => {
    const card = document.createElement('button');
    card.className = 'frame';
    card.tabIndex = -1;
    card.dataset.id = i;
    card.setAttribute('aria-label', '放大 ' + name);
    card.style.setProperty('--turn', i * step + 'deg');
    const img = new Image();
    img.src = source(i);
    img.alt = name;
    img.draggable = false;
    card.append(img);
    ring.append(card);
    cards.push(card);
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', name);
    dot.onclick = () => seek(i);
    dots.push(dot);
    $('.dots').append(dot);
  });
  function draw() {
    ring.style.transform = 'translateZ(calc(-1 * var(--radius))) rotateY(' + -angle * step + 'deg)';
    cards.forEach((el, i) => {
      const facing = Math.cos(((i - angle) * 2 * Math.PI) / n);
      el.style.setProperty('--light', 0.32 + 0.68 * Math.pow(Math.max(0, facing), 3));
    });
    const i = wrap(Math.round(angle));
    if (i === last) return;
    last = i;
    cards.forEach((c, j) => {
      c.setAttribute('aria-hidden', String(i !== j));
      c.classList.toggle('front', i === j);
      dots[j].setAttribute('aria-pressed', String(i === j));
    });
    $('.legend').textContent = label(i);
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden && !viewer.open && !drag)
      timer = setTimeout(() => turn(goal + 1), 4700);
  }
  function turn(target, speed = 0) {
    cancelAnimationFrame(frame);
    const a = angle,
      dist = target - a;
    goal = target;
    if (motion.matches || Math.abs(dist) < 0.001) {
      angle = target;
      draw();
      schedule();
      return;
    }
    const start = performance.now();
    const duration = Math.min(1050, 540 + 130 * Math.abs(dist));
    const gain = speed * dist > 0 ? Math.min(3, Math.abs((speed * duration) / dist)) : 0;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      // Hermite 插值保留松手时的速度，停靠时速度降到零。
      angle = a + dist * (t * t * (3 - 2 * t) + gain * t * (1 - t) * (1 - t));
      draw();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    schedule();
  }
  function seek(i) {
    turn(goal + wrap(i - goal + n / 2) - n / 2);
  }
  function zoom(i) {
    focusIndex = wrap(i);
    const img = $('#viewer img');
    img.src = source(focusIndex);
    img.alt = names[focusIndex];
    $('#viewer span').textContent = label(focusIndex);
    if (!viewer.open) viewer.showModal();
    clearTimeout(timer);
  }
  viewer.addEventListener('close', () => {
    seek(focusIndex);
    schedule();
  });
  $('.slides .next').onclick = () => turn(goal + 1);
  $('.slides .prev').onclick = () => turn(goal - 1);
  $('#viewer .next').onclick = () => zoom(focusIndex + 1);
  $('#viewer .prev').onclick = () => zoom(focusIndex - 1);
  viewer.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      zoom(focusIndex + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  };
  orbit.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      turn(goal + (e.key === 'ArrowLeft' ? -1 : 1));
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      zoom(last);
    }
  };
  function switchAuto(on) {
    playing = on;
    auto.classList.toggle('stopped', !on);
    auto.title = on ? '暂停轮播' : '开始轮播';
    auto.setAttribute('aria-label', auto.title);
    schedule();
  }
  auto.onclick = () => switchAuto(!playing);
  motion.addEventListener('change', () => {
    switchAuto(!motion.matches);
    turn(goal);
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      schedule();
    },
    { threshold: 0.3 },
  ).observe(orbit);
  orbit.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    const picked = e.target.closest('.frame');
    drag = {
      id: e.pointerId,
      start: e.clientX,
      y: e.clientY,
      x: e.clientX,
      stamp: e.timeStamp,
      value: angle,
      unit: Math.max(150, ring.clientWidth * 0.66),
      speed: 0,
      moved: false,
      picked: picked ? +picked.dataset.id : null,
    };
    orbit.setPointerCapture(e.pointerId);
    orbit.classList.add('dragging');
  };
  orbit.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.start;
    if (!drag.moved && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y))) return;
    drag.moved = true;
    const dt = Math.max(5, e.timeStamp - drag.stamp);
    drag.speed = 0.4 * drag.speed - (0.6 * (e.clientX - drag.x)) / drag.unit / dt;
    angle = drag.value - dx / drag.unit;
    drag.x = e.clientX;
    drag.stamp = e.timeStamp;
    draw();
  };
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag;
    drag = null;
    orbit.classList.remove('dragging');
    if (e.type === 'pointerup' && !d.moved && d.picked !== null) {
      if (d.picked === last) {
        turn(Math.round(angle));
        zoom(last);
      } else seek(d.picked);
      return;
    }
    const speed = e.timeStamp - d.stamp > 95 || motion.matches ? 0 : d.speed;
    const extra = Math.max(-1.65, Math.min(1.65, speed * 145));
    turn(Math.round(angle + extra), speed);
  }
  orbit.onpointerup = orbit.onpointercancel = orbit.onlostpointercapture = release;
  let x, y;
  viewer.ontouchstart = (e) => {
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
  };
  viewer.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - x,
      dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) zoom(focusIndex + (dx < 0 ? 1 : -1));
  };
  const size = () => {
    orbit.style.setProperty('--radius', Math.round(ring.clientWidth * 1.3) + 'px');
    orbit.style.perspective = Math.max(620, ring.clientWidth * 2.1) + 'px';
  };
  new ResizeObserver(size).observe(ring);
  size();
  draw();
  switchAuto(playing);
})();
