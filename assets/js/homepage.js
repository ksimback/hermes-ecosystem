(function() {
  // ── Report banner dismiss ──
  const reportBanner = document.getElementById('report-banner');
  const reportBannerClose = document.getElementById('report-banner-close');

  if (reportBanner) {
    // Keyed by destination, so dismissing one banner never hides the next.
    const dismissedKey = 'hermes-banner-dismissed:' + reportBanner.querySelector('a')?.getAttribute('href');
    try {
      if (localStorage.getItem(dismissedKey)) {
        reportBanner.classList.add('hidden');
      }
    } catch {}
    reportBannerClose.addEventListener('click', () => {
      reportBanner.classList.add('hidden');
      try { localStorage.setItem(dismissedKey, '1'); } catch {}
    });
  }

  // ── Live ecosystem stats (masthead meta + stats row) ──
  async function fetchStars() {
    try {
      const [starsRes, historyRes] = await Promise.all([
        fetch('/api/stars'),
        fetch('/api/stars-history?days=30').catch(() => null)
      ]);

      if (!starsRes.ok) return;
      const data = await starsRes.json();

      let history = null;
      let historyIsFresh = false;
      if (historyRes && historyRes.ok) {
        const histData = await historyRes.json();
        history = histData.history || [];
        historyIsFresh = histData.stale === false;
      }

      if (data.stale) {
        console.warn('[stars] displaying a stale snapshot:', data.degradedReason || data.source);
      }

      const timeSeries = {};
      if (historyIsFresh && history && history.length > 0) {
        for (const snapshot of history) {
          for (const [key, stars] of Object.entries(snapshot.data || {})) {
            if (!timeSeries[key]) timeSeries[key] = [];
            timeSeries[key].push(stars);
          }
        }
      }

      // Require 8 snapshots (= 7 full days, since cron runs daily) before
      // counting a repo toward weekly growth — sparse history mislabels
      // "since first snapshot" as "weekly" and inflates the number.
      let sumDelta = 0;
      for (const series of Object.values(timeSeries)) {
        if (series.length < 8) continue;
        const delta = series[series.length - 1] - series[series.length - 8];
        if (delta > 0) sumDelta += delta;
      }

      // Stats row
      if (data.totals) {
        const totalStars = document.getElementById('stat-total-stars');
        if (totalStars) totalStars.textContent = formatStars(data.totals.stars);
        const totalRepos = document.getElementById('stat-total-repos');
        if (totalRepos) totalRepos.textContent = data.totals.count;
        const weekEl = document.getElementById('stat-week-delta');
        if (weekEl) weekEl.textContent = sumDelta > 0 ? '+' + formatStars(sumDelta) : '—';
      }

      // Masthead meta
      const metaCount = document.getElementById('meta-count');
      if (metaCount && data.totals?.count) metaCount.textContent = data.totals.count + '·repos';

      const metaAtlas = document.getElementById('meta-atlas');
      if (metaAtlas && data.atlas?.stars) {
        metaAtlas.textContent = '★ ' + data.atlas.stars + ' · star this repo';
      }

      // Hero sub count
      const heroSubCount = document.getElementById('hero-sub-count');
      if (heroSubCount && data.totals?.count) heroSubCount.textContent = data.totals.count;
    } catch (e) {
      console.log('Stars API unavailable, using static counts', e);
    }
  }

  // Hermes version, sourced from the authoritative release notes
  // (data/latest-release.json) — a small static file that's always fresh and
  // independent of the /api/stars GraphQL/cache path that stranded the version
  // at a stale value. Static baked spans are the pre-JS fallback.
  async function fetchVersion() {
    try {
      const res = await fetch('/data/latest-release.json');
      if (!res.ok) return;
      const r = await res.json();
      if (!r || !r.version) return;
      const mv = document.getElementById('meta-version');
      if (mv) mv.textContent = 'hermes·' + r.version;
      const hv = document.getElementById('hero-version');
      if (hv) hv.textContent = r.version;
      const ht = document.getElementById('hero-version-tag');
      // Since v0.21.6 the tag is the version itself; show the date instead.
      const sub = r.tag && r.tag !== r.version ? r.tag : String(r.publishedAt || '').slice(0, 10);
      if (ht && sub) ht.textContent = sub;
    } catch (e) {
      console.log('Version unavailable', e);
    }
  }

  function formatStars(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return String(n);
  }

  fetchStars();
  fetchVersion();

  // ── Chat Widget ──
  const chatBtn = document.getElementById('chat-btn');
  const chatPanel = document.getElementById('chat-panel');
  const chatClose = document.getElementById('chat-close');
  const chatClear = document.getElementById('chat-clear');
  const chatInput = document.getElementById('chat-input');
  const chatSend = document.getElementById('chat-send');
  const chatMessages = document.getElementById('chat-messages');

  const CHAT_STORAGE_KEY = 'hermes-chat-history-v1';
  const CHAT_MAX_SAVED = 30;
  const WELCOME_MSG = "hi — i'm the hermes atlas assistant. ask me anything about hermes agent: tools, skills, comparisons, setup.";

  let chatHistory = [];
  let chatRequest = null;

  function loadChatHistory() {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed;
    } catch { return null; }
  }

  function saveChatHistory() {
    try {
      const trimmed = chatHistory.slice(-CHAT_MAX_SAVED);
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(trimmed));
    } catch (e) {
      // Full-storage devices lose the history on reload; say so in the console.
      if (e?.name === 'QuotaExceededError') {
        console.warn('[chat] localStorage quota exceeded — chat history will not persist this session');
      }
    }
  }

  function clearChatHistory() {
    // Otherwise an answer still streaming would be saved after the clear.
    chatRequest?.abort();
    chatHistory = [];
    try { localStorage.removeItem(CHAT_STORAGE_KEY); } catch {}
    chatMessages.innerHTML = '';
    appendStaticMessage('assistant', WELCOME_MSG);
    syncStarters();
  }

  // Citations come from the API's meta trailer, already filtered to published
  // pages with resolved URLs (lib/source-links.js). Built with createElement
  // rather than innerHTML so a source label can never inject markup.
  function appendSources(el, sources) {
    if (!Array.isArray(sources) || sources.length === 0) return;
    const wrap = document.createElement('div');
    wrap.className = 'chat-sources';

    const label = document.createElement('span');
    label.className = 'chat-sources-label';
    label.textContent = 'sources';
    wrap.appendChild(label);

    const list = document.createElement('ul');
    for (const src of sources) {
      if (!src || typeof src.url !== 'string') continue;
      // Defense in depth: only ever render http(s) destinations.
      if (!/^https:\/\//i.test(src.url)) continue;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = src.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = src.label || src.url;
      if (src.kind) a.title = src.kind + ' — ' + src.url;
      li.appendChild(a);
      list.appendChild(li);
    }
    if (!list.children.length) return;
    wrap.appendChild(list);
    el.appendChild(wrap);
  }

  function appendModelBadge(el, modelUsed) {
    if (!modelUsed) return;
    const badge = document.createElement('div');
    badge.className = 'chat-model-badge';
    badge.textContent = formatModelName(modelUsed);
    badge.title = 'Answered by ' + modelUsed;
    el.appendChild(badge);
  }

  function appendStaticMessage(role, text, modelUsed, sources) {
    const el = document.createElement('div');
    el.className = 'chat-msg chat-' + role;
    el.innerHTML = role === 'user' ? escapeHtml(text) : renderMarkdown(text);
    if (role === 'assistant') {
      appendSources(el, sources);
      appendModelBadge(el, modelUsed);
    }
    chatMessages.appendChild(el);
    return el;
  }

  // Starter questions are the empty state: they show only before the first
  // exchange, and disappear once there is a conversation to read.
  const chatStarters = document.getElementById('chat-starters');

  function syncStarters() {
    chatStarters.hidden = chatHistory.length > 0;
  }

  for (const btn of chatStarters.querySelectorAll('.chat-starter')) {
    btn.addEventListener('click', () => {
      chatInput.value = btn.textContent.trim();
      sendMessage();
    });
  }

  function initChat() {
    appendStaticMessage('assistant', WELCOME_MSG);
    const saved = loadChatHistory();
    if (saved) {
      chatHistory = saved;
      for (const msg of saved) {
        appendStaticMessage(msg.role, msg.content, msg.model, msg.sources);
      }
    }
    syncStarters();
  }

  // ── Panel open/close, focus management ──
  // The panel is a modal dialog: while it is open, Tab must not escape into the
  // page behind it, Escape must close it, and focus must return to the trigger
  // so a keyboard user is not dumped at the top of the document.
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  function chatIsOpen() {
    return chatPanel.classList.contains('open');
  }

  function focusableInPanel() {
    // Deliberately not an offsetParent check: the panel is position:fixed, so
    // offsetParent is null for it and every descendant, which would leave the
    // trap with nothing to cycle through. The only conditional visibility in
    // here is the `hidden` attribute on the starters block, so test for that.
    return Array.from(chatPanel.querySelectorAll(FOCUSABLE)).filter(
      (el) => !el.disabled && !el.closest('[hidden]'),
    );
  }

  function openChat() {
    chatPanel.classList.add('open');
    chatBtn.setAttribute('aria-expanded', 'true');
    syncStarters();
    chatInput.focus();
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function closeChat() {
    if (!chatIsOpen()) return;
    chatPanel.classList.remove('open');
    chatBtn.setAttribute('aria-expanded', 'false');
    chatBtn.focus();
  }

  chatBtn.addEventListener('click', () => {
    if (chatIsOpen()) closeChat();
    else openChat();
  });
  chatClose.addEventListener('click', closeChat);

  document.addEventListener('keydown', (e) => {
    if (!chatIsOpen()) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeChat();
      return;
    }

    if (e.key !== 'Tab') return;
    const items = focusableInPanel();
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];

    // Wrap at both ends. Also catches the case where focus has drifted outside
    // the panel entirely (e.g. a click on the page behind it).
    if (!chatPanel.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  chatClear.addEventListener('click', () => {
    if (chatHistory.length === 0 || confirm('clear conversation history?')) {
      clearChatHistory();
      chatInput.focus();
    }
  });

  // Visible "working" state; the text is for screen readers only.
  function buildLoadingSkeleton() {
    const wrap = document.createElement('span');
    wrap.className = 'chat-loading-dots';
    for (let i = 0; i < 3; i++) wrap.appendChild(document.createElement('i'));
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = 'searching the research…';
    wrap.appendChild(sr);
    return wrap;
  }

  async function sendMessage() {
    const msg = chatInput.value.trim();
    if (!msg) return;

    // Earlier turns only: the current question travels as `message`.
    const history = chatHistory.slice(-6).map(({ role, content }) => ({ role, content }));

    appendMessage('user', msg);
    chatInput.value = '';
    chatHistory.push({ role: 'user', content: msg });
    saveChatHistory();

    syncStarters();

    chatSend.disabled = true;
    chatInput.disabled = true;
    const loadingEl = appendMessage('assistant', '');
    loadingEl.classList.add('loading');
    // Announce that work is in flight without narrating every streamed token.
    loadingEl.setAttribute('aria-busy', 'true');
    loadingEl.appendChild(buildLoadingSkeleton());

    const controller = new AbortController();
    chatRequest = controller;
    const timeoutId = setTimeout(() => controller.abort(), 90000);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history }),
        signal: controller.signal
      });

      if (!res.ok) {
        if (res.headers.get('content-type')?.includes('application/json')) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Error ' + res.status);
        }
        throw new Error('Error ' + res.status + '. Please try again.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const cleaned = chunk.replace(/​/g, '');
        if (!cleaned) continue;

        fullResponse += cleaned;
        const displayText = fullResponse.replace(/‎__META__.*?__META__‎/, '');
        loadingEl.classList.remove('loading');
        loadingEl.innerHTML = renderMarkdown(displayText);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }

      let modelUsed = null;
      let sources = null;
      const trailerMatch = fullResponse.match(/‎__META__(.*?)__META__‎/);
      if (trailerMatch) {
        try {
          const meta = JSON.parse(trailerMatch[1]);
          modelUsed = meta.model;
          if (Array.isArray(meta.sources)) sources = meta.sources;
        } catch {}
        fullResponse = fullResponse.replace(trailerMatch[0], '');
      }

      if (!fullResponse.trim()) throw new Error('no response received. please try again.');

      loadingEl.innerHTML = renderMarkdown(fullResponse);
      loadingEl.removeAttribute('aria-busy');
      appendSources(loadingEl, sources);
      appendModelBadge(loadingEl, modelUsed);

      chatHistory.push({ role: 'assistant', content: fullResponse, model: modelUsed, sources });
      saveChatHistory();
    } catch (e) {
      let msg = e.message || 'something went wrong. please try again.';
      if (e.name === 'AbortError') {
        msg = 'request timed out. the AI service is slow right now — please try again.';
      }
      loadingEl.textContent = msg;
      loadingEl.classList.remove('loading');
      loadingEl.removeAttribute('aria-busy');
      loadingEl.classList.add('error');
    } finally {
      clearTimeout(timeoutId);
      chatSend.disabled = false;
      chatInput.disabled = false;
      chatInput.focus();
    }
  }

  chatSend.addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  function appendMessage(role, text) {
    const el = appendStaticMessage(role, text);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return el;
  }

  function escapeHtml(s) {
    return s
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  }

  function formatModelName(id) {
    let name = id.replace(/-\d{8}$/, '');
    const parts = name.split('/');
    const lastPart = parts[parts.length - 1];
    if (lastPart.includes('gemini')) return 'powered by gemini';
    if (lastPart.includes('claude')) return 'powered by claude';
    return 'powered by ' + lastPart;
  }

  // Everything below works on text that is already HTML-escaped, so only the
  // tags these functions add become markup: a model reply carrying <script> or
  // <img onerror=...> (prompt injection, poisoned context) stays inert text.
  function renderMarkdown(text) {
    return renderBlocks(escapeHtml(text).split('\n'));
  }

  // One pass, so markup is never inserted inside a link's href. Only http(s)
  // and mailto URLs match, which keeps javascript: and data: links as text.
  const INLINE = /`([^`]+)`|\*\*(.+?)\*\*|\[Source: ([^\]]+)\]|\[([^\]]+)\]\(((?:https?:|mailto:)(?:[^\s()]|\([^\s()]*\))+)\)/gi;

  function renderInline(text) {
    return text.replace(INLINE, (match, code, bold, source, label, url) => {
      if (code) return `<code>${code}</code>`;
      if (bold) return `<strong>${renderInline(bold)}</strong>`;
      if (source) return `<span class="citation">${source}</span>`;
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${renderInline(label)}</a>`;
    });
  }

  // The lookahead leaves a "* * *" rule as text.
  const LIST_ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(?!\s|(?:[-*+]|\d{1,9}[.)])\s)(.*)/;
  const indentOf = (line) => line.search(/\S|$/);
  const dedent = (line, width) => line.slice(Math.min(width, indentOf(line)));
  const isTableRule = (line) => /^[\s|:-]+$/.test(line || '') && line.includes('|') && line.includes('-');

  function renderBlocks(lines) {
    let html = '';
    let paragraph = [];
    let i = 0;

    const flush = () => {
      html += renderInline(paragraph.join('\n').trim()).replace(/\n/g, '<br>');
      paragraph = [];
    };
    const skipBlank = (from) => {
      while (from < lines.length && !lines[from].trim()) from++;
      return from;
    };

    while (i < lines.length) {
      const line = lines[i];
      const heading = line.match(/^#{1,6}\s+(.+)/);
      const item = line.match(LIST_ITEM);

      if (/^\s*```[^`]*$/.test(line)) {
        flush();
        const code = [];
        // An unclosed fence is a reply still streaming: show what has arrived.
        for (i++; i < lines.length && !/^\s*```\s*$/.test(lines[i]); i++) code.push(dedent(lines[i], indentOf(line)));
        i++;
        html += `<pre><code>${code.join('\n')}</code></pre>`;
      } else if (heading) {
        flush();
        html += `<h4>${renderInline(heading[1])}</h4>`;
        i++;
      } else if (line.includes('|') && isTableRule(lines[i + 1])) {
        flush();
        const row = (source, tag) => `<tr>${source.trim().replace(/^\||\|$/g, '').split('|')
          .map((cell) => `<${tag}>${renderInline(cell.trim())}</${tag}>`).join('')}</tr>`;
        html += `<table>${row(line, 'th')}`;
        for (i += 2; i < lines.length && lines[i].includes('|'); i++) html += row(lines[i], 'td');
        html += '</table>';
      } else if (item) {
        flush();
        const ordered = /\d/.test(item[2]);
        const tag = ordered ? 'ol' : 'ul';
        html += `<${tag}>`;
        for (let m = item; m && /\d/.test(m[2]) === ordered; m = lines[i]?.match(LIST_ITEM)) {
          const nested = [];
          let next = skipBlank(++i);
          while (next < lines.length && indentOf(lines[next]) > m[1].length) {
            while (i <= next) nested.push(dedent(lines[i++], m[0].length - m[3].length));
            next = skipBlank(i);
          }
          html += `<li${ordered ? ` value="${parseInt(m[2], 10)}"` : ''}>${renderBlocks([m[3], ...nested])}</li>`;
          if (LIST_ITEM.test(lines[next])) i = next;
        }
        html += `</${tag}>`;
      } else {
        paragraph.push(line);
        i++;
      }
    }
    flush();
    return html;
  }

  initChat();
})();
