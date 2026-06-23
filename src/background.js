const DEFAULT_DESTINATION = "witchsky.app";
const REDIRECT_RULE_ID = 1;
const DISABLED_BADGE_COLOR = "#9c4333";

async function syncState() {
  const { customDomain, redirectEnabled } = await chrome.storage.sync.get({
    customDomain: DEFAULT_DESTINATION,
    redirectEnabled: true,
  });

  if (!redirectEnabled) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [REDIRECT_RULE_ID],
    });
    await chrome.action.setBadgeBackgroundColor({ color: DISABLED_BADGE_COLOR });
    await chrome.action.setBadgeText({ text: "OFF" });
    return;
  }

  const domain = customDomain
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");

  const redirectRule = {
    id: REDIRECT_RULE_ID,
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
    removeRuleIds: [REDIRECT_RULE_ID],
    addRules: [redirectRule],
  });
  await chrome.action.setBadgeText({ text: "" });
}

chrome.runtime.onInstalled.addListener(syncState);
chrome.runtime.onStartup.addListener(syncState);

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "sync" && (changes.customDomain || changes.redirectEnabled)) {
    syncState();
  }
});
