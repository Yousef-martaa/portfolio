import { curated } from './project-data.mjs';
import { excludePortfolio } from './discovery.mjs';
import { normalizeProject } from './projects.mjs';
import { element, detailButton } from './render.mjs';
import { illustration } from './cover-art.mjs';
import { reduced, animate, wipe } from './page-motion.mjs';

const make = (...args) => element(document, ...args);
const number = (n) => String(n + 1).padStart(2, '0');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + id);
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

function caseButton(p, i, primary = false) {
  const button = detailButton(document, p, primary ? 'View case study' : 'Case study');
  button.className = primary ? 'primary' : 'rowlink';
  button.dataset.case = i;
  button.append(icon('out'));
  return button;
}

function projectCopy(p, i) {
  const s = p.scene;
  const info = make('div', 'scene-info');
  info.append(make('span', '', s.credit), make('span', 'dash'), make('span', '', s.role));
  const title = make('h1', 'headline');
  title.setAttribute('aria-label', s.label);
  const first = make('span', 'mask'),
    second = make('span', 'mask');
  first.append(make('span', 'term', s.title));
  second.append(make('em', s.accentTitle.length > 12 ? 'term shrink' : 'term', s.accentTitle));
  title.append(first, second);
  return [info, title, make('p', 'summary', s.lead), caseButton(p, i, true)];
}

function paint(visual, p, direction, initial) {
  visual.querySelector('.prev')?.remove();
  const old = visual.querySelector('.now');
  if (old) {
    old.className = 'scene prev';
    old.setAttribute('aria-hidden', 'true');
  }
  const view = make('div', 'scene now'),
    art = make('div', 'art');
  view.setAttribute('role', 'img');
  view.setAttribute('aria-label', p.scene.alt);
  art.append(illustration(p.motif));
  view.append(art);
  visual.prepend(view);
  if (old) {
    const transition = animate(
      view,
      [
        { clipPath: direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0 0 0)' }
      ],
      800,
      0,
      wipe
    );
    animate(
      old,
      [{ transform: 'translateX(0)' }, { transform: 'translateX(' + -15 * direction + '%)' }],
      800,
      0,
      wipe
    );
    if (transition) transition.onfinish = () => old.remove();
    else old.remove();
  }
  const route = p.motif === 'indoor';
  animate(
    art,
    [
      {
        transform: 'translateX(' + (initial ? 0 : 6 * direction) + '%) scale(' + (route ? 1.235 : 1.13) + ')'
      },
      { transform: 'none' }
    ],
    route ? 3000 : 1900,
    0,
    'cubic-bezier(.18,.65,.16,1)'
  );
}

// The index is usable independently of the carousel. Build only the expanded illustration.
function projectIndex(items, go) {
  const list = document.querySelector('.worklist');
  const rows = items.map((p, i) => {
    const row = make('div', 'index-row');
    const button = make('button', 'pick');
    button.id = 'pick' + i;
    button.dataset.pick = i;
    button.setAttribute('aria-controls', 'fold' + i);
    button.setAttribute('aria-expanded', 'false');
    const plus = make('span', 'plus');
    plus.setAttribute('aria-hidden', 'true');
    button.append(
      make('span', 'num', number(i)),
      make('strong', '', p.scene.label),
      make('span', 'hint', p.motif === 'indoor' ? p.scene.credit : p.scene.category.split(' · ').at(-1)),
      plus
    );
    const fold = make('div', 'fold'),
      content = make('div');
    fold.id = 'fold' + i;
    fold.inert = true;
    fold.append(content);
    button.addEventListener('click', () => {
      const expanding = fold.inert;
      expand(expanding ? i : -1);
      if (expanding)
        setTimeout(
          () => {
            if (fold.inert) return;
            const top = button.getBoundingClientRect().top;
            if (top < 0 || top > innerHeight * 0.6) button.scrollIntoView({ block: 'start' });
          },
          reduced.matches ? 0 : 500
        );
    });
    row.append(button, fold);
    list.append(row);
    return { button, fold, content };
  });
  function details(p, i) {
    const inner = make('div', 'ixcase'),
      thumb = make('button', 'thumb');
    thumb.setAttribute('aria-label', 'View ' + p.name + ' in the reel');
    const art = make('span', 'art');
    art.append(illustration(p.motif));
    thumb.append(art);
    const copy = make('div'),
      actions = make('div', 'row');
    const watch = make('button', 'rowlink', 'View in reel');
    watch.append(icon('up'));
    for (const b of [watch, thumb]) {
      b.dataset.scene = i;
      b.addEventListener('click', () => go(i));
    }
    actions.append(caseButton(p, i), watch);
    copy.append(
      make('div', 'label', p.scene.credit + ' · ' + p.scene.role),
      make('p', '', p.scene.lead),
      actions
    );
    inner.append(thumb, copy);
    return inner;
  }
  function expand(i) {
    rows.forEach(({ button, fold, content }, n) => {
      const open = i === n;
      if (open === !fold.inert) return;
      button.setAttribute('aria-expanded', String(open));
      fold.inert = !open;
      fold.classList.toggle('open', open);
      if (open && !content.firstChild) content.append(details(items[n], n));
      if (!open)
        setTimeout(
          () => {
            if (fold.inert) content.replaceChildren();
          },
          reduced.matches ? 0 : 510
        );
    });
  }
  return expand;
}

// Touch-action lets the browser keep vertical scrolling and pinch zoom.
function enableDragging(visual, move) {
  const hint = visual.querySelector('.dragHint');
  let drag = null,
    shown = false;
  function dismiss() {
    shown = true;
    hint.classList.remove('flash');
  }
  function suggest() {
    if (shown || reduced.matches || visual.getBoundingClientRect().bottom < 0) return;
    shown = true;
    hint.textContent = fine.matches ? 'Drag to explore  ↔' : 'Swipe to explore  ↔';
    hint.classList.add('flash');
  }
  if (!fine.matches) setTimeout(suggest, 1850);
  visual.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || !e.isPrimary || e.button !== 0) return;
    visual.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, horizontal: false };
  });
  visual.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (fine.matches) suggest();
      return;
    }
    if (e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (!drag.horizontal && Math.abs(y) > 9 && Math.abs(y) > Math.abs(x)) {
      drag = null;
      return;
    }
    if (Math.abs(x) > 8 && Math.abs(x) > Math.abs(y) * 1.3) drag.horizontal = true;
    if (drag.horizontal && !reduced.matches)
      visual.querySelector('.now').style.transform =
        'translateX(' + Math.min(34, Math.max(-34, x * 0.16)) + 'px)';
  });
  function finish(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    const change = drag.horizontal && Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.25;
    const scene = visual.querySelector('.now'),
      shift = scene.style.transform;
    scene.style.transform = '';
    drag = null;
    if (change && e.type === 'pointerup') move(x < 0 ? 1 : -1);
    else if (shift) animate(scene, [{ transform: shift }, { transform: 'none' }], 350);
  }
  for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
    visual.addEventListener(evt, finish);
  return dismiss;
}

export function createReel(work) {
  const items = excludePortfolio(curated).map((p) => normalizeProject(null, p));
  const show = document.getElementById('show'),
    visual = work.querySelector('#visual');
  const copy = work.querySelector('#copy'),
    chapters = work.querySelector('.chapters'),
    progress = work.querySelector('.progress');
  let active = 0;
  const expand = projectIndex(items, (i) => {
    select(i);
    show.scrollIntoView();
    work.focus({ preventScroll: true });
  });
  const dismissHint = enableDragging(visual, (step) => select(active + step, step));
  work.querySelector('#total').textContent = String(items.length).padStart(2, '0');
  items.forEach((p, i) => {
    const button = make('button'),
      part = make('span', 'part');
    button.dataset.go = i;
    button.setAttribute('aria-label', 'Show ' + p.name);
    part.append(make('span', 'num', number(i)), p.scene.short);
    button.append(make('span', 'bar'), part);
    button.addEventListener('click', () => select(i));
    chapters.append(button);
    progress.append(make('span'));
  });
  function select(n, dir = n < active ? -1 : 1, initial = false) {
    const i = (n + items.length) % items.length;
    if (!initial) dismissHint();
    if (!initial && i === active) {
      paint(visual, items[i], dir, false);
      return;
    }
    const project = items[i],
      scene = project.scene;
    const refocus = copy.contains(document.activeElement);
    active = i;
    ['--bg', '--accent', '--signal'].forEach((v, j) => show.style.setProperty(v, scene.colors[j]));
    document.querySelector('meta[name=theme-color]').content = scene.colors[0];
    work.querySelector('#current').textContent = number(i);
    copy.replaceChildren(...projectCopy(project, i));
    if (refocus) copy.querySelector('button').focus({ preventScroll: true });
    paint(visual, project, dir, initial);
    copy
      .querySelectorAll('.term')
      .forEach((t, j) =>
        animate(
          t,
          [
            { transform: 'translateY(' + (dir > 0 ? 118 : -119) + '%) rotate(' + dir * 3 + 'deg)' },
            { transform: 'none' }
          ],
          810,
          initial ? 110 + j * 108 : 65 + j * 93
        )
      );
    ['.scene-info', '.summary', '.primary'].forEach((s, j) =>
      animate(
        copy.querySelector(s),
        [
          { opacity: 0, transform: 'translateY(' + (j ? 19 : 8) + 'px)' },
          { opacity: 1, transform: 'none' }
        ],
        640,
        [60, 310, 395][j]
      )
    );
    Array.from(chapters.children).forEach((b, j) => {
      if (j === active) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
      progress.children[j].classList.toggle('current', j === active);
    });
    work.querySelector('#announce').textContent = project.name + ' — ' + (i + 1) + ' of ' + items.length;
    expand(i);
  }
  work.querySelector('#next').addEventListener('click', () => select(active + 1, 1));
  work.querySelector('#prev').addEventListener('click', () => select(active - 1, -1));
  work.querySelector('#replay').addEventListener('click', () => {
    dismissHint();
    paint(visual, items[active], 1, false);
  });
  work.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || !['ArrowRight', 'ArrowLeft'].includes(e.key))
      return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 1 : -1;
    select(active + step, step);
    if (chapters.contains(document.activeElement)) chapters.children[active].focus({ preventScroll: true });
  });
  work.querySelector('.feature').hidden = false;
  work.querySelector('.scenenav').hidden = false;
  select(0, 1, true);
  if (location.hash === '#catalogue')
    document.getElementById('catalogue').scrollIntoView({ behavior: 'instant' });
}
