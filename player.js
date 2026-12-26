/* A short GIF uses the original Eevee poster when stopped or off screen. */
(() => {
  'use strict';
  const base = document.documentElement.dataset.base || '';
  const clips = window.quickCableClips;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const players = new Set();
  const valid = key => Object.prototype.hasOwnProperty.call(clips, key);
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(items => {
    for (const item of items) {
      const player = item.target.player;
      player.visible = item.isIntersecting;
      player.update();
    }
  }) : null;

  class Player {
    constructor(el, key, options = {}) {
      this.el = el;
      this.el.player = this;
      this.photo = el.querySelector('img');
      this.link = el.querySelector('.enlarge');
      this.toggle = el.querySelector('.play');
      this.visible = !observer || Boolean(options.immediate);
      this.suspended = false;
      this.auto = options.auto !== false;
      this.wantsMotion = this.auto && !reduced.matches;
      this.toggle.hidden = false;
      this.toggle.addEventListener('click', () => this.play(!this.wantsMotion));
      this.photo.addEventListener('error', () => {
        if (this.photo.src.endsWith('.gif')) this.play(false);
      });
      this.set(key);
      players.add(this);
      if (observer && !options.immediate) observer.observe(el);
    }
    set(key) {
      if (!valid(key)) key = 'hero';
      const clip = clips[key];
      this.key = this.el.dataset.clip = key;
      this.path = base + '' + key;
      this.photo.width = clip.width;
      this.photo.height = clip.height;
      this.photo.alt = clip.alt;
      if (this.link) {
        this.link.href = this.path + '.gif';
        this.link.setAttribute('aria-label', 'Enlarge ' + clip.name);
      }
      this.update();
    }
    play(value) {
      this.wantsMotion = value;
      this.update();
    }
    update() {
      const running = this.visible && !document.hidden && !this.suspended && this.wantsMotion;
      const path = this.path + (running ? '.gif' : '.jpg');
      if (this.photo.getAttribute('src') !== path) this.photo.src = path;
      const title = (this.wantsMotion ? 'Stop ' : 'Play ') + clips[this.key].name;
      this.toggle.setAttribute('aria-label', title);
      this.toggle.title = title;
      this.toggle.dataset.playing = String(this.wantsMotion);
    }
  }
  document.addEventListener('visibilitychange', () => players.forEach(p => p.update()));
  reduced.addEventListener('change', () => players.forEach(p => p.play(p.auto && !reduced.matches)));
  window.CablePlayer = Player;
  const embed = document.querySelector('#embed');
  if (embed) {
    const query = new URLSearchParams(location.search);
    const player = new Player(embed, query.get('clip'), {auto:query.get('autoplay') !== '0'});
    document.title = clips[player.key].name + ' | Quick Cable';
    embed.querySelector('img').addEventListener('click', () => player.toggle.click());
    document.addEventListener('keydown', event => {
      if (event.code === 'Space' && !event.repeat && event.target !== player.toggle) {
        event.preventDefault();
        player.toggle.click();
      }
    });
  }
})();
