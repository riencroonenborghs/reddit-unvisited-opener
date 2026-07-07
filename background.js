function isVisited(url) {
  return new Promise((resolve) => {
    chrome.history.getVisits({ url }, (visits) => {
      if (chrome.runtime.lastError) {
        resolve(false); // treat lookup failures as "unvisited" rather than blocking
        return;
      }
      resolve(Boolean(visits && visits.length > 0));
    });
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function openUnvisited(links, limit, delayMs) {
  const unique = Array.from(new Set(links));
  const unvisited = [];

  for (const url of unique) {
    // eslint-disable-next-line no-await-in-loop
    const visited = await isVisited(url);
    if (!visited) unvisited.push(url);
  }

  const toOpen = limit && limit > 0 ? unvisited.slice(0, limit) : unvisited;

  for (let i = 0; i < toOpen.length; i++) {
    if (i > 0) {
      // eslint-disable-next-line no-await-in-loop
      await wait(delayMs);
    }
    chrome.tabs.create({ url: toOpen[i], active: false });
  }

  return {
    scanned: unique.length,
    unvisited: unvisited.length,
    opened: toOpen.length,
  };
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'OPEN_UNVISITED') {
    openUnvisited(msg.links, msg.limit, msg.delay).then(sendResponse);
    return true; // keep the message channel open for the async response
  }
  return false;
});
