// 动画由一个滚动时钟驱动。目标点用文档坐标保存，滚动时只做插值。
(() => {
  const $ = (q) => document.querySelector(q);
  const sky = $('.sky'),
    near = $('.lights'),
    intro = $('.intro');
  const track = $('.track'),
    mirror = $('.traveler'),
    art = $('.mirror'),
    bronze = $('.bronze');
  const pieces = [...document.querySelectorAll('.bronze .piece')];
  const cue = $('.scroll');
  const stacked = matchMedia('(orientation:portrait) and (max-width:1100px),(max-width:720px)');
  const phone = matchMedia('(max-width:600px) and (orientation:portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = [...document.querySelectorAll('nav a')];
  const header = $('.top'),
    progress = $('.progress');
  let frame = 0,
    dirty = true,
    points,
    marks,
    range,
    height,
    stage,
    pin,
    end;
  const unit = (n) => Math.max(0, Math.min(1, n));
  const ease = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, p) => a + (b - a) * p;
  // 固定种子的微光让多次打开页面时构图稳定。
  for (let i = 1; i < 58; i++) {
    const dot = document.createElement('b');
    const size = i % 6 === 0 ? 4 : 1.8;
    dot.style.cssText =
      'left:' +
      ((i * 173) % 100) +
      '%;top:' +
      ((i * 43) % 96) +
      '%;width:' +
      size +
      'px;height:' +
      size +
      'px;animation-delay:-' +
      (i % 19) / 3 +
      's';
    near.append(dot);
  }
  function measure() {
    const box = track.getBoundingClientRect();
    const center = (name, root) => {
      const rect = $(name).getBoundingClientRect();
      return {
        x: rect.x - box.x + rect.width / 2,
        y: rect.y - $(root).getBoundingClientRect().y + rect.height / 2,
        w: rect.width,
      };
    };
    points = [center('.origin', '#home'), center('.rest', '.stage'), center('.portrait', '#cast')];
    mirror.style.width = points[0].w + 'px';
    stage = $('#story').offsetTop;
    pin = $('#story').offsetHeight - $('.stage').offsetHeight;
    end = stage + pin;
    height = innerHeight;
    range = Math.max(1, document.documentElement.scrollHeight - height);
    marks = nav.map((a) => document.querySelector(a.hash).getBoundingClientRect().top + scrollY);
    dirty = false;
  }
  function paint() {
    frame = 0;
    if (dirty) measure();
    const y = Math.max(0, scrollY);
    header.classList.toggle('fixed', y > 30);
    progress.style.transform = 'scaleX(' + unit(y / range) + ')';
    const active = marks.reduce((n, top, i) => (top <= y + height * 0.45 ? i : n), 0);
    nav.forEach((a, i) => {
      if (i === active && !a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location');
      if (i !== active) a.removeAttribute('aria-current');
    });
    if (reduced.matches) return;
    // 页面本身以 1 倍速度上移，反向抵消部分位移，得到远、中、近三层。
    const dist = Math.min(y, stage);
    sky.style.transform = 'translate3d(0,' + dist * 0.7 + 'px,0)';
    intro.style.transform = 'translate3d(0,' + dist * 0.23 + 'px,0)';
    near.style.transform = 'translate3d(0,' + -dist * 0.48 + 'px,0)';
    const last = y > end,
      t = last ? unit((y - end) / (marks[2] - end)) : unit(y / stage);
    const a = points[last ? 1 : 0],
      b = points[last ? 2 : 1];
    const p = ease(t);
    // 两个章节相接时先让镜子收小，再把它送往下一处留白。
    const fixed = phone.matches;
    const wave = Math.sin(Math.PI * t);
    const seam = fixed ? ease(wave) : wave;
    // 竖排时由边缘绕过文字，借中段的留白再回到中轴。
    const arc = stacked.matches
      ? ease(unit(Math.min(t / 0.21, last ? (1 - t) / 0.33 : (0.58 - t) / 0.22)))
      : 0;
    // 竖屏首段在半程收至最小，回到中轴后只放大，避免尺寸反复变化。
    const diameter = fixed && !last
      ? mix(t < 0.5 ? a.w : b.w, (a.w + b.w) * 0.26, seam)
      : mix(a.w, b.w, p) * (1 - 0.48 * seam);
    const size = diameter * (1 - 0.62 * arc);
    const side = fixed ? (innerWidth - size) / 2 - 6 : innerWidth * 0.455;
    const x = mix(a.x, b.x, p) + arc * side * (last ? -1 : 1);
    // 手机浏览器收起工具栏时，仍以首屏的稳定布局高度计算弧线。
    const lift = fixed ? stage : height;
    const vy = mix(a.y, b.y, p) + (stacked.matches && !last ? lift * 0.39 * wave * wave : 0);
    const angle = last ? 15 * p : -9 * seam;
    const pivot = fixed ? 0 : Math.min(y, marks[2]);
    mirror.style.transform =
      'translate3d(' +
      (x - points[0].w / 2) +
      'px,' +
      (pivot + vy - points[0].w / 2) +
      'px,0) scale(' +
      size / points[0].w +
      ') rotate(' +
      angle +
      'deg)';
    mirror.style.opacity = (1 - 0.88 * arc) * (last ? 1 - ease(unit((t - 0.32) / 0.6)) : 1);
    cue.style.opacity = 1 - unit(y / 90);
    cue.style.visibility = y > 90 ? 'hidden' : 'visible';
    // 先显出实物图，再沿同一条断面分开。反向滚动完全可逆。
    const k = Math.min(y - stage, end - y) / Math.max(pin, 1);
    const photo = ease(unit((k + 0.28) / 0.26));
    const split = ease(unit((k - 0.13) / 0.255));
    art.style.opacity = 1 - photo;
    bronze.style.opacity = photo;
    bronze.classList.toggle('apart', split > 0.001);
    $('.rest figcaption').style.opacity = photo;
    pieces.forEach((part, i) => {
      const sign = (i ? 1 : -1) * split;
      part.style.transform =
        'translate3d(' + sign * 9 + '%,' + sign * 1.4 + '%,0) rotate(' + sign * 5 + 'deg)';
    });
    mirror.style.visibility = y > marks[2] ? 'hidden' : 'visible';
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function resize() {
    dirty = true;
    schedule();
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', resize);
  phone.addEventListener('change', resize);
  addEventListener('pageshow', resize);
  document.fonts.ready.then(resize);
  const ro = new ResizeObserver(resize);
  ['main', '.intro', '.stage', '.origin', '.rest', '.portrait', '#journey'].forEach((q) => ro.observe($(q)));
  reduced.addEventListener('change', () => {
    cue.style.cssText = '';
    $('.rest figcaption').style.opacity = '';
    [sky, near, intro].forEach((el) => (el.style.transform = ''));
    resize();
  });
  paint();
})();
