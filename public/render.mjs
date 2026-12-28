export function element(document, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function detailButton(document, project, label = 'Project overview') {
  const button = element(document, 'button', 'explore-project rowlink', label);
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', `${label} for ${project.name}`);
  button.addEventListener('click', () => button.dispatchEvent(new CustomEvent('project:open', {
    bubbles: true, detail: { project, trigger: button }
  })));
  return button;
}

export function projectActions(document, project) {
  const actions = element(document, 'div', 'project-actions');
  for (const [label, url] of [['View site', project.site], ['View code', project.code]]) {
    if (!url) continue;
    const link = element(document, 'a', 'rowlink', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${label} for ${project.name} (opens in a new tab)`);
    const arrow = element(document, 'span', 'action-arrow', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(arrow);
    actions.append(link);
  }
  return actions;
}

export function projectRow(document, project, index, caseStudy = false) {
  const article = element(document, 'article', 'catalogue-project');
  const id = `${caseStudy ? 'case' : 'repo'}-${project.id}`;
  const number = element(document, 'span', 'num', String(index + 1).padStart(2, '0'));
  number.setAttribute('aria-hidden', 'true');

  const copy = element(document, 'div', 'project-copy');
  const meta = element(document, 'div', 'catalogue-meta');
  meta.id = `${id}-meta`;
  const owner = project.fullName?.split('/')[0];
  const language = caseStudy ? null : project.language;
  meta.append(element(document, 'span', 'catalogue-owner', owner || project.category));
  if (language) meta.append(element(document, 'span', 'catalogue-language', language));

  const title = element(document, 'h2', 'catalogue-name', project.name);
  title.id = `${id}-title`;
  const description = element(document, 'p', 'catalogue-description', project.description);
  const toggle = element(document, 'button', 'catalogue-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-labelledby', title.id);
  toggle.setAttribute('aria-describedby', meta.id);
  toggle.append(element(document, 'span', 'catalogue-plus'));

  // The owner already appears beside the title. Keep client roles and lifecycle labels.
  const role = project.role.split(' · ').filter(part => part !== owner).join(' · ');
  const labels = new Set([role, ...project.statuses].flatMap(value => value.split(' · ')));
  const context = element(document, 'p', 'catalogue-context', [...labels].join(' · '));
  if (role === 'Personal repository' && !project.statuses.length) context.className += ' personal';
  const actions = projectActions(document, project);
  actions.append(detailButton(document, project));
  const content = [context, description, actions];
  content.forEach((node, i) => { node.id = `${id}-content-${i}`; });
  toggle.setAttribute('aria-controls', content.map(node => node.id).join(' '));

  function expand(open) {
    toggle.setAttribute('aria-expanded', String(open));
    for (const node of content) node.hidden = !open;
  }
  expand(index === 0 && !caseStudy);
  toggle.addEventListener('click', () => expand(description.hidden));
  copy.append(meta, title, description, toggle, context, actions);
  article.append(number, copy);
  return article;
}

// Appending a new page preserves the expanded rows and their active controls.
export function renderCatalogue(document, container, projects, { offset = 0, caseStudy = false } = {}) {
  const rows = projects.map((project, i) => projectRow(document, project, offset + i, caseStudy));
  if (offset) container.append(...rows);
  else container.replaceChildren(...rows);
}
