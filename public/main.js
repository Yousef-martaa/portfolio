import('./site.mjs')
  .then(({ init }) => init())
  .catch((error) => {
    const status = document.getElementById('projectsStatus') || document.getElementById('announce');
    if (status) {
      status.classList.remove('sr');
      status.textContent = 'Projects could not load. Use the GitHub link to browse the repositories.';
    }
    document.getElementById('projectsGrid')?.setAttribute('aria-busy', 'false');
    console.error(error);
  });
