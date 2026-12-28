import { animate } from './page-motion.mjs';

// Both panels use native modal isolation. Restore the exact opener, even within an expanded row.
export function preparePanel(dialog, onClose) {
  const panel = dialog.querySelector('.panel');
  const closeButton = dialog.querySelector('[data-close]');
  let opener,
    leaving = false,
    animation;
  function open(trigger) {
    if (dialog.open) return;
    opener = trigger;
    dialog.showModal();
    panel.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
    animation = animate(panel, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], 590);
  }
  function finish() {
    dialog.close();
    onClose?.();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    leaving = false;
  }
  function close({ immediate = false } = {}) {
    if (!dialog.open || leaving) return;
    leaving = true;
    const start = getComputedStyle(panel).transform;
    animation?.cancel();
    animation = immediate
      ? null
      : animate(
          panel,
          [{ transform: start }, { transform: 'translateX(101%)' }],
          325,
          0,
          'cubic-bezier(.65,0,.35,1)'
        );
    if (animation) animation.onfinish = finish;
    else finish();
  }
  closeButton.addEventListener('click', () => close());
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const controls = Array.from(panel.querySelectorAll('a[href],button:not(:disabled)')).filter(
      (el) => el.getClientRects().length
    );
    const first = controls[0],
      last = controls.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  return { open, close };
}
