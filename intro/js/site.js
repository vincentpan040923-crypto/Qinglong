// 页头导航、原声与双鹦切换。
(() => {
  const $ = (q) => document.querySelector(q),
    all = (q) => [...document.querySelectorAll(q)];
  const bgm = $('#bgm'),
    page = $('#page'),
    music = $('#sound');
  bgm.volume = 0.32;
  page.volume = 0.3;
  function rustle() {
    if (!bgm.paused) {
      page.currentTime = 0;
      page.play().catch(() => {});
    }
  }
  function setSound() {
    music.setAttribute('aria-pressed', String(!bgm.paused));
    music.title = (bgm.paused ? '播放' : '暂停') + '《青浦晚汐》';
    music.setAttribute('aria-label', music.title);
  }
  music.onclick = async () => {
    if (!bgm.paused) return bgm.pause();
    try {
      await bgm.play();
    } catch {
      music.title = '无法播放，请检查浏览器音频权限';
    }
  };
  bgm.onplay = bgm.onpause = setSound;
  all('.play').forEach((a) => a.addEventListener('click', () => bgm.pause()));
  const menu = $('#menu');
  function toggleMenu(open) {
    $('.top').classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起导航' : '打开导航');
  }
  menu.onclick = () => toggleMenu(!$('.top').classList.contains('open'));
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('.top.open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  all('[data-open]').forEach(
    (b) =>
      (b.onclick = () => {
        rustle();
        $('#' + b.dataset.open).showModal();
      }),
  );
  all('dialog').forEach((d) => {
    d.querySelector('.close').onclick = () => d.close();
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
  });
  function group(selector, render, initial = 0) {
    let n = initial;
    const items = all(selector + ' button');
    function select(idx, silent = false) {
      n = (idx + items.length) % items.length;
      items.forEach((b, i) => b.setAttribute('aria-pressed', String(n === i)));
      render(n);
      if (!silent) rustle();
    }
    items.forEach((btn, i) => {
      btn.onclick = () => select(i);
      btn.onkeydown = (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        select(i + (e.key === 'ArrowLeft' ? -1 : 1));
        items[n].focus();
      };
    });
    select(initial, true);
    return { step: (delta) => select(n + delta), current: () => n };
  }
  const profiles = [
    [
      '青羽衔花 · 认纹辨器',
      '“我记得那只碗的模样。”',
      '一摞瓷器里，阿青一眼就能认出那圈褐绿相间的莲瓣。和朋友同行时，记得让它去衔青色六瓣花，踩下南岸的青印。到了海上，船舵也交给它。',
      '衔着花枝的阿青',
    ],
    [
      '朱羽系绶 · 听声记拍',
      '“我记得收货人的声音。”',
      '井口传来几声轻响，阿绶听出了船工的号子。和朋友同行时，它负责衔朱色五瓣花，踩下南岸的朱印。风浪一起，还要靠它把稳船速。',
      '爪下系着绶带的阿绶',
    ],
  ];
  group('#pick', (i) => {
    const data = profiles[i];
    $('#cast').classList.toggle('red', !!i);
    $('.bird').setAttribute('aria-label', data[3]);
    all('#profile>*').forEach((node, j) => (node.textContent = data[j]));
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      $('.portrait').animate(
        [
          { opacity: 0.35, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, easing: 'ease-out' },
      );
  });
  document.addEventListener('turnpage', rustle);
})();
