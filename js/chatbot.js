// ============================================================
// chatbot.js — Conversational AI Interface (NLP-simulated)
// ============================================================
import MasterData from './data.js';
import { formatCurrency } from './validation.js';

// ── Intent patterns ──────────────────────────────────────
const intents = [
  { name: 'greeting',     patterns: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'start', 'help'] },
  { name: 'create_req',   patterns: ['create', 'raise', 'submit', 'new requisition', 'need', 'order', 'purchase', 'buy', 'request'] },
  { name: 'budget_check', patterns: ['budget', 'remaining', 'how much', 'balance', 'spend', 'fiscal'] },
  { name: 'vendor_query', patterns: ['vendor', 'supplier', 'who supply', 'who provide', 'approved vendor'] },
  { name: 'policy_query', patterns: ['policy', 'rule', 'guideline', 'complian', 'allowed', 'restrict', 'limit'] },
  { name: 'status_query', patterns: ['status', 'track', 'where is', 'pending', 'approved', 'rejected', 'my req'] },
  { name: 'item_query',   patterns: ['item', 'product', 'catalogue', 'catalog', 'what can i', 'available'] },
  { name: 'approve_flow', patterns: ['who approve', 'approval', 'approver', 'sign off', 'authorize'] },
  { name: 'help',         patterns: ['what can you', 'capabilities', 'feature', 'guide me', 'how do i', 'assist'] },
  { name: 'thanks',       patterns: ['thank', 'thanks', 'great', 'perfect', 'awesome', 'done'] },
];

// ── Extract quantity from text ────────────────────────────
function extractQty(text) {
  const m = text.match(/\b(\d+)\b/);
  return m ? parseInt(m[1]) : null;
}

// ── Find matching item from text ──────────────────────────
function extractItem(text) {
  const lower = text.toLowerCase();
  return MasterData.items.find(i =>
    lower.includes(i.name.toLowerCase().split(' ')[0]) ||
    lower.includes(i.code.toLowerCase())
  );
}

// ── Detect intent ─────────────────────────────────────────
function detectIntent(text) {
  const lower = text.toLowerCase();
  for (const intent of intents) {
    if (intent.patterns.some(p => lower.includes(p))) return intent.name;
  }
  return 'unknown';
}

// ── Response generators ───────────────────────────────────
const responses = {
  greeting(ctx) {
    return {
      text: `👋 Hello! I'm **ProcureAI**, your Smart Purchase Requisition Assistant.\n\nI can help you:\n- 🛒 Create a new purchase requisition\n- 📊 Check your department's budget\n- 🏢 Find approved vendors\n- 📋 Review policy & compliance rules\n- 🔍 Track requisition status\n\nWhat would you like to do today?`,
      quick: ['Create a requisition', 'Check my budget', 'Find approved vendors', 'Explain policies']
    };
  },

  create_req(ctx) {
    const item = extractItem(ctx.text);
    const qty  = extractQty(ctx.text);
    if (item && qty) {
      const vendor = MasterData.getVendorById(item.preferredVendor);
      const total  = item.unitPrice * qty;
      const level  = MasterData.getApprovalLevel(total);
      let msg = `✅ I've detected the following requisition details:\n\n`;
      msg += `📦 **Item:** ${item.name}\n`;
      msg += `🔢 **Quantity:** ${qty} ${item.unit}\n`;
      msg += `💰 **Unit Price:** ${formatCurrency(item.unitPrice)}\n`;
      msg += `💳 **Total:** ${formatCurrency(total)}\n`;
      msg += `🏢 **Suggested Vendor:** ${vendor ? vendor.name : 'TBD'}\n`;
      msg += `✅ **Approval Required:** ${level ? level.approver : 'Line Manager'}\n\n`;
      if (item.restricted) msg += `⚠️ **Warning:** This item is restricted — ${item.restrictionReason}\n\n`;
      msg += `Would you like me to pre-fill the form with these details?`;
      return {
        text: msg,
        quick: ['Yes, pre-fill the form', 'Show alternatives', 'Check budget first'],
        prefill: { itemId: item.id, quantity: qty, vendorId: item.preferredVendor }
      };
    } else if (item) {
      return {
        text: `🔎 I found **${item.name}** (${formatCurrency(item.unitPrice)}/${item.unit}).\n\nHow many units do you need?`,
        quick: ['1', '5', '10', '20']
      };
    } else {
      return {
        text: `📝 Let me help you create a requisition! To get started, please tell me:\n\n1. **What item** do you need?\n2. **Quantity** required\n3. **Which department** is this for?\n\nOr switch to the **Requisition Form** tab for guided step-by-step entry.`,
        quick: ['Laptop', 'Office Chair', 'Paper', 'Cloud Storage License']
      };
    }
  },

  budget_check(ctx) {
    const depts = MasterData.departments;
    let msg = `📊 **Current Budget Utilization:**\n\n`;
    depts.forEach(d => {
      const remaining = d.annualBudget - d.spent;
      const pct = Math.round((d.spent / d.annualBudget) * 100);
      const bar = '█'.repeat(Math.round(pct/10)) + '░'.repeat(10 - Math.round(pct/10));
      const warn = pct >= 90 ? ' 🔴' : pct >= 75 ? ' 🟡' : ' 🟢';
      msg += `**${d.name}:**${warn}\n${bar} ${pct}% used | Remaining: ${formatCurrency(remaining)}\n\n`;
    });
    return { text: msg, quick: ['Which dept has most budget?', 'IT budget details', 'Create requisition'] };
  },

  vendor_query(ctx) {
    const approved = MasterData.getApprovedVendors();
    const cats = [...new Set(approved.map(v => v.category))];
    let msg = `🏢 **Approved Vendors by Category:**\n\n`;
    cats.forEach(cat => {
      const vendors = approved.filter(v => v.category === cat);
      msg += `**${cat}:**\n`;
      vendors.forEach(v => {
        msg += `  • ${v.name} ⭐${v.rating} | Lead: ${v.leadDays} days\n`;
      });
      msg += '\n';
    });
    const restricted = MasterData.vendors.filter(v => v.status === 'restricted');
    if (restricted.length > 0) {
      msg += `🚫 **Restricted Vendors (${restricted.length}):** ${restricted.map(v => v.name).join(', ')}\n`;
    }
    return { text: msg, quick: ['IT Hardware vendors', 'Who has best rating?', 'Create requisition'] };
  },

  policy_query(ctx) {
    let msg = `📋 **Procurement Policy Summary:**\n\n`;
    MasterData.policyRules.forEach(p => {
      msg += `**${p.name}**\n${p.rule}\n\n`;
    });
    return { text: msg, quick: ['What needs CFO approval?', 'Three-quote rule', 'Create requisition'] };
  },

  status_query(ctx) {
    const recent = MasterData.historicalRequisitions.slice(-8).reverse();
    let msg = `🔍 **Recent Requisition Status:**\n\n`;
    recent.forEach(r => {
      const item   = MasterData.getItemById(r.item);
      const status = r.status === 'approved' ? '✅' : r.status === 'pending' ? '⏳' : '❌';
      msg += `${status} **${r.id}** — ${item?.name || 'Item'}\n`;
      msg += `   ${r.requester} | $${r.totalAmount.toLocaleString()} | ${r.date}\n`;
      if (r.rejectionReason) msg += `   ↳ Reason: ${r.rejectionReason}\n`;
      msg += '\n';
    });
    return { text: msg, quick: ['Create new requisition', 'Check budget', 'View dashboard'] };
  },

  item_query(ctx) {
    const cats = [...new Set(MasterData.items.map(i => i.category))];
    let msg = `📦 **Available Item Categories:**\n\n`;
    cats.forEach(cat => {
      const items = MasterData.getItemsByCategory(cat);
      msg += `**${cat}** (${items.length} items):\n`;
      items.slice(0, 3).forEach(i => {
        const flag = i.restricted ? ' 🔒' : '';
        msg += `  • ${i.name}${flag} — ${formatCurrency(i.unitPrice)}/${i.unit}\n`;
      });
      if (items.length > 3) msg += `  ...and ${items.length - 3} more\n`;
      msg += '\n';
    });
    return { text: msg, quick: ['IT Hardware items', 'Office supplies', 'Create requisition'] };
  },

  approve_flow(ctx) {
    let msg = `✅ **Approval Workflow by Amount:**\n\n`;
    MasterData.approvalLevels.forEach(l => {
      const min = l.range[0] === 0 ? '$0' : formatCurrency(l.range[0]);
      const max = l.range[1] === Infinity ? 'above' : formatCurrency(l.range[1]);
      msg += `💰 **${min} – ${max}**\n  → Approver: ${l.approver}\n  → SLA: ${l.sla}\n\n`;
    });
    return { text: msg, quick: ['Policy details', 'Check budget', 'Create requisition'] };
  },

  help(ctx) {
    return {
      text: `🤖 **ProcureAI Capabilities:**\n\n**Requisition Creation**\n• "I need 10 laptops for Q2"\n• "Create a requisition for office chairs"\n\n**Budget & Finance**\n• "What's my department's remaining budget?"\n• "Check IT department budget"\n\n**Vendor Information**\n• "Who are our approved IT vendors?"\n• "Find vendors for office supplies"\n\n**Policy & Compliance**\n• "What's the three-quote rule?"\n• "Who needs to approve a $20,000 purchase?"\n\n**Requisition Status**\n• "Show my recent requisitions"\n• "Any pending approvals?"\n\n**Tip:** Switch to the **Requisition Form** tab for guided step-by-step entry with real-time validation!`,
      quick: ['Create a requisition', 'Check budget', 'Vendor list', 'Policy overview']
    };
  },

  thanks(ctx) {
    return {
      text: `😊 You're welcome! Is there anything else I can help you with?\n\nRemember, I'm always here to help you create compliant, efficient purchase requisitions! 🚀`,
      quick: ['Create another requisition', 'Check budget', 'Nothing for now']
    };
  },

  unknown(ctx) {
    const suggestions = ['Create a requisition', 'Check budget', 'Find vendors', 'Policy info', 'Requisition status'];
    return {
      text: `🤔 I didn't quite understand that. I'm best at helping with procurement tasks!\n\nTry asking me about:`,
      quick: suggestions
    };
  }
};

// ── Main Chatbot Class ─────────────────────────────────────
export class Chatbot {
  constructor() {
    this.history = [];
    this.state   = 'idle'; // idle, creating_req
    this.pendingPrefill = null;
  }

  // Process user input, return bot response
  process(userText) {
    const intent = detectIntent(userText);
    const ctx    = { text: userText, history: this.history, intent };

    // Check for quick-reply to prefill form
    if (userText === 'Yes, pre-fill the form' && this.pendingPrefill) {
      const pf = this.pendingPrefill;
      this.pendingPrefill = null;
      return {
        text: `✅ I've pre-filled the form with the detected details. Switching to the Requisition Form now...`,
        quick: ['Check budget first', 'View vendors', 'Open form'],
        prefill: pf,
        action: 'switch_to_form'
      };
    }

    const fn = responses[intent] || responses.unknown;
    const response = fn(ctx);

    if (response.prefill) this.pendingPrefill = response.prefill;

    this.history.push({ role: 'user', text: userText, intent });
    this.history.push({ role: 'bot', text: response.text });

    return response;
  }
}
