export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const ease = 'cubic-bezier(.18,.79,.19,1)';
export const wipe = 'cubic-bezier(.74,0,.18,1)';

export function animate(node, frames, duration, delay = 0, easing = ease) {
  if (reduced.matches || !node?.animate) return;
  return node.animate(frames, { duration, delay, easing, fill: 'backwards' });
}
