const statusEl = document.getElementById('status');
const scanBtn = document.getElementById('scanBtn');
const limitInput = document.getElementById('limit');
const delayInput = document.getElementById('delay');

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = kind || '';
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

scanBtn.addEventListener('click', async () => {
  scanBtn.disabled = true;
  setStatus('Scanning page for links...');

  try {
    const tab = await getActiveTab();

    if (!tab || !tab.url || (!tab.url.includes('old.reddit.com') && !tab.url.includes('www.reddit.com'))) {
      setStatus('Open a page on old.reddit.com old-style www.reddit.com first, then try again.', 'error');
      scanBtn.disabled = false;
      return;
    }

    let response;
    try {
      response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_LINKS' });
    } catch (err) {
      setStatus('Could not reach the page. Try reloading the tab and re-opening this popup.', 'error');
      scanBtn.disabled = false;
      return;
    }

    const links = (response && response.links) || [];

    if (links.length === 0) {
      setStatus('No post links found on this page.', 'error');
      scanBtn.disabled = false;
      return;
    }

    setStatus(`Found ${links.length} links. Checking history...`);

    const limit = parseInt(limitInput.value, 10) || 0;
    const delay = parseInt(delayInput.value, 10) || 0;

    const result = await chrome.runtime.sendMessage({
      type: 'OPEN_UNVISITED',
      links,
      limit,
      delay,
    });

    setStatus(
      `Scanned ${result.scanned} links · ${result.unvisited} unvisited · opened ${result.opened} tab(s).`,
      'success'
    );
  } catch (err) {
    setStatus(`Error: ${err.message || err}`, 'error');
  } finally {
    scanBtn.disabled = false;
  }
});
