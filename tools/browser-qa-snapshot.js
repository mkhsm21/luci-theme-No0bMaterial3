/*
 * No0bMaterial3 browser QA snapshot
 *
 * Development-only helper. Open the LuCI page under test, paste this file's
 * contents into the browser DevTools Console, and inspect/copy the returned
 * object. It only reads DOM geometry, accessibility names and computed theme
 * tokens. It does not change the page, issue requests, or read form values.
 */
(() => {
  const round = value => Math.round(value * 10) / 10;
  const root = document.documentElement;
  const body = document.body;
  const rootStyle = getComputedStyle(root);
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const main = document.querySelector('#maincontent');
  const view = document.querySelector('#view');

  const isVisible = element => {
    const style = getComputedStyle(element);
    return style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      element.getClientRects().length > 0;
  };

  const describe = element => {
    const rect = element.getBoundingClientRect();
    const classes = typeof element.className === 'string'
      ? element.className.trim().split(/\s+/).filter(Boolean).slice(0, 5)
      : [];

    return {
      tag: element.tagName.toLowerCase(),
      id: element.id || null,
      classes,
      left: round(rect.left),
      right: round(rect.right),
      width: round(rect.width),
      height: round(rect.height)
    };
  };

  const elements = Array.from(document.querySelectorAll('body *'));
  const visibleElements = elements.filter(isVisible);

  const overflowCandidates = visibleElements
    .filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 &&
        (rect.left < -1 || rect.right > viewportWidth + 1);
    })
    .slice(0, 30)
    .map(describe);

  const focusableSelector = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])', 'textarea:not([disabled])',
    '[role="button"]', '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  const focusable = visibleElements.filter(element => element.matches(focusableSelector));
  const unnamedFocusable = focusable
    .filter(element => {
      const labels = element.labels ? Array.from(element.labels) : [];
      const labelledBy = element.getAttribute('aria-labelledby');
      const referencedLabel = labelledBy && labelledBy.split(/\s+/)
        .map(id => document.getElementById(id))
        .filter(Boolean)
        .map(node => node.textContent.trim())
        .join(' ');
      const text = element.innerText || element.textContent || '';
      return !(
        (element.getAttribute('aria-label') || '').trim() ||
        (referencedLabel || '').trim() ||
        labels.some(label => label.textContent.trim()) ||
        (element.getAttribute('title') || '').trim() ||
        (element.getAttribute('alt') || '').trim() ||
        (element.value || '').trim() ||
        text.trim()
      );
    })
    .slice(0, 30)
    .map(describe);

  const images = Array.from(document.images);
  const brokenImages = images
    .filter(image => image.complete && image.naturalWidth === 0)
    .map(image => ({ id: image.id || null, alt: image.alt || null }))
    .slice(0, 20);

  const active = document.activeElement;
  const activeDescription = active && active !== document.body ? describe(active) : null;

  return {
    route: body.getAttribute('data-page'),
    appearance: root.getAttribute('data-argon-mode'),
    palette: root.getAttribute('data-color-palette'),
    density: root.getAttribute('data-density'),
    viewport: {
      width: viewportWidth,
      height: viewportHeight,
      devicePixelRatio: window.devicePixelRatio
    },
    document: {
      clientWidth: root.clientWidth,
      scrollWidth: root.scrollWidth,
      horizontalOverflowPx: Math.max(0, root.scrollWidth - root.clientWidth)
    },
    regions: {
      maincontent: main ? describe(main) : null,
      view: view ? describe(view) : null
    },
    accessibility: {
      visibleFocusableCount: focusable.length,
      unnamedFocusableCount: unnamedFocusable.length,
      unnamedFocusable,
      activeElement: activeDescription
    },
    mediaPreferences: {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      increasedContrast: window.matchMedia('(prefers-contrast: more)').matches,
      forcedColors: window.matchMedia('(forced-colors: active)').matches,
      darkSystemPreference: window.matchMedia('(prefers-color-scheme: dark)').matches
    },
    themeTokens: {
      primary: rootStyle.getPropertyValue('--md-sys-color-primary').trim(),
      surface: rootStyle.getPropertyValue('--md-sys-color-surface').trim(),
      onSurface: rootStyle.getPropertyValue('--md-sys-color-on-surface').trim(),
      error: rootStyle.getPropertyValue('--md-sys-color-error').trim(),
      success: rootStyle.getPropertyValue('--md-sys-color-success').trim()
    },
    images: {
      total: images.length,
      brokenCount: brokenImages.length,
      broken: brokenImages
    },
    visibleOverflowCandidateCount: overflowCandidates.length,
    visibleOverflowCandidates: overflowCandidates
  };
})();
