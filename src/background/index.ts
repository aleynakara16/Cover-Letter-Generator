function configureSidePanelBehavior() {
  if (!chrome.sidePanel?.setPanelBehavior) return;
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((err) => {
      console.error("[easyCover] Failed to configure side panel behavior:", err);
    });
}

configureSidePanelBehavior();

chrome.runtime.onInstalled.addListener(() => {
  configureSidePanelBehavior();
});

chrome.runtime.onStartup.addListener(() => {
  configureSidePanelBehavior();
});

// Fallback handler if openPanelOnActionClick is unavailable or not yet applied.
chrome.action.onClicked.addListener((tab) => {
  if (tab.windowId !== undefined && chrome.sidePanel?.open) {
    chrome.sidePanel.open({ windowId: tab.windowId }).catch((err) => {
      console.error("[easyCover] Failed to open side panel:", err);
    });
  }
});
