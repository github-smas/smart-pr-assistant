// ============================================================
// autofill.js — Predictive auto-fill and recommendation engine
// ============================================================
import MasterData from './data.js';

export const AutoFillEngine = {

  // ── Suggest items based on department history ─────────────
  suggestItemsForDept(deptId) {
    const combos = MasterData.frequentCombos.filter(c => c.deptId === deptId);
    return combos.map(c => {
      const item   = MasterData.getItemById(c.itemId);
      const vendor = MasterData.getVendorById(c.vendorId);
      return { item, vendor, suggestedQty: c.avgQty, confidence: Math.round(70 + Math.random() * 25) };
    }).filter(s => s.item && s.vendor);
  },

  // ── Suggest vendor for a given item ──────────────────────
  suggestVendorForItem(itemId) {
    const item = MasterData.getItemById(itemId);
    if (!item) return null;
    // Return preferred vendor if approved
    const preferred = MasterData.getVendorById(item.preferredVendor);
    if (preferred && preferred.status === 'approved') return preferred;
    // Fall back to best-rated approved vendor in same category
    const alts = MasterData.getVendorsByCategory(item.category)
      .filter(v => v.status === 'approved')
      .sort((a, b) => b.rating - a.rating);
    return alts[0] || null;
  },

  // ── Suggest quantity based on history ─────────────────────
  suggestQuantity(deptId, itemId) {
    const combo = MasterData.frequentCombos.find(c => c.deptId === deptId && c.itemId === itemId);
    if (combo) return combo.avgQty;
    // Look at historical requisitions
    const hist = MasterData.historicalRequisitions
      .filter(r => r.dept === deptId && r.item === itemId);
    if (hist.length === 0) return null;
    const avg = hist.reduce((s, r) => s + r.qty, 0) / hist.length;
    return Math.round(avg);
  },

  // ── Get alternative vendors if current is restricted ──────
  getAlternativeVendors(restrictedVendorId) {
    const restricted = MasterData.getVendorById(restrictedVendorId);
    if (!restricted) return [];
    return MasterData.getVendorsByCategory(restricted.category)
      .filter(v => v.id !== restrictedVendorId && v.status === 'approved')
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  },

  // ── Get alternative items if current is restricted ────────
  getAlternativeItems(restrictedItemId) {
    const item = MasterData.getItemById(restrictedItemId);
    if (!item) return [];
    return MasterData.getItemsByCategory(item.category)
      .filter(i => i.id !== restrictedItemId && !i.restricted)
      .slice(0, 3);
  },

  // ── Full auto-fill suggestion for a department ────────────
  getAutoFillSuggestion(deptId, itemId) {
    const vendor   = itemId ? this.suggestVendorForItem(itemId) : null;
    const qty      = (deptId && itemId) ? this.suggestQuantity(deptId, itemId) : null;
    const freqItems = deptId ? this.suggestItemsForDept(deptId) : [];
    return { vendor, qty, freqItems };
  },

  // ── Predict cost-saving items ─────────────────────────────
  getCostSavingAlternatives(itemId) {
    const item = MasterData.getItemById(itemId);
    if (!item) return [];
    return MasterData.getItemsByCategory(item.category)
      .filter(i => i.id !== itemId && !i.restricted && i.unitPrice < item.unitPrice)
      .sort((a, b) => a.unitPrice - b.unitPrice)
      .slice(0, 2)
      .map(alt => ({
        item: alt,
        savings: ((item.unitPrice - alt.unitPrice) / item.unitPrice * 100).toFixed(1)
      }));
  },

  // ── Recent requisitions for this user (simulated) ─────────
  getRecentForDept(deptId, limit = 5) {
    return MasterData.historicalRequisitions
      .filter(r => r.dept === deptId)
      .slice(-limit)
      .reverse();
  }
};
