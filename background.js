chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (!changeInfo.url) return;

    let parsed;
    try {
        parsed = new URL(changeInfo.url);
    } catch {
        return;
    }

    if (parsed.hostname === "www.pixiv.net" && /\/tags\/.+\/(?:illustrations|manga|artworks)/.test(parsed.pathname)) {
        chrome.scripting.insertCSS({
            target: { tabId: tabId },
            files: ["./foreground_styles.css"]
        })
            .then(() => {
                return chrome.scripting.executeScript({
                    target: { tabId: tabId },
                    files: ["./foreground.js"]
                });
            })
            .catch(err => console.log(err));
    }
});
