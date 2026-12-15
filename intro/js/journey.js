(() => {
  const chapters = [
    [
      'talk',
      '双鹦在水乡相遇',
      '循花影起跳',
      '从镇南的桂树出发，衔回六枝花。第一枝贴地，后面的花会在空中摇摆。对准地上的花影起跳，腾空后还能转向。',
      '阿青找青色六瓣花，阿绶找朱色五瓣花，各衔三枝。',
    ],
    [
      'echo',
      '古井与鹦鹉',
      '听井声，复奏号子',
      '井壁依次亮起羽、花、绶三盏灯。先听清节拍，再按刚才的亮灯顺序回应。接连奏对三句，才看得清被水泡过的货单。',
      '两人轮流接拍。下一句换一人起拍，别让同伴独自奏完。',
    ],
    [
      'shop',
      '镇里的瓷器铺',
      '辨器形，送对门',
      '读完货单，再到甲、乙、丙三个摊位认瓷。把器物送往茶肆、客栈和渡口。路窄车急，货匣掉了就得回去重取。',
      '空手的伙伴可以抵住车头让同伴通过，也可以靠近接货。',
    ],
    [
      'canal',
      '镇中水道与石桥',
      '两岸接力搭桥',
      '南岸的两枚印记各认一种羽色。让双鹦分别站好，等桥面合拢。避开涌上桥面的浪花，跃起取回三枚帆结。',
      '一人守住南印，另一人过桥踩稳北印，再招呼同伴松开。',
    ],
    [
      'port',
      '青龙埠与远航商船',
      '穿灯门，过外海',
      '在青龙埠登船，依次驶过内河、江口和外海。每段六道金线，至少穿过五道。避开暗礁和浅滩，留心迎面而来的巨浪。',
      '阿青控制左右方向，阿绶调节快慢。看见浪头时，先和伙伴说好往哪边转。',
    ],
    [
      'return',
      '三封海上来信',
      '转动三重印轮',
      '回到青龙水驿，任选群岛、博多或鸟取的来信。把三枚菱印转到正上方，试着从外向内逐轮对齐，注意相邻的印轮会联动。',
      '阿青负责外轮和内轮，阿绶转中轮。先观察彼此转动带来的变化。',
    ],
    [
      'dawn',
      '晨光中的铜镜',
      '塔前合镜接光',
      '让双鹦各自跃取半面铜镜，回到塔前。金珠落进朱框时接光，连续五次便能合镜。失手只需重新接光，镜片还在。',
      '从阿青开始，照提示轮流接光。顺序错了，五枚菱印也会熄灭。',
    ],
  ];
  // 六段三次贝塞尔曲线衔接七个停靠点。滚动、点选、左右键共用同一个进度。
  const $ = (q) => document.querySelector(q);
  const route = $('#journey'),
    leaf = $('.leaf'),
    line = $('#trail');
  const nodes = [...document.querySelectorAll('#chapters button')];
  const prev = $('.spread .prev'),
    next = $('.spread .next');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bed = $('#bed'),
    length = bed.getTotalLength(),
    max = nodes.length - 1;
  const stops = nodes.map((b, i) => {
    let lo = 0,
      hi = length;
    for (let j = 0; j < 20; j++) {
      const mid = (lo + hi) / 2;
      if (bed.getPointAtLength(mid).x < i * 160) lo = mid;
      else hi = mid;
    }
    const pt = bed.getPointAtLength(lo);
    b.style.setProperty('--x', (i / max) * 100 + '%');
    b.style.setProperty('--y', (pt.y / 60) * 100 + '%');
    return i === max ? length : i === 0 ? 0 : lo;
  });
  chapters.forEach((c) => {
    const img = new Image();
    img.src = 'assets/images/' + c[0] + '.webp';
  });
  line.style.strokeDasharray = length + ' ' + length;
  let current = -1,
    frame = 0,
    start = 0,
    run = 0;
  function show(t) {
    const f = Math.min(max - 1, Math.floor(t));
    const painted = stops[f] + (stops[f + 1] - stops[f]) * (t - f);
    line.style.strokeDashoffset = length - painted;
    const i = Math.min(max, Math.floor(t + 0.055));
    if (current === i) return;
    const first = current < 0;
    current = i;
    nodes.forEach((node, k) => {
      node.setAttribute('aria-pressed', String(k === i));
      node.classList.toggle('done', k < i);
    });
    const [name, alt, title, goal, tip] = chapters[i];
    $('.plate img').src = 'assets/images/' + name + '.webp';
    $('.plate img').alt = alt;
    $('#count').textContent = '第' + '一二三四五六七'[i] + '章　·　0' + (i + 1) + ' / 07';
    $('.page h3').textContent = title;
    $('#objective').textContent = goal;
    $('.hint p').textContent = tip;
    if (!first && !reduced.matches) {
      for (const el of [$('.plate'), $('.page h3'), $('#objective'), $('.hint')]) {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { opacity: 0.23, transform: 'translateY(7px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 360, easing: 'ease-out' },
        );
      }
    }
  }
  function update() {
    frame = 0;
    if (reduced.matches || !run) return;
    // 最后一章也有独立阅读空间。
    const t = (scrollY - start) / run;
    show(Math.max(0, Math.min(max, (t - 0.035) * 6.66)));
  }
  function measure() {
    const head = $('.top').offsetHeight;
    const top = Math.min(head, innerHeight - leaf.offsetHeight);
    leaf.style.top = top + 'px';
    start = route.getBoundingClientRect().top + scrollY - top;
    run = route.offsetHeight - leaf.offsetHeight;
    if (reduced.matches) show(Math.max(0, current));
    else update();
  }
  function go(index) {
    const i = (index + nodes.length) % nodes.length;
    if (!reduced.matches && run) {
      const dest = start + run * (0.035 + i / 6.66);
      window.scrollTo({ top: dest, behavior: 'instant' });
    }
    show(i);
    document.dispatchEvent(new Event('turnpage'));
  }
  nodes.forEach((node, i) => {
    node.onclick = () => go(i);
    node.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      go(e.key === 'Home' ? 0 : e.key === 'End' ? max : i + (e.key === 'ArrowLeft' ? -1 : 1));
      nodes[current].focus({ preventScroll: true });
    };
  });
  prev.onclick = () => go(current - 1);
  next.onclick = () => go(current + 1);
  let touch = null;
  $('.spread').addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches[0];
    },
    { passive: true },
  );
  $('.spread').addEventListener(
    'touchend',
    (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current + (dx > 0 ? -1 : 1));
      touch = null;
    },
    { passive: true },
  );
  addEventListener(
    'scroll',
    () => {
      if (!frame) frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
  addEventListener('resize', measure);
  const observer = new ResizeObserver(measure);
  [leaf, route, $('.track')].forEach((el) => observer.observe(el));
  reduced.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  show(0);
  measure();
})();
