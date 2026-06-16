// ===== State =====
let state = {
  params: [{ key: '', value: '' }],
  headers: [{ key: 'Content-Type', value: 'application/json' }],
  bodyType: 'json',
  authType: 'none',
  method: 'GET',
  url: '',
  history: [],
  environments: {
    default: []
  },
  currentEnv: 'default'
};

// ===== DOM Refs =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const methodSelect = $('#methodSelect');
const urlInput = $('#urlInput');
const btnSend = $('#btnSend');
const btnHistory = $('#btnHistory');
const btnSettings = $('#btnSettings');
const paramsEditor = $('#paramsEditor');
const headersEditor = $('#headersEditor');
const addParamBtn = $('#addParamRow');
const addHeaderBtn = $('#addHeaderRow');
const bodyEditor = $('#bodyEditor');
const bodyTypeSelect = $('#bodyType');
const authTypeSelect = $('#authType');
const authFields = $('#authFields');
const responsePanel = $('#responsePanel');
const responseStatus = $('#responseStatus');
const responseMeta = $('#responseMeta');
const responseBody = $('#responseBody');
const responseHeadersContent = $('#responseHeadersContent');
const copyBtn = $('#copyResponse');
const formatBtn = $('#formatResponse');
const historyPanel = $('#historyPanel');
const historyList = $('#historyList');
const clearHistoryBtn = $('#clearHistory');
const toast = $('#toast');
const envSelector = $('#envSelector');
const envEditor = $('#envEditor');
const addEnvBtn = $('#addEnvBtn');
const deleteEnvBtn = $('#deleteEnvBtn');
const addEnvRowBtn = $('#addEnvRow');
const btnImport = $('#btnImport');
const btnExport = $('#btnExport');

// ===== Init =====
async function init() {
  const storageResult = await chrome.storage.local.get(['reqLite_history', 'reqLite_environments', 'reqLite_currentEnv']);
  state.history = storageResult.reqLite_history || [];
  state.environments = storageResult.reqLite_environments || { default: [] };
  state.currentEnv = storageResult.reqLite_currentEnv || 'default';
  renderHistory();
  renderEnvSelector();
  renderEnvEditor();

  // Method color change
  methodSelect.addEventListener('change', () => {
    state.method = methodSelect.value;
    methodSelect.className = 'method-select ' + state.method.toLowerCase();
  });

  urlInput.addEventListener('input', () => {
    state.url = urlInput.value;
  });

  // Tab switching (main)
  $$('.tabs:not(.response-tabs) .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tabs:not(.response-tabs) .tab').forEach(t => t.classList.remove('active'));
      $$('.tab-content:not(.response-tabs + .tab-content)').forEach(tc => tc.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      const map = { params: 'tabParams', headers: 'tabHeaders', body: 'tabBody', auth: 'tabAuth', env: 'tabEnv' };
      document.getElementById(map[target]).classList.add('active');
    });
  });

  // Tab switching (response)
  $$('.response-tabs .tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.response-tabs .tab').forEach(t => t.classList.remove('active'));
      $$('.response-tabs + .tab-content').forEach(tc => tc.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab' + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1)).classList.add('active');
    });
  });

  // Add rows
  addParamBtn.addEventListener('click', () => addKvRow(paramsEditor));
  addHeaderBtn.addEventListener('click', () => addKvRow(headersEditor));

  // Body type change
  bodyTypeSelect.addEventListener('change', () => {
    state.bodyType = bodyTypeSelect.value;
  });

  // Auth type change
  authTypeSelect.addEventListener('change', () => {
    state.authType = authTypeSelect.value;
    renderAuthFields();
  });

  // Send
  btnSend.addEventListener('click', sendRequest);
  urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendRequest(); });

  // History
  btnHistory.addEventListener('click', () => {
    historyPanel.classList.toggle('open');
  });
  clearHistoryBtn.addEventListener('click', async () => {
    state.history = [];
    await chrome.storage.local.set({ reqLite_history: [] });
    renderHistory();
    showToast('历史已清空');
  });

  // Response actions
  copyBtn.addEventListener('click', () => {
    const text = responseBody.textContent;
    navigator.clipboard.writeText(text).then(() => showToast('已复制到剪贴板'));
  });
  formatBtn.addEventListener('click', () => {
    const text = responseBody.textContent;
    try {
      const parsed = JSON.parse(text);
      responseBody.textContent = JSON.stringify(parsed, null, 2);
      showToast('JSON 已格式化');
    } catch {
      try {
        const formatted = formatXml(text);
        responseBody.textContent = formatted;
        showToast('XML 已格式化');
      } catch {
        showToast('不是有效的 JSON 或 XML');
      }
    }
  });

  // Env actions
  addEnvRowBtn.addEventListener('click', () => addKvRow(envEditor));
  envSelector.addEventListener('change', () => {
    saveCurrentEnv();
    state.currentEnv = envSelector.value;
    renderEnvEditor();
  });
  addEnvBtn.addEventListener('click', () => {
    const envName = prompt('请输入环境名称：');
    if (envName && envName.trim()) {
      const name = envName.trim();
      if (!state.environments[name]) {
        state.environments[name] = [];
        state.currentEnv = name;
        saveEnvironments();
        renderEnvSelector();
        renderEnvEditor();
        showToast(`已创建环境: ${name}`);
      } else {
        showToast('环境已存在');
      }
    }
  });
  deleteEnvBtn.addEventListener('click', () => {
    if (state.currentEnv === 'default') {
      showToast('不能删除默认环境');
      return;
    }
    if (confirm(`确定删除环境 "${state.currentEnv}" 吗？`)) {
      delete state.environments[state.currentEnv];
      state.currentEnv = 'default';
      saveEnvironments();
      renderEnvSelector();
      renderEnvEditor();
      showToast('环境已删除');
    }
  });

  // Import/Export
  btnImport.addEventListener('click', importPostmanCollection);
  btnExport.addEventListener('click', exportAsCurl);
}

// ===== KV Row Management =====
function addKvRow(container, key = '', value = '') {
  const row = document.createElement('div');
  row.className = 'kv-row';
  row.innerHTML = `
    <input class="kv-key" placeholder="参数名" value="${escapeHtml(key)}" />
    <input class="kv-value" placeholder="值" value="${escapeHtml(value)}" />
    <button class="kv-remove" title="删除">✕</button>
  `;
  row.querySelector('.kv-remove').addEventListener('click', () => {
    row.remove();
  });
  container.appendChild(row);
}

function getKvRows(container) {
  const rows = [];
  container.querySelectorAll('.kv-row').forEach(row => {
    const key = row.querySelector('.kv-key').value.trim();
    const value = row.querySelector('.kv-value').value.trim();
    if (key) rows.push({ key, value });
  });
  return rows;
}

// ===== Auth Fields =====
function renderAuthFields() {
  const type = state.authType;
  authFields.innerHTML = '';
  if (type === 'none') return;

  if (type === 'bearer') {
    authFields.innerHTML = `<input type="text" id="authToken" class="auth-input" placeholder="输入 Token" />`;
  } else if (type === 'basic') {
    authFields.innerHTML = `
      <input type="text" id="authUsername" class="auth-input" placeholder="用户名" />
      <input type="password" id="authPassword" class="auth-input" placeholder="密码" />
    `;
  } else if (type === 'apikey') {
    authFields.innerHTML = `
      <input type="text" id="authKeyName" class="auth-input" placeholder="Header 名（如 X-API-Key）" value="X-API-Key" />
      <input type="text" id="authKeyValue" class="auth-input" placeholder="API Key 值" />
    `;
  }
}

// ===== Send Request =====
async function sendRequest() {
  const url = applyEnvVars(urlInput.value.trim());
  if (!url) {
    showToast('请输入 URL');
    return;
  }

  // Build headers
  const headers = {};
  getKvRows(headersEditor).forEach(h => { headers[h.key] = applyEnvVars(h.value); });

  // Add auth headers
  if (state.authType === 'bearer') {
    const token = document.getElementById('authToken')?.value;
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } else if (state.authType === 'basic') {
    const user = document.getElementById('authUsername')?.value || '';
    const pass = document.getElementById('authPassword')?.value || '';
    if (user || pass) headers['Authorization'] = 'Basic ' + btoa(`${user}:${pass}`);
  } else if (state.authType === 'apikey') {
    const keyName = document.getElementById('authKeyName')?.value || 'X-API-Key';
    const keyVal = document.getElementById('authKeyValue')?.value;
    if (keyVal) headers[keyName] = keyVal;
  }

  // Build params
  const params = getKvRows(paramsEditor);
  let finalUrl = url;
  if (params.length > 0) {
    const qs = params.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
    finalUrl += (url.includes('?') ? '&' : '?') + qs;
  }

  // Build body
  let body = null;
  const method = state.method;
  if (method !== 'GET' && method !== 'HEAD') {
    const bodyText = applyEnvVars(bodyEditor.value.trim());
    if (bodyText) {
      if (state.bodyType === 'json') {
        body = bodyText;
        if (!headers['Content-Type']) headers['Content-Type'] = 'application/json';
      } else if (state.bodyType === 'form-data') {
        const formData = new URLSearchParams();
        const lines = bodyText.split('\n');
        lines.forEach(line => {
          const eqIdx = line.indexOf('=');
          if (eqIdx > 0) {
            formData.append(line.substring(0, eqIdx), applyEnvVars(line.substring(eqIdx + 1)));
          }
        });
        body = formData.toString();
        if (!headers['Content-Type']) headers['Content-Type'] = 'application/x-www-form-urlencoded';
      } else {
        body = bodyText;
      }
    }
  }

  // Set loading state
  btnSend.disabled = true;
  btnSend.textContent = '发送中...';
  responseStatus.textContent = '请求中...';
  responseStatus.className = 'response-status loading';
  responseMeta.textContent = '';
  responseBody.textContent = '';

  const startTime = performance.now();

  try {
    const fetchOptions = {
      method,
      headers
    };
    if (body) fetchOptions.body = body;

    const res = await fetch(finalUrl, fetchOptions);
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    // Read response body
    const contentType = res.headers.get('content-type') || '';
    let resBody;
    if (contentType.includes('application/json')) {
      resBody = await res.text();
      try { resBody = JSON.stringify(JSON.parse(resBody), null, 2); } catch {}
    } else {
      resBody = await res.text();
    }

    // Update UI
    const statusText = `${res.status} ${res.statusText}`;
    responseStatus.textContent = statusText;
    responseStatus.className = 'response-status ' + (res.ok ? 'success' : 'error');
    responseMeta.textContent = `${duration}ms | ${resBody.length.toLocaleString()} bytes`;

    responseBody.textContent = resBody;

    // Response headers
    let headerText = '';
    res.headers.forEach((val, key) => {
      headerText += `${key}: ${val}\n`;
    });
    responseHeadersContent.textContent = headerText;

    // Save to history with full config
    let authData = null;
    if (state.authType === 'bearer') {
      authData = { token: document.getElementById('authToken')?.value || '' };
    } else if (state.authType === 'basic') {
      authData = { 
        username: document.getElementById('authUsername')?.value || '',
        password: document.getElementById('authPassword')?.value || ''
      };
    } else if (state.authType === 'apikey') {
      authData = {
        keyName: document.getElementById('authKeyName')?.value || 'X-API-Key',
        keyValue: document.getElementById('authKeyValue')?.value || ''
      };
    }

    saveHistory({
      method: state.method,
      url: finalUrl,
      status: res.status,
      duration,
      timestamp: Date.now(),
      params: getKvRows(paramsEditor),
      headers: getKvRows(headersEditor),
      body: bodyEditor.value.trim(),
      bodyType: state.bodyType,
      authType: state.authType,
      authData
    });

  } catch (err) {
    responseStatus.textContent = '请求失败';
    responseStatus.className = 'response-status error';
    responseMeta.textContent = '';
    responseBody.textContent = `错误: ${err.message}`;
    responseHeadersContent.textContent = '';
  } finally {
    btnSend.disabled = false;
    btnSend.textContent = '发送';
  }
}

// ===== History =====
async function saveHistory(entry) {
  state.history.unshift(entry);
  if (state.history.length > 100) state.history = state.history.slice(0, 100);
  await chrome.storage.local.set({ reqLite_history: state.history });
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  if (state.history.length === 0) {
    historyList.innerHTML = '<div style="color:var(--text-muted);padding:16px;text-align:center;font-size:12px;">暂无历史记录</div>';
    return;
  }
  state.history.forEach((entry) => {
    const item = document.createElement('div');
    item.className = 'history-item';
    const time = new Date(entry.timestamp);
    const timeStr = `${time.getHours().toString().padStart(2,'0')}:${time.getMinutes().toString().padStart(2,'0')}`;
    item.innerHTML = `
      <div>
        <span class="history-method" style="color:${methodColor(entry.method)}">${entry.method}</span>
        <span class="history-url">${escapeHtml(entry.url)}</span>
      </div>
      <div class="history-time">${timeStr} | ${entry.status} | ${entry.duration}ms</div>
    `;
    item.addEventListener('click', () => {
      restoreFromHistory(entry);
      historyPanel.classList.remove('open');
    });
    historyList.appendChild(item);
  });
}

function restoreFromHistory(entry) {
  const urlObj = new URL(entry.url);
  urlInput.value = urlObj.origin + urlObj.pathname;
  state.method = entry.method;
  methodSelect.value = entry.method;
  methodSelect.className = 'method-select ' + entry.method.toLowerCase();

  paramsEditor.innerHTML = '';
  const params = entry.params || [];
  if (params.length === 0) {
    urlObj.searchParams.forEach((value, key) => {
      addKvRow(paramsEditor, key, value);
    });
  } else {
    params.forEach(p => addKvRow(paramsEditor, p.key, p.value));
  }

  headersEditor.innerHTML = '';
  (entry.headers || []).forEach(h => addKvRow(headersEditor, h.key, h.value));

  if (entry.bodyType) {
    state.bodyType = entry.bodyType;
    bodyTypeSelect.value = entry.bodyType;
  }
  bodyEditor.value = entry.body || '';

  if (entry.authType) {
    state.authType = entry.authType;
    authTypeSelect.value = entry.authType;
    renderAuthFields();
    if (entry.authData) {
      if (entry.authType === 'bearer' && entry.authData.token) {
        const el = document.getElementById('authToken');
        if (el) el.value = entry.authData.token;
      } else if (entry.authType === 'basic') {
        const u = document.getElementById('authUsername');
        const p = document.getElementById('authPassword');
        if (u) u.value = entry.authData.username || '';
        if (p) p.value = entry.authData.password || '';
      } else if (entry.authType === 'apikey') {
        const kn = document.getElementById('authKeyName');
        const kv = document.getElementById('authKeyValue');
        if (kn) kn.value = entry.authData.keyName || 'X-API-Key';
        if (kv) kv.value = entry.authData.keyValue || '';
      }
    }
  }

  showToast('已恢复请求配置');
}

// ===== Helpers =====
function methodColor(method) {
  const colors = { GET: '#4ade80', POST: '#fbbf24', PUT: '#60a5fa', DELETE: '#f87171', PATCH: '#a78bfa' };
  return colors[method] || '#9a9bb4';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

let toastTimeout;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 2000);
}

// ===== Environment Variables =====
function renderEnvSelector() {
  envSelector.innerHTML = '';
  Object.keys(state.environments).forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    if (name === state.currentEnv) option.selected = true;
    envSelector.appendChild(option);
  });
}

function renderEnvEditor() {
  envEditor.innerHTML = '';
  const vars = state.environments[state.currentEnv] || [];
  if (vars.length === 0) {
    addKvRow(envEditor);
  } else {
    vars.forEach(v => addKvRow(envEditor, v.key, v.value));
  }
}

function saveCurrentEnv() {
  state.environments[state.currentEnv] = getKvRows(envEditor);
  saveEnvironments();
}

async function saveEnvironments() {
  await chrome.storage.local.set({
    reqLite_environments: state.environments,
    reqLite_currentEnv: state.currentEnv
  });
}

function applyEnvVars(text) {
  const vars = state.environments[state.currentEnv] || [];
  let result = text;
  vars.forEach(v => {
    const placeholder = `{{${v.key}}}`;
    result = result.split(placeholder).join(v.value);
  });
  return result;
}

// ===== XML Formatter =====
function formatXml(xml) {
  const reg = /(>)(<)(\/*)/g;
  let formatted = xml.replace(reg, '$1\r\n$2$3');
  let pad = 0;
  formatted = formatted.split('\r\n').map(line => {
    let indent = 0;
    if (line.match(/^<\/\w/)) {
      pad--;
    } else if (line.match(/^<\w[^>]*[^\/]>.*$/)) {
      indent = pad;
      pad++;
    } else {
      indent = pad;
    }
    return '  '.repeat(indent) + line;
  }).join('\r\n');
  return formatted;
}

// ===== Import/Export =====
function importPostmanCollection() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const collection = JSON.parse(text);
      const requests = parsePostmanCollection(collection);
      
      if (requests.length > 0) {
        requests.forEach(req => {
          state.history.unshift({
            method: req.method,
            url: req.url,
            status: 0,
            duration: 0,
            timestamp: Date.now(),
            params: req.params || [],
            headers: req.headers || [],
            body: req.body || '',
            bodyType: req.bodyType || 'json',
            authType: 'none',
            authData: null
          });
        });
        state.history = state.history.slice(0, 100);
        await chrome.storage.local.set({ reqLite_history: state.history });
        renderHistory();
        showToast(`已导入 ${requests.length} 个请求`);
      } else {
        showToast('未找到可导入的请求');
      }
    } catch (err) {
      showToast('导入失败：无效的 Postman Collection');
      console.error('Import error:', err);
    }
  };
  input.click();
}

function parsePostmanCollection(collection) {
  const requests = [];
  
  function traverse(items) {
    items.forEach(item => {
      if (item.request) {
        const req = item.request;
        const requestData = {
          method: req.method || 'GET',
          url: '',
          params: [],
          headers: [],
          body: '',
          bodyType: 'json'
        };

        if (typeof req.url === 'string') {
          requestData.url = req.url;
        } else if (req.url && req.url.raw) {
          requestData.url = req.url.raw;
        } else if (req.url && req.url.host && req.url.path) {
          const host = Array.isArray(req.url.host) ? req.url.host.join('.') : req.url.host;
          const path = Array.isArray(req.url.path) ? req.url.path.join('/') : req.url.path;
          requestData.url = `${req.url.protocol || 'https'}://${host}/${path}`;
        }

        if (req.url && req.url.query) {
          req.url.query.forEach(q => {
            if (q.key) {
              requestData.params.push({ key: q.key, value: q.value || '' });
            }
          });
        }

        if (req.headers) {
          req.headers.forEach(h => {
            if (h.key && h.value) {
              requestData.headers.push({ key: h.key, value: h.value });
            }
          });
        }

        if (req.body) {
          if (req.body.mode === 'raw') {
            requestData.body = req.body.raw || '';
            requestData.bodyType = 'json';
          } else if (req.body.mode === 'formdata') {
            requestData.body = (req.body.formdata || []).map(f => `${f.key}=${f.value}`).join('\n');
            requestData.bodyType = 'form-data';
          } else if (req.body.mode === 'urlencoded') {
            requestData.body = (req.body.urlencoded || []).map(f => `${f.key}=${f.value}`).join('\n');
            requestData.bodyType = 'x-www-form-urlencoded';
          }
        }

        requests.push(requestData);
      }

      if (item.items) {
        traverse(item.items);
      }
    });
  }

  if (collection.item) {
    traverse(collection.item);
  }

  return requests;
}

function exportAsCurl() {
  const url = urlInput.value.trim();
  if (!url) {
    showToast('请先输入 URL');
    return;
  }

  let curl = `curl -X ${state.method} "${url}"`;
  
  const headers = getKvRows(headersEditor);
  headers.forEach(h => {
    curl += ` -H "${h.key}: ${h.value}"`;
  });

  const params = getKvRows(paramsEditor);
  if (params.length > 0) {
    const qs = params.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&');
    const sep = url.includes('?') ? '&' : '?';
    curl = curl.replace(`"${url}"`, `"${url}${sep}${qs}"`);
  }

  if (state.method !== 'GET' && state.method !== 'HEAD') {
    const body = bodyEditor.value.trim();
    if (body) {
      curl += ` -d '${body.replace(/'/g, "'\\''")}'`;
    }
  }

  navigator.clipboard.writeText(curl).then(() => {
    showToast('cURL 已复制到剪贴板');
  });
}

// ===== Background service worker =====
// We'll use a simple background.js for now that just listens for installation

// ===== Start =====
document.addEventListener('DOMContentLoaded', () => {
  console.log('ReqLite popup loaded');
  init();
});
