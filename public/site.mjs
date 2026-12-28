import { preparePanel } from './panel.mjs';

function installMenu() {
  const button = document.querySelector('.menu');
  const dialog = document.getElementById('menuDialog');
  const menu = preparePanel(dialog);
  button.addEventListener('click', () => menu.open(button));
  dialog.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    menu.close({ immediate: true });
    if (link.hash && link.pathname === location.pathname) {
      document.querySelector(link.hash)?.focus({ preventScroll: true });
    }
  });
  const narrow = matchMedia('(max-width: 900px)');
  narrow.addEventListener('change', () => {
    if (!narrow.matches && dialog.open) menu.close({ immediate: true });
  });
  button.hidden = false;
}

export async function init() {
  installMenu();
  const work = document.getElementById('work');
  const catalogue = document.getElementById('projectsGrid');
  if (!work && !catalogue) return;
  const [{ installProjectDetails }, page] = await Promise.all([
    import('./project-details.mjs'),
    work ? import('./reel.mjs') : import('./catalogue.mjs')
  ]);
  installProjectDetails(document);
  if (work) page.createReel(work);
  else await page.initCatalogue(document);
}
