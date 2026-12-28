import { excludePortfolio, loadRepositories } from './discovery.mjs';
import { curated, additional, metadata } from './project-data.mjs';
import { normalizeProject } from './projects.mjs';
import { projectRow, renderCatalogue } from './render.mjs';

const pageSize = 12;

function catalogueProject(repository) {
  const project = normalizeProject(repository);
  const editorial = metadata.get(repository.full_name.toLowerCase());
  if (!editorial?.description && !(typeof repository.description === 'string' && repository.description.trim())) {
    project.description = 'Explore the source on GitHub.';
  }
  project.language = typeof repository.language === 'string' ? repository.language.trim() : '';
  return project;
}

export async function initCatalogue(document) {
  const grid = document.getElementById('projectsGrid');
  const status = document.getElementById('projectsStatus');
  const count = document.getElementById('projectCount');
  const order = document.querySelector('.collection-order');
  const retry = document.getElementById('projectsRetry');
  const more = document.getElementById('showMore');
  const cases = document.getElementById('caseStudies');
  const local = excludePortfolio([...curated, ...additional]).map((entry, index) => ({
    identity: entry.fullName?.toLowerCase(),
    row: projectRow(document, normalizeProject(null, entry), index, true)
  }));
  let projects = [];

  function showCases() {
    const discovered = new Set(projects.map(p => p.fullName.toLowerCase()));
    // Keep an open local case and its focus intact while GitHub results arrive.
    let visible = 0;
    for (const { identity, row } of local) {
      if (discovered.has(identity)) {
        row.remove();
        continue;
      }
      if (cases.children[visible] !== row) cases.insertBefore(row, cases.children[visible] || null);
      row.querySelector('.num').textContent = String(++visible).padStart(2, '0');
    }
    cases.parentElement.hidden = visible === 0;
  }

  function showPage(offset) {
    renderCatalogue(document, grid, projects.slice(offset, offset + pageSize), { offset });
    const remaining = projects.length - grid.children.length;
    more.hidden = remaining === 0;
    more.textContent = `Show more (${remaining} remaining)`;
    if (offset) {
      const firstNew = grid.children[offset].querySelector('h2');
      firstNew.tabIndex = -1;
      firstNew.focus();
    }
  }

  async function refresh(isRetry) {
    grid.setAttribute('aria-busy', 'true');
    retry.disabled = true;
    order.hidden = true;
    count.textContent = 'Looking for public repositories…';
    const result = await loadRepositories({ retry: isRetry }).catch(() => null);
    projects = result ? result.repositories.map(catalogueProject) : [];
    showPage(0);
    showCases();

    const total = projects.length;
    const failed = !result || result.errors.length > 0;
    let message;
    if (failed) {
      message = total ? `${total} loaded. Some sources did not respond.` : 'GitHub is unavailable right now.';
    } else {
      message = total ? `${total} public ${total === 1 ? 'repository' : 'repositories'}` : 'No public projects to show yet.';
    }
    order.hidden = failed || total < 2;
    grid.setAttribute('aria-busy', 'false');
    count.textContent = message;
    retry.hidden = !failed;
    retry.disabled = false;
    if (isRetry && retry.hidden) status.focus();
  }

  more.addEventListener('click', () => showPage(grid.children.length));
  retry.addEventListener('click', () => refresh(true));
  showCases();
  await refresh(false);
}
