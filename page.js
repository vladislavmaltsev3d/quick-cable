(() => {
  'use strict';
  const clips = window.quickCableClips;
  const names = Object.keys(clips);
  const players = Array.from(document.querySelectorAll('main [data-clip]'), el => new CablePlayer(el, el.dataset.clip));
  const viewer = document.querySelector('#viewer');
  let large;
  let index = 0;
  let returnTo;
  function showClip(target) {
    index = (target + names.length) % names.length;
    const key = names[index];
    const box = document.querySelector('#lightbox');
    if (!large) large = new CablePlayer(box, key, {immediate:true});
    else large.set(key);
    large.suspended = false;
    large.update();
    document.querySelector('#clip-name').textContent = clips[key].name;
    viewer.querySelector('.position').textContent = (index + 1) + ' / ' + names.length;
  }
  function openViewer(e, key) {
    if (!viewer.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    returnTo = e.currentTarget;
    players.forEach(p => {p.suspended = true; p.update()});
    viewer.showModal();
    showClip(names.indexOf(key));
  }
  for (const p of players) p.link.addEventListener('click', e => openViewer(e, p.key));
  document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => openViewer(e, a.dataset.open)));
  viewer.addEventListener('close', () => {
    if (large) {large.suspended = true; large.update()}
    players.forEach(p => {p.suspended = false; p.update()});
    if (returnTo) returnTo.focus({preventScroll:true});
  });
  viewer.addEventListener('click', e => { if(e.target === viewer) viewer.close() });
  viewer.querySelector('.next').addEventListener('click', () => showClip(index + 1));
  viewer.querySelector('.prev').addEventListener('click', () => showClip(index - 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showClip(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  function selection(group, selector, render) {
    const options = Array.from(group.querySelectorAll(selector));
    options.forEach((item, i) => {
      item.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        for (const other of options) other.setAttribute('aria-pressed', String(other === item));
        render(item);
      });
      item.addEventListener('keydown', e => {
        const dir = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-5, ArrowDown:5}[e.key];
        if (dir && (Math.abs(dir) === 1 || item.matches('.choice'))) {
          e.preventDefault();
          const next = options[(i + dir + options.length) % options.length];
          next.focus({preventScroll:true});
          next.click();
        } else if (e.code === 'Space' && item.tagName === 'A') {
          e.preventDefault();
          if (!e.repeat) item.click();
        }
      });
    });
  }
  for (const group of document.querySelectorAll('.switcher')) {
    const player = group.querySelector('.frame').player;
    selection(group, '[data-switch]', item => {
      if (item.dataset.switch !== player.key) player.set(item.dataset.switch);
    });
  }
  selection(document.querySelector('.contact'), '.choice', item => {
    const current = item.getAttribute('aria-label');
    document.querySelector('#part').src = item.querySelector('img').src;
    document.querySelector('#part-name').textContent = current;
  });
})();
