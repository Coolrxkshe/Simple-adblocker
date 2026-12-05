(() => {
  const realOpen = window.open;
  const baseDomain = h => h.split('.').slice(-2).join('.');

  window.open = function (url, ...args) {
    try {
      const target = new URL(url, location.href);
      if (baseDomain(target.hostname) === baseDomain(location.hostname)) {
        return realOpen.call(window, url, ...args); // same site: allow
      }
    } catch (e) {}
    console.log('[AdBlock] blocked popup:', url);
    return null;
  };
})();