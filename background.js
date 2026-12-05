const baseDomain = h => h.split('.').slice(-2).join('.');
const suspectTabs = new Map(); // newTabId -> opener hostname

// A page just opened a new tab: remember who opened it
chrome.webNavigation.onCreatedNavigationTarget.addListener(async (d) => {
  try {
    const opener = await chrome.tabs.get(d.sourceTabId);
    suspectTabs.set(d.tabId, new URL(opener.url).hostname);
  } catch (e) {}
});

// When that new tab navigates, close it if it's a different site
chrome.webNavigation.onBeforeNavigate.addListener((d) => {
  if (d.frameId !== 0 || !suspectTabs.has(d.tabId)) return;
  if (d.url.startsWith('about:')) return; // wait for the real URL

  const openerHost = suspectTabs.get(d.tabId);
  suspectTabs.delete(d.tabId);
  try {
    const newHost = new URL(d.url).hostname;
    if (baseDomain(newHost) !== baseDomain(openerHost)) {
      chrome.tabs.remove(d.tabId);
      console.log('[AdBlock] closed ad tab:', d.url);
    }
  } catch (e) {}
});

chrome.tabs.onRemoved.addListener(id => suspectTabs.delete(id));