const DEFAULT_DESTINATION = "witchsky.app";

function isValidDomain(input) {
  let domain = input
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");

  const domainRegex = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  const localhostRegex = /^localhost(:[0-9]+)?$/;

  return domainRegex.test(domain) || localhostRegex.test(domain);
}

document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.sync.get({ customDomain: DEFAULT_DESTINATION, redirectEnabled: true }, (items) => {
    document.getElementById("domain").value = items.customDomain;
    document.getElementById("enabled").checked = items.redirectEnabled;
  });
});

document.getElementById("enabled").addEventListener("change", (event) => {
  chrome.storage.sync.set({ redirectEnabled: event.target.checked });
});

document.getElementById("save").addEventListener("click", () => {
  const domainInput = document.getElementById("domain").value;
  const status = document.getElementById("status");

  if (!isValidDomain(domainInput)) {
    status.textContent = "Error: Please enter a valid domain (e.g. witchsky.app)";
    status.classList.add("error");
    return;
  }

  chrome.storage.sync.set({ customDomain: domainInput }, () => {
    status.textContent = "Settings saved!";
    status.classList.remove("error");

    setTimeout(() => {
      status.textContent = "";
    }, 3000);
  });
});
