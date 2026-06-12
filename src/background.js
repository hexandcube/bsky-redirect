const DEFAULT_DESTINATION = "witchsky.app";

async function updateRedirectRules() {
  const data = await chrome.storage.sync.get({ customDomain: DEFAULT_DESTINATION });
  let domain = data.customDomain
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");

  const redirectRule = {
    id: 1,
    priority: 1,
    action: {
      type: "redirect",
      redirect: {
        transform: { host: domain },
      },
    },
    condition: {
      urlFilter: "*://bsky.app/*",
      resourceTypes: ["main_frame"],
    },
  };

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1],
    addRules: [redirectRule],
  });
}

chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});

chrome.runtime.onInstalled.addListener(updateRedirectRules);

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "sync" && changes.customDomain) {
    updateRedirectRules();
  }
});
