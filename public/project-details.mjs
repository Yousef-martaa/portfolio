import { element, projectActions } from './render.mjs';
import { illustration } from './cover-art.mjs';
import { preparePanel } from './panel.mjs';

export function installProjectDetails(doc) {
  const dialog = doc.getElementById('dialog');
  const body = doc.getElementById('modalBody');
  const { open } = preparePanel(dialog, () => body.replaceChildren());
  const node = (...args) => element(doc, ...args);
  doc.addEventListener('project:open', (event) => {
    const { project: p, trigger } = event.detail;
    if (dialog.open) return;
    const scene = p.scene;
    doc.getElementById('modalLabel').textContent = scene?.category || p.category;
    const title = node('h2', '', scene?.label || p.name);
    title.id = 'modalHeading';
    const role = scene ? [scene.credit, scene.role].join('   /   ') : p.role;
    body.replaceChildren(title, node('p', 'lab', role));
    if (scene) {
      const mini = node('div', 'mini');
      mini.setAttribute('role', 'img');
      mini.setAttribute('aria-label', scene.alt);
      mini.append(illustration(p.motif));
      body.append(mini, node('p', '', scene.detail), node('p', '', scene.scope));
    } else {
      if (p.image) {
        const preview = node('div', 'mini');
        const image = node('img');
        image.alt = p.imageAlt || p.name;
        image.addEventListener('error', () => preview.remove());
        image.src = p.image;
        preview.append(image);
        body.append(preview);
      }
      body.append(node('p', '', p.description));
    }
    if (p.statuses?.length) body.append(node('p', 'lab', p.statuses.join(' · ')));
    if (p.technology) body.append(node('h3', '', 'Tools & methods'), node('p', 'lab', p.technology));
    if (p.site || p.code) body.append(projectActions(doc, p));
    if (scene) {
      const contact = node('a', 'primary', 'Get in touch ↗');
      contact.href = 'contact.html';
      body.append(contact);
    }
    open(trigger);
  });
}
