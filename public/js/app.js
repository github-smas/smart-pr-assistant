// ============================================================
// app.js — Main Application Orchestrator
// ============================================================
import MasterData from './data.js';
import { ValidationEngine, formatCurrency } from './validation.js';
import { AutoFillEngine } from './autofill.js';
import { Chatbot } from './chatbot.js';
import { initDashboard } from './dashboard.js';

// ── State ──────────────────────────────────────────────────
const State = {
  currentTab: 'dashboard',
  currentStep: 1,
  totalSteps: 4,
  form: {
    requesterName: '', requesterEmail: '', department: '',
    itemId: '', vendorId: '', quantity: '', unitPrice: 0,
    totalAmount: 0, urgency: 'normal', justification: '',
    notes: '', attachments: []
  },
  chatbot: new Chatbot(),
  submittedReqs: [],
  prefillPending: null
};

// ── DOM Shortcuts ──────────────────────────────────────────
const $ = id => document.getElementById(id);

// ── Navigation ─────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelector(`[data-tab="${tab}"]`)?.classList.add('active');
  document.getElementById(`tab-${tab}`)?.classList.add('active');
  State.currentTab = tab;
  if (tab === 'dashboard') initDashboard();
  if (tab === 'form' && State.prefillPending) {
    applyPrefill(State.prefillPending);
    State.prefillPending = null;
  }
}

// ── Form Step Navigation ───────────────────────────────────
function goToStep(step) {
  document.querySelectorAll('.form-step').forEach((el, i) => {
    el.classList.toggle('active', i + 1 === step);
  });
  document.querySelectorAll('.step-indicator').forEach((el, i) => {
    el.classList.toggle('active', i + 1 === step);
    el.classList.toggle('done', i + 1 < step);
  });
  State.currentStep = step;
  updateStepButtons();
}

function updateStepButtons() {
  $('btn-prev').style.display  = State.currentStep > 1 ? 'flex' : 'none';
  $('btn-next').textContent    = State.currentStep === State.totalSteps ? 'Submit' : 'Next →';
  $('btn-next').style.display  = 'flex';
}

// ── Populate Select Options ────────────────────────────────
function populateSelects() {
  // Departments
  const deptSel = $('dept-select');
  MasterData.departments.forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id; opt.textContent = d.name;
    deptSel.appendChild(opt);
  });

  // Items
  const itemSel = $('item-select');
  const cats = [...new Set(MasterData.items.map(i => i.category))];
  cats.forEach(cat => {
    const grp = document.createElement('optgroup');
    grp.label = cat;
    MasterData.items.filter(i => i.category === cat).forEach(i => {
      const opt = document.createElement('option');
      opt.value = i.id;
      opt.textContent = `${i.name} — ${formatCurrency(i.unitPrice)}/${i.unit}`;
      if (i.restricted) opt.textContent += ' 🔒';
      grp.appendChild(opt);
    });
    itemSel.appendChild(grp);
  });

  // Vendors
  const vendorSel = $('vendor-select');
  MasterData.vendors.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = `${v.name} (${v.category}) ${v.status === 'restricted' ? '🚫' : '✓'}`;
    vendorSel.appendChild(opt);
  });
}

// ── Live Validation & Auto-fill ────────────────────────────
function handleDeptChange(e) {
  State.form.department = e.target.value;
  if (!State.form.department) return;
  showAutoFillSuggestions(State.form.department);
  const dept = MasterData.getDeptById(State.form.department);
  if (dept) {
    const remaining = MasterData.getRemainingBudget(State.form.department);
    $('budget-indicator').innerHTML =
      `<span class="budget-label">Budget Remaining:</span>
       <span class="budget-value ${remaining < 10000 ? 'warn' : ''}">${formatCurrency(remaining)}</span>`;
    $('budget-indicator').style.display = 'flex';
  }
  runValidation();
}

function handleItemChange(e) {
  State.form.itemId = e.target.value;
  const item = MasterData.getItemById(State.form.itemId);
  if (item) {
    State.form.unitPrice = item.unitPrice;
    $('unit-price-display').textContent = formatCurrency(item.unitPrice) + ' / ' + item.unit;
    // Suggest vendor
    const suggestedVendor = AutoFillEngine.suggestVendorForItem(State.form.itemId);
    if (suggestedVendor && !State.form.vendorId) {
      $('vendor-select').value = suggestedVendor.id;
      State.form.vendorId = suggestedVendor.id;
      showToast(`💡 Vendor auto-filled: ${suggestedVendor.name}`, 'info');
    }
    // Suggest quantity
    const suggestedQty = AutoFillEngine.suggestQuantity(State.form.department, State.form.itemId);
    if (suggestedQty && !State.form.quantity) {
      $('qty-input').value = suggestedQty;
      State.form.quantity = suggestedQty;
    }
    // Cost-saving alternatives
    const alts = AutoFillEngine.getCostSavingAlternatives(State.form.itemId);
    renderCostSavingAlts(alts);
  }
  updateTotal();
  runValidation();
}

function handleVendorChange(e) {
  State.form.vendorId = e.target.value;
  const vendor = MasterData.getVendorById(State.form.vendorId);
  if (vendor && vendor.status === 'restricted') {
    const alts = AutoFillEngine.getAlternativeVendors(State.form.vendorId);
    renderVendorAlternatives(alts, vendor);
  } else {
    $('vendor-alts').innerHTML = '';
  }
  runValidation();
}

function handleQtyChange(e) {
  State.form.quantity = e.target.value;
  updateTotal();
  runValidation();
}

function updateTotal() {
  const total = (State.form.unitPrice || 0) * (parseFloat(State.form.quantity) || 0);
  State.form.totalAmount = total;
  $('total-display').textContent = formatCurrency(total);
  $('total-display').className = 'total-value' + (total > 10000 ? ' highlight' : '');
  const level = MasterData.getApprovalLevel(total);
  if (level && total > 0) {
    $('approval-level').textContent = `Requires: ${level.approver} (SLA: ${level.sla})`;
    $('approval-level').style.display = 'block';
  }
}

// ── Validation Display ─────────────────────────────────────
function runValidation() {
  Object.assign(State.form, {
    requesterName:  $('req-name')?.value   || State.form.requesterName,
    requesterEmail: $('req-email')?.value  || State.form.requesterEmail,
    department:     $('dept-select')?.value|| State.form.department,
    itemId:         $('item-select')?.value|| State.form.itemId,
    vendorId:       $('vendor-select')?.value || State.form.vendorId,
    quantity:       $('qty-input')?.value  || State.form.quantity,
    justification:  $('justification')?.value || State.form.justification,
  });

  const results = ValidationEngine.validate(State.form);
  renderValidationResults(results);
  updateComplianceScore(results);
}

function renderValidationResults(results) {
  const container = $('validation-panel');
  if (!container) return;
  if (results.length === 0) {
    container.innerHTML = '<p class="no-issues">✅ No issues detected.</p>';
    return;
  }
  container.innerHTML = results.map(r => `
    <div class="val-item val-${r.type}">
      <div class="val-msg">${r.message}</div>
      ${r.suggestion ? `<div class="val-suggestion">💡 ${r.suggestion}</div>` : ''}
    </div>
  `).join('');
}

function updateComplianceScore(results) {
  const errors   = results.filter(r => r.type === 'error').length;
  const warnings = results.filter(r => r.type === 'warning').length;
  let score = 100 - (errors * 20) - (warnings * 5);
  score = Math.max(0, Math.min(100, score));
  const el = $('compliance-score');
  if (!el) return;
  el.textContent = score + '%';
  el.className = 'compliance-score ' + (score >= 80 ? 'good' : score >= 50 ? 'warn' : 'bad');
  const bar = $('compliance-bar');
  if (bar) {
    bar.style.width = score + '%';
    bar.className = 'compliance-bar-fill ' + (score >= 80 ? 'good' : score >= 50 ? 'warn' : 'bad');
  }
}

// ── Auto-fill Suggestions Panel ────────────────────────────
function showAutoFillSuggestions(deptId) {
  const suggestions = AutoFillEngine.suggestItemsForDept(deptId);
  const container = $('autofill-suggestions');
  if (!container || suggestions.length === 0) return;

  container.innerHTML = `
    <h4>💡 Frequently Ordered by Your Department</h4>
    <div class="suggestion-grid">
      ${suggestions.map(s => `
        <div class="suggestion-card" data-item="${s.item.id}" data-vendor="${s.vendor.id}" data-qty="${s.suggestedQty}">
          <div class="sug-name">${s.item.name}</div>
          <div class="sug-meta">${s.vendor.name} · Qty: ${s.suggestedQty} · ${formatCurrency(s.item.unitPrice)}</div>
          <div class="sug-confidence">
            <div class="conf-bar" style="width:${s.confidence}%"></div>
            <span>${s.confidence}% match</span>
          </div>
          <button class="btn-apply-sug">Apply</button>
        </div>
      `).join('')}
    </div>
  `;
  container.style.display = 'block';
  container.querySelectorAll('.btn-apply-sug').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.suggestion-card');
      $('item-select').value   = card.dataset.item;
      $('vendor-select').value = card.dataset.vendor;
      $('qty-input').value     = card.dataset.qty;
      State.form.itemId   = card.dataset.item;
      State.form.vendorId = card.dataset.vendor;
      State.form.quantity = card.dataset.qty;
      handleItemChange({ target: { value: card.dataset.item } });
      showToast('✅ Suggestion applied!', 'success');
    });
  });
}

function renderCostSavingAlts(alts) {
  const container = $('cost-saving-alts');
  if (!container) return;
  if (alts.length === 0) { container.innerHTML = ''; return; }
  container.innerHTML = `
    <div class="alts-label">💰 Cost-saving alternatives:</div>
    ${alts.map(a => `
      <div class="alt-item" data-item="${a.item.id}">
        <span>${a.item.name}</span>
        <span class="savings-badge">Save ${a.savings}%</span>
      </div>
    `).join('')}
  `;
  container.querySelectorAll('.alt-item').forEach(el => {
    el.addEventListener('click', () => {
      $('item-select').value = el.dataset.item;
      handleItemChange({ target: { value: el.dataset.item } });
    });
  });
}

function renderVendorAlternatives(alts, restricted) {
  const container = $('vendor-alts');
  if (!container) return;
  container.innerHTML = `
    <div class="alts-warn">🚫 ${restricted.name} is restricted. Alternatives:</div>
    ${alts.map(v => `
      <div class="alt-item" data-vendor="${v.id}">
        <span>${v.name}</span><span class="rating-badge">⭐ ${v.rating}</span>
      </div>
    `).join('')}
  `;
  container.querySelectorAll('.alt-item').forEach(el => {
    el.addEventListener('click', () => {
      $('vendor-select').value = el.dataset.vendor;
      State.form.vendorId = el.dataset.vendor;
      $('vendor-alts').innerHTML = '';
      runValidation();
    });
  });
}

// ── Review Summary ─────────────────────────────────────────
function renderReviewSummary() {
  const item   = MasterData.getItemById(State.form.itemId);
  const vendor = MasterData.getVendorById(State.form.vendorId);
  const dept   = MasterData.getDeptById(State.form.department);
  const level  = MasterData.getApprovalLevel(State.form.totalAmount);
  const results = ValidationEngine.validate(State.form);
  const summary = ValidationEngine.summary();

  $('review-body').innerHTML = `
    <div class="review-grid">
      <div class="review-section">
        <h4>👤 Requester</h4>
        <p><b>Name:</b> ${State.form.requesterName || '—'}</p>
        <p><b>Email:</b> ${State.form.requesterEmail || '—'}</p>
        <p><b>Department:</b> ${dept?.name || '—'} (${dept?.costCenter || '—'})</p>
        <p><b>Urgency:</b> ${State.form.urgency}</p>
      </div>
      <div class="review-section">
        <h4>📦 Item Details</h4>
        <p><b>Item:</b> ${item?.name || '—'}</p>
        <p><b>Code:</b> ${item?.code || '—'}</p>
        <p><b>Quantity:</b> ${State.form.quantity} ${item?.unit || ''}</p>
        <p><b>Unit Price:</b> ${formatCurrency(State.form.unitPrice)}</p>
      </div>
      <div class="review-section">
        <h4>🏢 Vendor & Cost</h4>
        <p><b>Vendor:</b> ${vendor?.name || '—'}</p>
        <p><b>Lead Time:</b> ${vendor?.leadDays || '—'} days</p>
        <p><b>Payment:</b> ${vendor?.paymentTerms || '—'}</p>
        <p><b>Total Cost:</b> <strong>${formatCurrency(State.form.totalAmount)}</strong></p>
      </div>
      <div class="review-section">
        <h4>✅ Approval & Compliance</h4>
        <p><b>Approver:</b> ${level?.approver || '—'}</p>
        <p><b>SLA:</b> ${level?.sla || '—'}</p>
        <p><b>Compliance Score:</b> ${100 - summary.errors * 20 - summary.warnings * 5}%</p>
        <p><b>Issues:</b> ${summary.errors} error(s), ${summary.warnings} warning(s)</p>
      </div>
    </div>
    ${State.form.justification ? `<div class="review-justification"><b>Justification:</b> ${State.form.justification}</div>` : ''}
    ${results.filter(r => r.type !== 'info').length > 0 ? `
      <div class="review-issues">
        <h4>⚠️ Outstanding Issues</h4>
        ${results.filter(r => r.type !== 'info').map(r =>
          `<div class="val-item val-${r.type}">${r.message}</div>`
        ).join('')}
      </div>` : '<div class="review-clear">✅ All checks passed. Ready to submit!</div>'}
  `;
}

// ── Form Submission ────────────────────────────────────────
function submitRequisition() {
  const results = ValidationEngine.validate(State.form);
  if (ValidationEngine.hasErrors()) {
    showToast('❌ Please fix all errors before submitting.', 'error'); return;
  }
  const item   = MasterData.getItemById(State.form.itemId);
  const vendor = MasterData.getVendorById(State.form.vendorId);
  const dept   = MasterData.getDeptById(State.form.department);
  const reqId  = 'REQ-' + new Date().getFullYear() + '-' + String(State.submittedReqs.length + 100).padStart(3, '0');
  const newReq = {
    id: reqId, requester: State.form.requesterName,
    dept: State.form.department, item: State.form.itemId,
    vendor: State.form.vendorId, qty: parseFloat(State.form.quantity),
    totalAmount: State.form.totalAmount, status: 'pending',
    date: new Date().toISOString().split('T')[0]
  };
  State.submittedReqs.push(newReq);
  MasterData.historicalRequisitions.push(newReq);
  showSuccessModal(reqId, State.form.totalAmount, MasterData.getApprovalLevel(State.form.totalAmount));
  resetForm();
}

function showSuccessModal(reqId, amount, level) {
  $('success-req-id').textContent    = reqId;
  $('success-amount').textContent    = formatCurrency(amount);
  $('success-approver').textContent  = level?.approver || 'Line Manager';
  $('success-sla').textContent       = level?.sla || '1 business day';
  $('success-modal').style.display   = 'flex';
}

function resetForm() {
  State.form = { requesterName:'', requesterEmail:'', department:'', itemId:'', vendorId:'', quantity:'', unitPrice:0, totalAmount:0, urgency:'normal', justification:'', notes:'', attachments:[] };
  ['req-name','req-email','dept-select','item-select','vendor-select','qty-input','justification'].forEach(id => { const el = $(id); if(el) el.value = ''; });
  ['budget-indicator','autofill-suggestions','vendor-alts','cost-saving-alts'].forEach(id => { const el = $(id); if(el) { el.innerHTML = ''; el.style.display = 'none'; } });
  $('total-display').textContent = '$0.00';
  $('unit-price-display').textContent = '—';
  $('validation-panel').innerHTML = '<p class="no-issues">✅ No issues detected.</p>';
  goToStep(1);
}

// ── Chatbot UI ─────────────────────────────────────────────
function appendChatMessage(role, text, quickReplies = []) {
  const chatBody = $('chat-body');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  // Convert markdown-like bold to HTML
  const htmlText = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  div.innerHTML = `<div class="bubble">${htmlText}</div>`;
  chatBody.appendChild(div);
  if (quickReplies && quickReplies.length > 0) {
    const qr = document.createElement('div');
    qr.className = 'quick-replies';
    quickReplies.forEach(reply => {
      const btn = document.createElement('button');
      btn.className = 'qr-btn';
      btn.textContent = reply;
      btn.addEventListener('click', () => sendChat(reply));
      qr.appendChild(btn);
    });
    chatBody.appendChild(qr);
  }
  chatBody.scrollTop = chatBody.scrollHeight;
}

function sendChat(text) {
  if (!text || !text.trim()) return;
  appendChatMessage('user', text);
  $('chat-input').value = '';
  // Typing indicator
  const typing = document.createElement('div');
  typing.className = 'chat-msg bot typing';
  typing.innerHTML = '<div class="bubble"><span class="dots"><span></span><span></span><span></span></span></div>';
  $('chat-body').appendChild(typing);
  $('chat-body').scrollTop = $('chat-body').scrollHeight;

  setTimeout(() => {
    typing.remove();
    const response = State.chatbot.process(text);
    appendChatMessage('bot', response.text, response.quick);
    if (response.action === 'switch_to_form') {
      State.prefillPending = response.prefill;
      setTimeout(() => switchTab('form'), 1000);
    }
  }, 800 + Math.random() * 600);
}

// ── Pre-fill form from chatbot ─────────────────────────────
function applyPrefill(prefill) {
  if (prefill.itemId) {
    $('item-select').value = prefill.itemId;
    State.form.itemId = prefill.itemId;
    handleItemChange({ target: { value: prefill.itemId } });
  }
  if (prefill.vendorId) {
    $('vendor-select').value = prefill.vendorId;
    State.form.vendorId = prefill.vendorId;
  }
  if (prefill.quantity) {
    $('qty-input').value = prefill.quantity;
    State.form.quantity = prefill.quantity;
    updateTotal();
  }
  goToStep(2);
  showToast('✅ Form pre-filled from chatbot suggestion!', 'success');
}

// ── Toast Notification ─────────────────────────────────────
function showToast(msg, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3500);
}

// ── Compliance Report Export ────────────────────────────────
function exportComplianceReport() {
  const reqs = MasterData.historicalRequisitions;
  const approved = reqs.filter(r => r.status === 'approved').length;
  const pending  = reqs.filter(r => r.status === 'pending').length;
  const rejected = reqs.filter(r => r.status === 'rejected').length;
  const totalSpend = reqs.filter(r => r.status === 'approved').reduce((s, r) => s + r.totalAmount, 0);

  let report = `SMART PURCHASE REQUISITION — COMPLIANCE REPORT\n`;
  report += `Generated: ${new Date().toLocaleString()}\n`;
  report += `${'='.repeat(60)}\n\n`;
  report += `SUMMARY\n-------\nTotal Requisitions: ${reqs.length}\nApproved: ${approved} | Pending: ${pending} | Rejected: ${rejected}\nTotal Approved Spend: ${formatCurrency(totalSpend)}\n\n`;
  report += `DEPARTMENT BUDGET STATUS\n------------------------\n`;
  MasterData.departments.forEach(d => {
    const rem = d.annualBudget - d.spent;
    const pct = Math.round((d.spent / d.annualBudget) * 100);
    report += `${d.name}: ${formatCurrency(d.spent)} spent / ${formatCurrency(d.annualBudget)} budget (${pct}% utilized) — Remaining: ${formatCurrency(rem)}\n`;
  });
  report += `\nPOLICY RULES\n------------\n`;
  MasterData.policyRules.forEach(p => { report += `[${p.id}] ${p.name}: ${p.rule}\n`; });
  report += `\nREQUISITION DETAILS\n-------------------\n`;
  reqs.forEach(r => {
    const item = MasterData.getItemById(r.item);
    report += `${r.id} | ${r.requester} | ${item?.name} | ${formatCurrency(r.totalAmount)} | ${r.status.toUpperCase()} | ${r.date}\n`;
  });

  const blob = new Blob([report], { type: 'text/plain' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `compliance-report-${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  showToast('📄 Compliance report downloaded!', 'success');
}

// ── Event Listeners ────────────────────────────────────────
function attachEvents() {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(el =>
    el.addEventListener('click', () => switchTab(el.dataset.tab))
  );
  // Form fields
  $('dept-select')?.addEventListener('change',  handleDeptChange);
  $('item-select')?.addEventListener('change',  handleItemChange);
  $('vendor-select')?.addEventListener('change', handleVendorChange);
  $('qty-input')?.addEventListener('input',     handleQtyChange);
  $('req-name')?.addEventListener('input',      runValidation);
  $('req-email')?.addEventListener('input',     runValidation);
  $('justification')?.addEventListener('input', runValidation);

  // Step navigation
  $('btn-next')?.addEventListener('click', () => {
    if (State.currentStep < State.totalSteps) {
      if (State.currentStep === State.totalSteps - 1) renderReviewSummary();
      goToStep(State.currentStep + 1);
    } else {
      submitRequisition();
    }
  });
  $('btn-prev')?.addEventListener('click', () => {
    if (State.currentStep > 1) goToStep(State.currentStep - 1);
  });

  // Chat
  $('chat-send')?.addEventListener('click', () => sendChat($('chat-input').value.trim()));
  $('chat-input')?.addEventListener('keydown', e => { if (e.key === 'Enter') sendChat($('chat-input').value.trim()); });

  // Success modal
  $('modal-close')?.addEventListener('click', () => { $('success-modal').style.display = 'none'; });
  $('modal-dashboard')?.addEventListener('click', () => { $('success-modal').style.display = 'none'; switchTab('dashboard'); });
  $('modal-new')?.addEventListener('click', () => { $('success-modal').style.display = 'none'; });

  // Export
  $('btn-export')?.addEventListener('click', exportComplianceReport);
}

// ── Init ───────────────────────────────────────────────────
function init() {
  populateSelects();
  attachEvents();
  goToStep(1);
  switchTab('dashboard');
  // Greet chatbot
  setTimeout(() => {
    appendChatMessage('bot',
      `👋 Hello! I'm **ProcureAI**, your Smart Purchase Requisition Assistant.\n\nHow can I help you today?`,
      ['Create a requisition', 'Check my budget', 'Find approved vendors', 'Explain policies']
    );
  }, 500);
}

document.addEventListener('DOMContentLoaded', init);
