import test from 'node:test';
import assert from 'node:assert/strict';
import { discoverRepositories, loadRepositories, USERNAME } from '../public/discovery.mjs';
import { normalizeProject } from '../public/projects.mjs';

function repo(id, name, owner = USERNAME) {
  return { id, name, full_name: `${owner}/${name}`, visibility: 'public', fork: false };
}

test('a full page without Link still discovers a bare repository on the next page', async () => {
  const first = Array.from({ length: 100 }, (_, i) => repo(i + 1, `tool-${i}`));
  const next = { ...repo(101, 'new-unlisted-tool'), homepage: null, description: null, language: null };
  const pages = [];
  const result = await discoverRepositories({ fetchImpl: async raw => {
    const url = new URL(raw);
    if (url.pathname.endsWith('/orgs')) return Response.json([]);
    const page = Number(url.searchParams.get('page') || 1);
    pages.push(page);
    return Response.json(page === 1 ? first : [next]);
  } });

  assert.deepEqual(pages, [1, 2]);
  assert.deepEqual(result.errors, []);
  assert.equal(result.repositories.length, 101);
  const found = result.repositories.find(item => item.id === next.id);
  assert.ok(found);
  const project = normalizeProject(found);
  assert.equal(project.name, next.name);
  assert.equal(project.primaryUrl, `https://github.com/${next.full_name}`);
  assert.equal(project.site, null);
  assert.ok(project.description.trim());
});

test('same-name projects survive a retry with separate owners and destinations', async t => {
  const name = 'shared-tool';
  const personal = repo(1, name);
  const team = repo(2, name, 'test-team');
  let attempts = 0;
  t.mock.method(globalThis, 'fetch', async raw => {
    const { pathname } = new URL(raw);
    if (pathname.endsWith('/orgs')) return Response.json([{ login: 'test-team' }]);
    if (pathname.startsWith('/users/')) return Response.json([personal]);
    attempts++;
    return attempts === 1 ? Response.json([], { status: 503 }) : Response.json([team]);
  });

  const partial = await loadRepositories();
  assert.equal(partial.errors.length, 1);
  assert.deepEqual(partial.repositories, [personal]);
  await loadRepositories();
  assert.equal(attempts, 1);

  const recovered = await loadRepositories({ retry: true });
  assert.deepEqual(recovered.errors, []);
  const links = recovered.repositories.map(item => normalizeProject(item).primaryUrl);
  assert.deepEqual(links.sort(), [personal, team].map(item => `https://github.com/${item.full_name}`).sort());
  assert.deepEqual(await loadRepositories(), recovered);
  assert.equal(attempts, 2);
});
