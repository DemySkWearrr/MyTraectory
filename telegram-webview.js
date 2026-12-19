/* Progressive enhancement only. Telegram is not the app's identity provider. */
(() => {
  const app = window.Telegram?.WebApp;
  if (!app || app.platform === 'unknown') return;
  document.documentElement.classList.add('mt-in-telegram');
  function cssSafeArea() {
    const root = document.documentElement;
    for (const edge of ['top', 'right', 'bottom', 'left']) {
      const px = Math.max(0, Number(app.contentSafeAreaInset?.[edge]) || 0);
      root.style.setProperty('--mt-telegram-safe-' + edge, px + 'px');
    }
  }
  cssSafeArea();
  app.onEvent?.('contentSafeAreaChanged', cssSafeArea);
  app.ready?.();
  app.expand?.();
})();
