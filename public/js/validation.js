// ============================================================
// validation.js — Real-time field validation engine
// ============================================================
import MasterData from './data.js';

export const ValidationEngine = {

  results: [],

  // ── Clear all results ─────────────────────────────────────
  clear() { this.results = []; },

  // ── Add result ────────────────────────────────────────────
  add(field, type, message, suggestion = null) {
    this.results.push({ field, type, message, suggestion, timestamp: new Date() });
  },

  // ── Validate a full form payload ──────────────────────────
  validate(form) {
    this.clear();
    const { requesterName, requesterEmail, department, itemId, vendorId, quantity, justification, urgency } = form;

    // Requester Name
    if (!requesterName || requesterName.trim().length < 2) {
      this.add('requesterName', 'error', 'Requester name must be at least 2 characters.');
    }

    // Email
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!requesterEmail || !emailReg.test(requesterEmail)) {
      this.add('requesterEmail', 'error', 'Please enter a valid email address.');
    }

    // Department
    if (!department) {
      this.add('department', 'error', 'Department selection is required.');
    }

    // Item
    if (!itemId) {
      this.add('itemId', 'error', 'Please select an item.');
    } else {
      const item = MasterData.getItemById(itemId);
      if (item && item.restricted) {
        this.add('itemId', 'warning',
          `⚠️ "${item.name}" is restricted. ${item.restrictionReason}`,
          'Contact procurement for manual approval or select an alternative item.'
        );
      }
    }

    // Vendor
    if (!vendorId) {
      this.add('vendorId', 'error', 'Please select a vendor.');
    } else {
      const vendor = MasterData.getVendorById(vendorId);
      if (vendor && vendor.status === 'restricted') {
        this.add('vendorId', 'error',
          `🚫 Vendor "${vendor.name}" is restricted: ${vendor.restrictionReason}`,
          'Please select an approved alternative vendor.'
        );
      }
    }

    // Quantity
    if (!quantity || isNaN(quantity) || Number(quantity) <= 0) {
      this.add('quantity', 'error', 'Quantity must be a positive number.');
    } else {
      const item = MasterData.getItemById(itemId);
      if (item && Number(quantity) > item.maxQtyAlert) {
        this.add('quantity', 'warning',
          `Quantity ${quantity} exceeds typical order limit of ${item.maxQtyAlert}. Bulk order justification may be required.`
        );
      }
    }

    // Budget check
    if (department && itemId && quantity && !isNaN(quantity)) {
      const item = MasterData.getItemById(itemId);
      const dept = MasterData.getDeptById(department);
      if (item && dept) {
        const totalCost = item.unitPrice * Number(quantity);
        const remaining = MasterData.getRemainingBudget(department);
        if (totalCost > remaining) {
          this.add('budget', 'error',
            `❌ Budget Overrun: This requisition (${formatCurrency(totalCost)}) exceeds remaining budget (${formatCurrency(remaining)}) for ${dept.name}.`,
            'Obtain Finance approval or reduce quantity.'
          );
        } else if (totalCost > remaining * 0.85) {
          this.add('budget', 'warning',
            `⚠️ This requisition will consume ${Math.round((totalCost/remaining)*100)}% of remaining budget for ${dept.name}.`
          );
        }
      }
    }

    // Approval threshold check
    if (department && itemId && quantity && !isNaN(quantity)) {
      const item = MasterData.getItemById(itemId);
      const dept = MasterData.getDeptById(department);
      if (item && dept) {
        const totalCost = item.unitPrice * Number(quantity);
        const level = MasterData.getApprovalLevel(totalCost);
        if (level) {
          this.add('approval', 'info',
            `ℹ️ This requisition (${formatCurrency(totalCost)}) requires ${level.approver} approval. Estimated SLA: ${level.sla}.`
          );
        }
        // Three-quote rule
        if (totalCost > 10000) {
          this.add('approval', 'warning',
            `⚠️ Policy P002: Purchases above $10,000 require at least 3 vendor quotes. Please attach quotes before submission.`
          );
        }
        // CFO approval
        if (totalCost > 50000) {
          this.add('approval', 'warning',
            `⚠️ Policy P003: This amount exceeds $50,000 and requires CFO approval.`
          );
        }
      }
    }

    // Justification
    if (justification && justification.trim().length > 0 && justification.trim().length < 20) {
      this.add('justification', 'warning', 'Justification should be at least 20 characters for better approval chances.');
    }

    return this.results;
  },

  // ── Get results by field ──────────────────────────────────
  getForField(field) {
    return this.results.filter(r => r.field === field);
  },

  // ── Has errors ────────────────────────────────────────────
  hasErrors() {
    return this.results.some(r => r.type === 'error');
  },

  // ── Has warnings ──────────────────────────────────────────
  hasWarnings() {
    return this.results.some(r => r.type === 'warning');
  },

  // ── Summary stats ─────────────────────────────────────────
  summary() {
    return {
      errors:   this.results.filter(r => r.type === 'error').length,
      warnings: this.results.filter(r => r.type === 'warning').length,
      info:     this.results.filter(r => r.type === 'info').length,
    };
  }
};

// ── Utility ───────────────────────────────────────────────
export function formatCurrency(val) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
