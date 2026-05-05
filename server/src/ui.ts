import { API_CATEGORIES } from "./routes/proxy.ts";

const methodOptgroups = API_CATEGORIES.map(
    (cat) =>
        `<optgroup label="${cat.label}">\n` +
        cat.methods.map((m) => `  <option value="${m}">${m}</option>`).join("\n") +
        `\n</optgroup>`,
).join("\n");

export const UI_HTML = /* html */ `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>ZCA-JS Tester</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  body { font-family: 'Segoe UI', sans-serif; }
  .tab-active { border-bottom: 2px solid #6366f1; color: #6366f1; font-weight: 600; }
  pre { white-space: pre-wrap; word-break: break-all; }
  textarea, select, .mono { font-family: 'Consolas', 'Courier New', monospace; }
  optgroup { font-weight: 700; color: #a5b4fc; background: #1e1b4b; }
  option { font-weight: 400; color: #e2e8f0; background: #1e293b; }
</style>
</head>
<body class="bg-gray-950 text-gray-100 min-h-screen">

<!-- Header -->
<header class="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
  <div class="flex items-center gap-3">
    <span class="text-xl font-bold text-indigo-400">ZCA-JS</span>
    <span class="text-gray-500 text-sm">REST Tester</span>
  </div>
  <div id="serverStatus" class="flex items-center gap-2 text-sm text-gray-400">
    <span class="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span> Connecting...
  </div>
</header>

<div class="flex h-[calc(100vh-53px)]">

  <!-- Sidebar -->
  <aside class="w-64 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">

    <!-- Accounts section -->
    <div class="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
      <span class="font-semibold text-sm text-gray-300">Tài khoản</span>
      <button onclick="openLoginModal()" class="text-xs bg-indigo-600 hover:bg-indigo-500 px-2 py-1 rounded text-white">+ Đăng nhập</button>
    </div>
    <div id="accountList" class="overflow-y-auto p-2 space-y-1 flex-1 min-h-0">
      <p class="text-xs text-gray-500 p-2">Chưa có tài khoản nào.</p>
    </div>

    <!-- Proxy section -->
    <div class="border-t border-gray-800 shrink-0">
      <button onclick="toggleProxyPanel()"
        class="w-full px-4 py-2.5 flex items-center justify-between text-sm text-gray-400 hover:text-white hover:bg-gray-800">
        <span class="font-semibold text-gray-300">🌐 Proxy</span>
        <span id="proxyToggleIcon" class="text-gray-500 text-xs">▲</span>
      </button>
      <div id="proxyPanel" class="px-3 pb-3 space-y-2">
        <div id="proxyList" class="space-y-1 max-h-40 overflow-y-auto">
          <p class="text-xs text-gray-500 py-1">Chưa có proxy.</p>
        </div>
        <!-- Add proxy form -->
        <div class="space-y-1.5 pt-1 border-t border-gray-800">
          <input id="proxyId" type="text" placeholder="ID (vd: proxy1)"
            class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500" />
          <input id="proxyUrl" type="text" placeholder="http://user:pass@host:port"
            class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500 mono" />
          <input id="proxyLabel" type="text" placeholder="Tên hiển thị (tùy chọn)"
            class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500" />
          <p id="proxyAddError" class="text-xs text-red-400 hidden"></p>
          <button onclick="addProxyItem()"
            class="w-full bg-gray-700 hover:bg-gray-600 text-white text-xs rounded py-1.5">+ Thêm proxy</button>
        </div>
      </div>
    </div>

    <div class="p-3 border-t border-gray-800 shrink-0">
      <button onclick="refreshAccounts()" class="w-full text-xs text-gray-400 hover:text-white py-1">↻ Làm mới tài khoản</button>
    </div>
  </aside>

  <!-- Main -->
  <main class="flex-1 flex flex-col overflow-hidden min-w-0">

    <!-- Tabs -->
    <div class="flex border-b border-gray-800 bg-gray-900 px-4 shrink-0">
      <button onclick="switchTab('api')"      id="tab-api"      class="tab-active px-4 py-3 text-sm">🛠️ API</button>
      <button onclick="switchTab('listener')" id="tab-listener" class="px-4 py-3 text-sm text-gray-400 hover:text-white">📡 Listener</button>
      <button onclick="switchTab('history')"  id="tab-history"  class="px-4 py-3 text-sm text-gray-400 hover:text-white">🕓 Lịch sử</button>
    </div>

    <!-- ── API TAB ── -->
    <div id="panel-api" class="flex flex-1 overflow-hidden">

      <!-- Request -->
      <div class="w-[380px] shrink-0 flex flex-col border-r border-gray-800 overflow-hidden">
        <div class="p-4 space-y-3 overflow-y-auto flex-1">

          <div>
            <label class="text-xs text-gray-400 block mb-1">Tài khoản</label>
            <select id="selectedAccount" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              <option value="">-- Chọn tài khoản --</option>
            </select>
          </div>

          <div>
            <label class="text-xs text-gray-400 block mb-1">Method</label>
            <input id="methodSearch" type="text" placeholder="Tìm method..." oninput="filterMethods()"
              class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm mb-1 focus:outline-none focus:border-indigo-500" />
            <select id="selectedMethod" size="10" onchange="onMethodSelect()"
              class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-indigo-500 mono">
              ${methodOptgroups}
            </select>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-xs text-gray-400">Args <span class="text-gray-600">(JSON array)</span></label>
              <button onclick="clearArgs()" class="text-xs text-gray-500 hover:text-white">Xóa</button>
            </div>
            <textarea id="argsInput" rows="7" placeholder="[]"
              class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500 text-green-300 mono"></textarea>
            <p id="argsError" class="text-xs text-red-400 mt-1 hidden"></p>
          </div>

        </div>
        <div class="p-4 border-t border-gray-800">
          <button onclick="sendRequest()" id="sendBtn"
            class="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold flex items-center justify-center gap-2">
            <span id="sendBtnText">▶ Gửi</span>
          </button>
          <p class="text-center text-xs text-gray-600 mt-1">Ctrl+Enter</p>
        </div>
      </div>

      <!-- Response -->
      <div class="flex-1 flex flex-col overflow-hidden min-w-0">
        <div class="px-4 py-2 border-b border-gray-800 flex items-center justify-between bg-gray-900 shrink-0">
          <span class="text-xs text-gray-400">Response</span>
          <div class="flex items-center gap-3">
            <span id="responseStatus" class="text-xs hidden"></span>
            <span id="responseTime" class="text-xs text-gray-500"></span>
            <button onclick="copyResponse()" class="text-xs text-gray-500 hover:text-white">Sao chép</button>
          </div>
        </div>
        <pre id="responseOutput" class="flex-1 overflow-y-auto p-4 text-sm text-gray-300 bg-gray-950 leading-relaxed">// Kết quả sẽ hiển thị ở đây</pre>
      </div>
    </div>

    <!-- ── LISTENER TAB ── -->
    <div id="panel-listener" class="hidden flex-1 flex flex-col overflow-hidden">

      <!-- Toolbar -->
      <div class="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-3 flex items-center gap-3 flex-wrap">
        <select id="listenerAccount" class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">-- Chọn tài khoản --</option>
        </select>

        <div class="flex gap-1 flex-wrap">
          <span class="text-xs text-gray-500 self-center mr-1">Lọc:</span>
          ${["message","reaction","undo","typing","group_event","friend_event","seen_messages","delivered_messages"].map((e) =>
            `<label class="flex items-center gap-1 text-xs bg-gray-800 px-2 py-1 rounded cursor-pointer hover:bg-gray-700">
              <input type="checkbox" class="evt-filter" value="${e}" checked> ${e}
            </label>`
          ).join("")}
        </div>

        <div class="flex gap-2 ml-auto">
          <button onclick="clearEvents()" class="text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">Xóa log</button>
          <button onclick="toggleListener()" id="listenerBtn"
            class="text-sm px-4 py-1.5 rounded font-semibold bg-emerald-700 hover:bg-emerald-600 text-white">▶ Kết nối</button>
        </div>
      </div>

      <!-- Status bar -->
      <div id="listenerStatus" class="shrink-0 px-4 py-1.5 text-xs border-b border-gray-800 text-gray-500 bg-gray-950">
        Chưa kết nối.
      </div>

      <!-- Event log -->
      <div id="eventLog" class="flex-1 overflow-y-auto p-3 space-y-1.5 font-mono text-xs bg-gray-950">
        <p class="text-gray-600">// Events sẽ hiển thị ở đây khi kết nối...</p>
      </div>
    </div>

    <!-- ── HISTORY TAB ── -->
    <div id="panel-history" class="hidden flex-1 overflow-y-auto p-4">
      <div id="historyList" class="space-y-2">
        <p class="text-xs text-gray-500">Chưa có lịch sử.</p>
      </div>
    </div>

  </main>
</div>

<!-- Login Modal -->
<div id="loginModal" class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 hidden">
  <div class="bg-gray-900 border border-gray-700 rounded-xl w-[500px] max-h-[90vh] overflow-y-auto">
    <div class="flex items-center justify-between px-5 py-4 border-b border-gray-800">
      <span class="font-semibold">🔑 Đăng nhập</span>
      <button onclick="closeLoginModal()" class="text-gray-400 hover:text-white text-lg">✕</button>
    </div>

    <div class="flex border-b border-gray-800 px-4">
      <button onclick="switchLoginTab('cookie')" id="ltab-cookie" class="tab-active px-4 py-2 text-sm">Cookie</button>
      <button onclick="switchLoginTab('qr')"     id="ltab-qr"     class="px-4 py-2 text-sm text-gray-400 hover:text-white">QR Code</button>
    </div>

    <!-- Cookie login -->
    <div id="lpanel-cookie" class="p-5 space-y-3">
      <div>
        <label class="text-xs text-gray-400 block mb-1">Account ID <span class="text-gray-500">(vd: bot1)</span></label>
        <input id="li-accountId" type="text" placeholder="bot1"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
      </div>
      <div>
        <label class="text-xs text-gray-400 block mb-1">Dán toàn bộ credentials.json <span class="text-gray-500">(auto-fill)</span></label>
        <textarea id="li-credentialsJson" rows="4" placeholder='{"imei":"...","userAgent":"...","cookie":[...]}'
          oninput="autoFillCredentials()"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500 mono text-yellow-300"></textarea>
      </div>
      <details class="group">
        <summary class="text-xs text-gray-400 cursor-pointer hover:text-white list-none flex items-center gap-1">
          <span class="group-open:rotate-90 inline-block transition-transform">▶</span> Nhập thủ công
        </summary>
        <div class="mt-2 space-y-2">
          <input id="li-imei" type="text" placeholder="IMEI"
            class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          <input id="li-userAgent" type="text" placeholder="User Agent"
            class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          <textarea id="li-cookie" rows="5" placeholder='[{"name":"...","value":"...",...}]'
            class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500 mono text-green-300"></textarea>
        </div>
      </details>
      <div>
        <label class="text-xs text-gray-400 block mb-1">Proxy <span class="text-gray-500">(tùy chọn)</span></label>
        <select id="li-proxy"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">Không dùng proxy</option>
        </select>
      </div>
      <p id="loginError" class="text-xs text-red-400 hidden"></p>
      <button onclick="doLogin()" id="loginBtn"
        class="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold">Đăng nhập</button>
    </div>

    <!-- QR login -->
    <div id="lpanel-qr" class="hidden p-5 space-y-3">
      <div>
        <label class="text-xs text-gray-400 block mb-1">Account ID</label>
        <input id="li-qr-accountId" type="text" placeholder="bot1"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
      </div>
      <div>
        <label class="text-xs text-gray-400 block mb-1">Proxy <span class="text-gray-500">(tùy chọn)</span></label>
        <select id="li-qr-proxy"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">Không dùng proxy</option>
        </select>
      </div>
      <button onclick="startQRLogin()" id="qrBtn"
        class="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold">Lấy QR Code</button>
      <div id="qrContainer" class="hidden text-center space-y-2">
        <p id="qrStatus" class="text-xs text-gray-400"></p>
        <img id="qrImage" src="" alt="QR Code" class="mx-auto rounded border border-gray-700 max-w-52" />
      </div>
    </div>
  </div>
</div>

<script>
const API_CATEGORIES = ${JSON.stringify(API_CATEGORIES)};
const ALL_METHODS = API_CATEGORIES.flatMap(c => c.methods);
let history = [];
let listenerES = null;
let listenerConnected = false;

// ── Server status ──────────────────────────────────────────
async function checkStatus() {
  try {
    const r = await fetch('/');
    document.getElementById('serverStatus').innerHTML = r.ok
      ? '<span class="w-2 h-2 rounded-full bg-green-400 inline-block"></span> Online'
      : '<span class="w-2 h-2 rounded-full bg-red-400 inline-block"></span> Offline';
  } catch {
    document.getElementById('serverStatus').innerHTML =
      '<span class="w-2 h-2 rounded-full bg-red-400 inline-block"></span> Offline';
  }
}
checkStatus();
setInterval(checkStatus, 10000);

// ── Tabs ───────────────────────────────────────────────────
function switchTab(name) {
  ['api','listener','history'].forEach(t => {
    const panel = document.getElementById('panel-' + t);
    panel.classList.toggle('hidden', t !== name);
    if (t === 'api') panel.classList.toggle('flex', t === name);
    if (t === 'listener') panel.classList.toggle('flex', t === name);
    document.getElementById('tab-' + t).className = t === name
      ? 'tab-active px-4 py-3 text-sm'
      : 'px-4 py-3 text-sm text-gray-400 hover:text-white';
  });
}

// ── Accounts ───────────────────────────────────────────────
async function refreshAccounts() {
  const r = await fetch('/accounts');
  const d = await r.json();
  const list  = document.getElementById('accountList');
  const sels  = [document.getElementById('selectedAccount'),
                 document.getElementById('listenerAccount')];

  sels.forEach(sel => {
    const cur = sel.value;
    sel.innerHTML = '<option value="">-- Chọn tài khoản --</option>';
    if (d.data?.length) d.data.forEach(a => {
      sel.innerHTML += \`<option value="\${a.accountId}" \${a.accountId===cur?'selected':''}>\${a.accountId}\${a.ownId?' ('+a.ownId+')':''}</option>\`;
    });
  });

  if (!d.data?.length) {
    list.innerHTML = '<p class="text-xs text-gray-500 p-2">Chưa có tài khoản nào.</p>';
    return;
  }
  list.innerHTML = d.data.map(a => \`
    <div class="flex items-center justify-between p-2 rounded hover:bg-gray-800 cursor-pointer group"
         onclick="selectAccount('\${a.accountId}')">
      <div class="min-w-0">
        <p class="text-sm font-medium text-white truncate">\${a.accountId}</p>
        <p class="text-xs text-gray-500 truncate">\${a.ownId||''}</p>
        \${a.proxyUrl ? \`<p class="text-xs text-indigo-400 truncate mono">🌐 \${a.proxyUrl}</p>\` : ''}
      </div>
      <button onclick="event.stopPropagation();deleteAccount('\${a.accountId}')"
        class="text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 ml-1 shrink-0">Xóa</button>
    </div>
  \`).join('');
}

function selectAccount(id) {
  document.getElementById('selectedAccount').value = id;
}

async function deleteAccount(id) {
  if (!confirm('Xóa tài khoản ' + id + '?')) return;
  await fetch('/accounts/' + id, { method: 'DELETE' });
  refreshAccounts();
}

// ── Method filter ──────────────────────────────────────────
function filterMethods() {
  const q = document.getElementById('methodSearch').value.toLowerCase();
  const sel = document.getElementById('selectedMethod');
  if (!q) {
    sel.innerHTML = ${JSON.stringify(methodOptgroups)};
    return;
  }
  const matched = ALL_METHODS.filter(m => m.toLowerCase().includes(q));
  sel.innerHTML = matched.map(m => \`<option value="\${m}">\${m}</option>\`).join('');
}

const NO_ARG_METHODS = new Set([
  'fetchAccountInfo','getOwnId','getAllFriends','getAllGroups','keepAlive',
  'getAliasList','getAutoReplyList','getCatalogList','getQuickMessageList','getListReminder',
  'getPinConversations','getLabels','getMute','getCookie','getContext',
  'getCloseFriends','getFriendOnlines','getSettings','getAvatarList',
  'getSentFriendRequest','getFriendRecommendations','getArchivedChatList',
]);

function onMethodSelect() {
  const method = document.getElementById('selectedMethod').value;
  if (NO_ARG_METHODS.has(method)) document.getElementById('argsInput').value = '';
}

function clearArgs() { document.getElementById('argsInput').value = ''; }

// ── Send API request ───────────────────────────────────────
async function sendRequest() {
  const accountId = document.getElementById('selectedAccount').value;
  const method    = document.getElementById('selectedMethod').value;
  const argsRaw   = document.getElementById('argsInput').value.trim();
  const errEl     = document.getElementById('argsError');
  const output    = document.getElementById('responseOutput');
  const statusEl  = document.getElementById('responseStatus');
  const timeEl    = document.getElementById('responseTime');

  errEl.classList.add('hidden');
  if (!accountId) { showArgError('Chọn tài khoản trước.'); return; }
  if (!method)    { showArgError('Chọn method trước.'); return; }

  let body = {};
  if (argsRaw && argsRaw !== '[]') {
    try {
      const p = JSON.parse(argsRaw);
      body = { args: Array.isArray(p) ? p : [p] };
    } catch(e) {
      showArgError('JSON không hợp lệ: ' + e.message); return;
    }
  }

  const btn = document.getElementById('sendBtn');
  btn.disabled = true;
  document.getElementById('sendBtnText').textContent = '⏳ Đang gửi...';
  output.textContent = '// Đang gửi...';
  statusEl.className = 'text-xs hidden';
  timeEl.textContent = '';

  const t0 = Date.now();
  try {
    const r = await fetch(\`/api/\${accountId}/\${method}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const ms = Date.now() - t0;
    const data = await r.json();
    output.textContent = JSON.stringify(data, null, 2);
    output.className = 'flex-1 overflow-y-auto p-4 text-sm leading-relaxed ' + (data.ok ? 'text-green-300' : 'text-red-300');
    statusEl.textContent = r.status + ' ' + (data.ok ? 'OK' : 'Error');
    statusEl.className = 'text-xs ' + (data.ok ? 'text-green-400' : 'text-red-400');
    timeEl.textContent = ms + 'ms';
    addHistory({ accountId, method, body, response: data, status: r.status, ms });
  } catch(e) {
    output.textContent = 'Lỗi kết nối: ' + e.message;
    output.className = 'flex-1 overflow-y-auto p-4 text-sm text-red-400 leading-relaxed';
  } finally {
    btn.disabled = false;
    document.getElementById('sendBtnText').textContent = '▶ Gửi';
  }
}

function showArgError(msg) {
  const e = document.getElementById('argsError');
  e.textContent = msg; e.classList.remove('hidden');
}

function copyResponse() {
  navigator.clipboard.writeText(document.getElementById('responseOutput').textContent);
}

// ── History ────────────────────────────────────────────────
function addHistory(entry) {
  history.unshift(entry);
  if (history.length > 50) history.pop();
  renderHistory();
}

function renderHistory() {
  const el = document.getElementById('historyList');
  if (!history.length) { el.innerHTML = '<p class="text-xs text-gray-500">Chưa có lịch sử.</p>'; return; }
  el.innerHTML = history.map((h, i) => \`
    <div class="bg-gray-900 border border-gray-800 rounded p-3 cursor-pointer hover:border-gray-700"
         onclick="loadHistory(\${i})">
      <div class="flex items-center justify-between">
        <span class="text-sm mono \${h.response.ok?'text-green-400':'text-red-400'}">\${h.method}</span>
        <span class="text-xs text-gray-500">\${h.accountId} · \${h.ms}ms</span>
      </div>
      <p class="text-xs text-gray-500 mt-1 truncate">\${JSON.stringify(h.body).substring(0,80)}</p>
    </div>
  \`).join('');
}

function loadHistory(i) {
  const h = history[i];
  document.getElementById('selectedAccount').value = h.accountId;
  const sel = document.getElementById('selectedMethod');
  for (const opt of sel.options) { if (opt.value === h.method) { opt.selected = true; break; } }
  document.getElementById('argsInput').value = h.body.args ? JSON.stringify(h.body.args, null, 2) : '';
  switchTab('api');
}

// ── Listener ───────────────────────────────────────────────
const EVENT_COLORS = {
  message: 'text-blue-300', reaction: 'text-yellow-300', undo: 'text-red-300',
  typing: 'text-gray-400', group_event: 'text-purple-300', friend_event: 'text-green-300',
  seen_messages: 'text-gray-400', delivered_messages: 'text-gray-400',
  connected: 'text-emerald-400', disconnected: 'text-orange-400',
  error: 'text-red-400', ping: 'text-gray-700', ready: 'text-emerald-400',
};

function getActiveFilters() {
  return new Set([...document.querySelectorAll('.evt-filter:checked')].map(c => c.value));
}

function appendEvent(event, data) {
  const filters = getActiveFilters();
  if (!filters.has(event) && !['connected','disconnected','error','ready','ping'].includes(event)) return;
  if (event === 'ping') return;

  const log = document.getElementById('eventLog');
  const color = EVENT_COLORS[event] || 'text-gray-300';
  const time = new Date().toLocaleTimeString('vi-VN');
  const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);

  const div = document.createElement('div');
  div.className = 'bg-gray-900 rounded p-2 border border-gray-800';
  div.innerHTML = \`
    <div class="flex items-center gap-2 mb-1">
      <span class="text-xs font-bold \${color}">\${event}</span>
      <span class="text-xs text-gray-600">\${time}</span>
    </div>
    <pre class="text-xs \${color} overflow-x-auto">\${escHtml(text.substring(0, 2000))}\${text.length>2000?'\\n…':''}</pre>
  \`;
  log.prepend(div);

  // cap at 100 events
  while (log.children.length > 100) log.removeChild(log.lastChild);
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function clearEvents() {
  document.getElementById('eventLog').innerHTML = '<p class="text-gray-600">// Log đã xóa.</p>';
}

function updateListenerStatus(msg, cls = 'text-gray-400') {
  const el = document.getElementById('listenerStatus');
  el.textContent = msg;
  el.className = 'shrink-0 px-4 py-1.5 text-xs border-b border-gray-800 bg-gray-950 ' + cls;
}

function toggleListener() {
  if (listenerConnected) {
    disconnectListener();
  } else {
    connectListener();
  }
}

function connectListener() {
  const accountId = document.getElementById('listenerAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }

  if (listenerES) listenerES.close();
  listenerES = new EventSource(\`/api/\${accountId}/listen\`);

  const btn = document.getElementById('listenerBtn');

  listenerES.addEventListener('ready', e => {
    listenerConnected = true;
    btn.textContent = '■ Ngắt kết nối';
    btn.className = 'text-sm px-4 py-1.5 rounded font-semibold bg-red-700 hover:bg-red-600 text-white';
    updateListenerStatus('● Đang lắng nghe: ' + accountId, 'text-emerald-400');
    appendEvent('ready', JSON.parse(e.data).message);
  });

  listenerES.addEventListener('connected', e => appendEvent('connected', JSON.parse(e.data)));
  listenerES.addEventListener('disconnected', e => {
    appendEvent('disconnected', JSON.parse(e.data));
    updateListenerStatus('⚠ Zalo WS ngắt kết nối', 'text-orange-400');
  });

  const allEvts = ['message','reaction','undo','typing','group_event','friend_event',
                   'seen_messages','delivered_messages','upload_attachment','old_messages',
                   'old_reactions','error','ping'];
  allEvts.forEach(evt => {
    listenerES.addEventListener(evt, e => {
      try { appendEvent(evt, JSON.parse(e.data)); } catch { appendEvent(evt, e.data); }
    });
  });

  listenerES.onerror = () => {
    if (listenerES.readyState === EventSource.CLOSED) {
      disconnectListener(false);
      updateListenerStatus('✕ Mất kết nối SSE', 'text-red-400');
    }
  };

  updateListenerStatus('⏳ Đang kết nối...', 'text-yellow-400');
}

function disconnectListener(manual = true) {
  if (listenerES) { listenerES.close(); listenerES = null; }
  listenerConnected = false;
  const btn = document.getElementById('listenerBtn');
  btn.textContent = '▶ Kết nối';
  btn.className = 'text-sm px-4 py-1.5 rounded font-semibold bg-emerald-700 hover:bg-emerald-600 text-white';
  if (manual) updateListenerStatus('Đã ngắt kết nối.', 'text-gray-500');
}

// ── Login modal ────────────────────────────────────────────
function openLoginModal()  { document.getElementById('loginModal').classList.remove('hidden'); refreshProxies(); }
function closeLoginModal() { document.getElementById('loginModal').classList.add('hidden'); }

document.getElementById('loginModal').addEventListener('click', e => {
  if (e.target === document.getElementById('loginModal')) closeLoginModal();
});

function switchLoginTab(name) {
  ['cookie','qr'].forEach(t => {
    document.getElementById('lpanel-' + t).classList.toggle('hidden', t !== name);
    document.getElementById('ltab-' + t).className = t === name
      ? 'tab-active px-4 py-2 text-sm'
      : 'px-4 py-2 text-sm text-gray-400 hover:text-white';
  });
}

function autoFillCredentials() {
  const raw = document.getElementById('li-credentialsJson').value.trim();
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    if (d.imei) document.getElementById('li-imei').value = d.imei;
    if (d.userAgent) document.getElementById('li-userAgent').value = d.userAgent;
    if (d.cookie) document.getElementById('li-cookie').value = JSON.stringify(d.cookie, null, 2);
  } catch {}
}

async function doLogin() {
  const accountId = document.getElementById('li-accountId').value.trim();
  const imei      = document.getElementById('li-imei').value.trim();
  const userAgent = document.getElementById('li-userAgent').value.trim();
  const cookieRaw = document.getElementById('li-cookie').value.trim();
  const errEl     = document.getElementById('loginError');
  errEl.classList.add('hidden');

  if (!accountId || !imei || !userAgent || !cookieRaw) {
    errEl.textContent = 'Vui lòng điền đầy đủ thông tin.';
    errEl.classList.remove('hidden'); return;
  }
  let cookie;
  try { cookie = JSON.parse(cookieRaw); } catch {
    errEl.textContent = 'Cookie JSON không hợp lệ.';
    errEl.classList.remove('hidden'); return;
  }

  const btn = document.getElementById('loginBtn');
  btn.disabled = true; btn.textContent = 'Đang đăng nhập...';

  try {
    const proxyUrl = document.getElementById('li-proxy').value || undefined;
    const r = await fetch('/accounts/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId, imei, userAgent, cookie, proxyUrl }),
    });
    const d = await r.json();
    if (d.ok) {
      closeLoginModal();
      await refreshAccounts();
      document.getElementById('selectedAccount').value = accountId;
    } else {
      errEl.textContent = typeof d.error === 'string' ? d.error : JSON.stringify(d.error);
      errEl.classList.remove('hidden');
    }
  } catch(e) {
    errEl.textContent = 'Lỗi kết nối: ' + e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false; btn.textContent = 'Đăng nhập';
  }
}

// ── QR Login ───────────────────────────────────────────────
let qrES = null;

async function startQRLogin() {
  const accountId = document.getElementById('li-qr-accountId').value.trim();
  if (!accountId) { alert('Nhập Account ID trước.'); return; }

  document.getElementById('qrContainer').classList.remove('hidden');
  document.getElementById('qrStatus').textContent = '⏳ Đang lấy QR code...';
  document.getElementById('qrImage').src = '';
  document.getElementById('qrBtn').disabled = true;

  const qrProxyUrl = document.getElementById('li-qr-proxy').value;
  const qrUrl = '/accounts/login/qr?accountId=' + encodeURIComponent(accountId) +
    (qrProxyUrl ? '&proxyUrl=' + encodeURIComponent(qrProxyUrl) : '');

  if (qrES) qrES.close();
  qrES = new EventSource(qrUrl);

  qrES.addEventListener('qr', e => {
    const d = JSON.parse(e.data);
    document.getElementById('qrImage').src = 'data:image/png;base64,' + d.image;
    document.getElementById('qrStatus').textContent = '📱 Mở Zalo và quét QR này';
  });
  qrES.addEventListener('expired',  () => { document.getElementById('qrStatus').textContent = '⚠️ QR hết hạn, đang lấy mới...'; });
  qrES.addEventListener('scanned',  e => {
    const d = JSON.parse(e.data);
    document.getElementById('qrStatus').textContent = '✅ Đã quét! Xin chào ' + (d.displayName||'');
  });
  qrES.addEventListener('declined', () => {
    document.getElementById('qrStatus').textContent = '❌ Bị từ chối.';
    qrES.close(); document.getElementById('qrBtn').disabled = false;
  });
  qrES.addEventListener('done', async e => {
    const d = JSON.parse(e.data);
    document.getElementById('qrStatus').textContent = '🎉 Thành công! ownId: ' + d.ownId;
    qrES.close();
    document.getElementById('qrBtn').disabled = false;
    await refreshAccounts();
    document.getElementById('selectedAccount').value = d.accountId;
    setTimeout(closeLoginModal, 1500);
  });
  qrES.addEventListener('error', e => {
    try { document.getElementById('qrStatus').textContent = '❌ Lỗi: ' + JSON.parse(e.data).error; }
    catch { document.getElementById('qrStatus').textContent = '❌ Lỗi không xác định.'; }
    qrES.close(); document.getElementById('qrBtn').disabled = false;
  });
}

// ── Keyboard shortcut ──────────────────────────────────────
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') sendRequest();
});

// ── Proxy management ──────────────────────────────────────
let proxyPanelOpen = true;

function toggleProxyPanel() {
  proxyPanelOpen = !proxyPanelOpen;
  document.getElementById('proxyPanel').classList.toggle('hidden', !proxyPanelOpen);
  document.getElementById('proxyToggleIcon').textContent = proxyPanelOpen ? '▲' : '▼';
}

async function refreshProxies() {
  const r = await fetch('/proxies');
  const d = await r.json();
  const items = d.data || [];

  const listEl = document.getElementById('proxyList');
  listEl.innerHTML = items.length
    ? items.map(p => \`
        <div class="flex items-center justify-between py-1 group">
          <div class="min-w-0">
            <p class="text-xs text-white truncate">\${p.label}</p>
            <p class="text-xs text-gray-500 truncate mono">\${p.url}</p>
          </div>
          <button onclick="deleteProxy('\${p.id}')"
            class="text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 ml-2 shrink-0">✕</button>
        </div>
      \`).join('')
    : '<p class="text-xs text-gray-500 py-1">Chưa có proxy.</p>';

  // Update all proxy selectors in the login modal
  const proxyOptions = '<option value="">Không dùng proxy</option>' +
    items.map(p => \`<option value="\${p.url}">\${p.label} (\${p.url})</option>\`).join('');
  ['li-proxy', 'li-qr-proxy'].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) { const cur = sel.value; sel.innerHTML = proxyOptions; sel.value = cur; }
  });
}

async function addProxyItem() {
  const id    = document.getElementById('proxyId').value.trim();
  const url   = document.getElementById('proxyUrl').value.trim();
  const label = document.getElementById('proxyLabel').value.trim();
  const errEl = document.getElementById('proxyAddError');
  errEl.classList.add('hidden');

  if (!id || !url) { errEl.textContent = 'ID và URL là bắt buộc.'; errEl.classList.remove('hidden'); return; }

  const r = await fetch('/proxies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, url, label: label || id }),
  });
  const d = await r.json();
  if (!d.ok) {
    errEl.textContent = typeof d.error === 'string' ? d.error : JSON.stringify(d.error);
    errEl.classList.remove('hidden');
    return;
  }
  document.getElementById('proxyId').value = '';
  document.getElementById('proxyUrl').value = '';
  document.getElementById('proxyLabel').value = '';
  await refreshProxies();
}

async function deleteProxy(id) {
  await fetch('/proxies/' + id, { method: 'DELETE' });
  await refreshProxies();
}

// ── Init ───────────────────────────────────────────────────
refreshAccounts();
refreshProxies();
</script>
</body>
</html>`;
