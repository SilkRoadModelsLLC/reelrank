chrome.action.onClicked.addListener(async tab => {
  if (tab.id !== undefined) {
    try {
      const opened = await chrome.tabs.sendMessage(tab.id, {type: 'open-reelrank'}, {frameId: 0});
      if (opened) return;
    } catch { /* The tab may be unrelated or predate installation. */ }
  }
  await chrome.tabs.create({url: chrome.runtime.getURL('start.html')});
});
