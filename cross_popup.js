// cross_popup.js
// Simple cross-domain-friendly popup / modal script
// Exposes window.CrossPopup.open(options) and listens for postMessage { type: 'CrossPopup.open', options }

(function () {
  if (window.CrossPopup) return; // don't re-init
  const styleId = 'cross-popup-styles';
  const containerId = 'cross-popup-container';

  function addStyles() {
    if (document.getElementById(styleId)) return;
    const css = `
      #${containerId} { position: fixed; inset: 0; display: none; align-items: center; justify-content: center; z-index: 2147483647; }
      #${containerId} .cp-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.45); }
      #${containerId} .cp-dialog { position: relative; max-width: 720px; width: 90%; background: #fff; border-radius: 8px; padding: 20px; box-shadow: 0 12px 30px rgba(0,0,0,0.25); z-index: 2; }
      #${containerId} .cp-close { position: absolute; right: 12px; top: 10px; cursor: pointer; font-size: 18px; border: none; background: none; }
    `;
    const s = document.createElement('style');
    s.id = styleId;
    s.appendChild(document.createTextNode(css));
    document.head.appendChild(s);
  }

  function createContainer() {
    if (document.getElementById(containerId)) return document.getElementById(containerId);

    const container = document.createElement('div');
    container.id = containerId;
    container.setAttribute('aria-hidden', 'true');
    container.innerHTML = `
      <div class="cp-backdrop" data-role="backdrop"></div>
      <div class="cp-dialog" role="dialog" aria-modal="true">
        <button class="cp-close" aria-label="Close">&times;</button>
        <div class="cp-content"></div>
      </div>
    `;
    document.body.appendChild(container);

    container.querySelector('[data-role="backdrop"]').addEventListener('click', () => CrossPopup.close());
    container.querySelector('.cp-close').addEventListener('click', () => CrossPopup.close());
    return container;
  }

  const CrossPopup = {
    open(options = {}) {
      addStyles();
      const c = createContainer();
      const content = c.querySelector('.cp-content');

      // options: { title, html, onCloseMessage, width, height }
      content.innerHTML = options.html || '';
      if (options.title) {
        const h = document.createElement('h2');
        h.textContent = options.title;
        content.insertBefore(h, content.firstChild);
      }
      c.style.display = 'flex';
      c.setAttribute('aria-hidden', 'false');

      // optionally send message when opened
      if (options.postOpenMessage && options.targetOrigin && options.targetWindow) {
        try {
          options.targetWindow.postMessage({ type: 'CrossPopup.opened', meta: options.meta || null }, options.targetOrigin);
        } catch (e) { /* ignore */ }
      }
      // keep reference for onClose callback
      CrossPopup._current = options;
    },

    close(result) {
      const c = document.getElementById(containerId);
      if (!c) return;
      c.style.display = 'none';
      c.setAttribute('aria-hidden', 'true');

      // If options requested a message back to opener, post it
      const opts = CrossPopup._current || {};
      if (opts.postCloseMessage && opts.targetOrigin && opts.targetWindow) {
        try {
          opts.targetWindow.postMessage({ type: 'CrossPopup.closed', result: result || null, meta: opts.meta || null }, opts.targetOrigin);
        } catch (e) { /* ignore */ }
      }
      CrossPopup._current = null;
    },

    toggle() {
      const c = document.getElementById(containerId);
      if (!c || c.style.display === 'none') return CrossPopup.open();
      CrossPopup.close();
    }
  };

  // allow control via postMessage for cross-origin opener
  window.addEventListener('message', (ev) => {
    // For safety, caller should check ev.origin on their side; here we accept but you can whitelist:
    try {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'CrossPopup.open') {
        // msg.options can include targetOrigin/targetWindow info to enable two-way
        const opts = msg.options || {};
        // set targetWindow to the source window so we can reply
        opts.targetWindow = ev.source;
        opts.targetOrigin = ev.origin;
        CrossPopup.open(opts);
      } else if (msg.type === 'CrossPopup.close') {
        CrossPopup.close(msg.result);
      }
    } catch (e) {
      /* ignore malformed messages */
    }
  });

  // expose globally
  window.CrossPopup = CrossPopup;
})();
