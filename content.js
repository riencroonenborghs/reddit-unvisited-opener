// Gathers post permalinks from an www.reddit.com listing/search/multi page.
function collectRedditLinks() {
  const urls = new Set();

  const addHref = (href) => {
    if (!href) return;
    try {
      const abs = new URL(href, location.origin).href;
      urls.add(abs);
    } catch (e) {
      /* ignore malformed URLs */
    }
  };

  // Each post on www.reddit.com is a div.thing; the post title is a.title.
  // We prefer the comments permalink (a.comments) when available since that's
  // the stable, de-duplicated URL for the post; fall back to the title link
  // (used for self posts or when linking straight to an external URL).
  document.querySelectorAll('div.thing').forEach((thing) => {
    const commentsLink = thing.querySelector('a.comments');
    const titleLink = thing.querySelector('a.title');
    if (commentsLink && commentsLink.getAttribute('href')) {
      addHref(commentsLink.getAttribute('href'));
    } else if (titleLink && titleLink.getAttribute('href')) {
      addHref(titleLink.getAttribute('href'));
    }
  });

  // Fallback in case markup doesn't match div.thing (e.g. some listing variants)
  if (urls.size === 0) {
    document.querySelectorAll('a.title, a.comments').forEach((a) => addHref(a.getAttribute('href')));
  }

  return Array.from(urls);
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'GET_LINKS') {
    sendResponse({ links: collectRedditLinks() });
  }
  // no async response needed
});
