/* Tells the guide page how tall the status window is, so its frame grows and folds with it. */
if (window.parent !== window) {
  const root = document.getElementById('root');
  document.documentElement.style.overflow = 'hidden';
  new ResizeObserver(() => parent.postMessage({ isoldeStatusHeight: root.getBoundingClientRect().height }, '*')).observe(root);
}
