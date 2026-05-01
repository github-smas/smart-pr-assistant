// ============================================================
// data.js — Mock Master Data for Smart PR Assistant
// ============================================================

const MasterData = {

  // ── Vendors ──────────────────────────────────────────────
  vendors: [
    { id: 'V001', name: 'TechNova Solutions',     category: 'IT Hardware',      status: 'approved',    rating: 4.8, leadDays: 5,  paymentTerms: 'Net 30' },
    { id: 'V002', name: 'GlobalSupply Co.',       category: 'Office Supplies',  status: 'approved',    rating: 4.5, leadDays: 3,  paymentTerms: 'Net 15' },
    { id: 'V003', name: 'QuickPrint Ltd.',        category: 'Printing',         status: 'approved',    rating: 4.2, leadDays: 2,  paymentTerms: 'Net 30' },
    { id: 'V004', name: 'ShadowVendor Corp.',     category: 'IT Hardware',      status: 'restricted',  rating: 2.1, leadDays: 15, paymentTerms: 'Net 60', restrictionReason: 'Under compliance review - data breach incident' },
    { id: 'V005', name: 'FurniturePlus Inc.',     category: 'Furniture',        status: 'approved',    rating: 4.6, leadDays: 10, paymentTerms: 'Net 45' },
    { id: 'V006', name: 'CloudStack Systems',     category: 'Cloud Services',   status: 'approved',    rating: 4.9, leadDays: 1,  paymentTerms: 'Monthly' },
    { id: 'V007', name: 'PaperWorld Inc.',        category: 'Office Supplies',  status: 'approved',    rating: 4.3, leadDays: 2,  paymentTerms: 'Net 15' },
    { id: 'V008', name: 'SecureTech Ltd.',        category: 'Security',         status: 'approved',    rating: 4.7, leadDays: 7,  paymentTerms: 'Net 30' },
    { id: 'V009', name: 'MegaOffice Corp.',       category: 'Office Supplies',  status: 'restricted',  rating: 3.1, leadDays: 5,  paymentTerms: 'Net 30', restrictionReason: 'Contract expired — renewal in progress' },
    { id: 'V010', name: 'DataDrive Systems',      category: 'IT Hardware',      status: 'approved',    rating: 4.6, leadDays: 4,  paymentTerms: 'Net 30' },
    { id: 'V011', name: 'ErgoDesk Solutions',     category: 'Furniture',        status: 'approved',    rating: 4.4, leadDays: 12, paymentTerms: 'Net 45' },
    { id: 'V012', name: 'NetGuard Pro',           category: 'Security',         status: 'approved',    rating: 4.8, leadDays: 3,  paymentTerms: 'Net 30' },
    { id: 'V013', name: 'PrintMaster Express',    category: 'Printing',         status: 'approved',    rating: 4.1, leadDays: 1,  paymentTerms: 'Net 15' },
    { id: 'V014', name: 'SkyCloud Hosting',       category: 'Cloud Services',   status: 'approved',    rating: 4.7, leadDays: 1,  paymentTerms: 'Monthly' },
    { id: 'V015', name: 'OfficeMax Pro',          category: 'Office Supplies',  status: 'approved',    rating: 4.4, leadDays: 3,  paymentTerms: 'Net 15' },
  ],

  // ── Items ─────────────────────────────────────────────────
  items: [
    { id: 'I001', code: 'IT-LPT-001',  name: 'Laptop 15" Business Pro',       category: 'IT Hardware',     unitPrice: 1299.00, unit: 'each',  preferredVendor: 'V001', maxQtyAlert: 10, restricted: false },
    { id: 'I002', code: 'IT-MON-002',  name: 'Dual Monitor 27" 4K',           category: 'IT Hardware',     unitPrice: 649.00,  unit: 'each',  preferredVendor: 'V010', maxQtyAlert: 20, restricted: false },
    { id: 'I003', code: 'OS-PEN-003',  name: 'Ballpoint Pens (Box of 50)',    category: 'Office Supplies', unitPrice: 12.50,   unit: 'box',   preferredVendor: 'V002', maxQtyAlert: 100, restricted: false },
    { id: 'I004', code: 'OS-PPR-004',  name: 'A4 Copy Paper (500 sheets)',    category: 'Office Supplies', unitPrice: 8.75,    unit: 'ream',  preferredVendor: 'V007', maxQtyAlert: 500, restricted: false },
    { id: 'I005', code: 'FN-CHR-005',  name: 'Ergonomic Office Chair',        category: 'Furniture',       unitPrice: 499.00,  unit: 'each',  preferredVendor: 'V005', maxQtyAlert: 20, restricted: false },
    { id: 'I006', code: 'FN-DSK-006',  name: 'Standing Desk Adjustable',      category: 'Furniture',       unitPrice: 799.00,  unit: 'each',  preferredVendor: 'V011', maxQtyAlert: 10, restricted: false },
    { id: 'I007', code: 'CS-CLD-007',  name: 'Cloud Storage 1TB (Annual)',    category: 'Cloud Services',  unitPrice: 199.00,  unit: 'license', preferredVendor: 'V006', maxQtyAlert: 500, restricted: false },
    { id: 'I008', code: 'IT-KBD-008',  name: 'Mechanical Keyboard Wireless',  category: 'IT Hardware',     unitPrice: 149.00,  unit: 'each',  preferredVendor: 'V001', maxQtyAlert: 50, restricted: false },
    { id: 'I009', code: 'SC-CAM-009',  name: 'IP Security Camera HD',        category: 'Security',        unitPrice: 299.00,  unit: 'each',  preferredVendor: 'V012', maxQtyAlert: 30, restricted: false },
    { id: 'I010', code: 'PR-INK-010',  name: 'Printer Ink Cartridge Set',    category: 'Printing',        unitPrice: 79.00,   unit: 'set',   preferredVendor: 'V003', maxQtyAlert: 50, restricted: false },
    { id: 'I011', code: 'OS-STP-011',  name: 'Stapler Heavy Duty',           category: 'Office Supplies', unitPrice: 24.00,   unit: 'each',  preferredVendor: 'V015', maxQtyAlert: 30, restricted: false },
    { id: 'I012', code: 'IT-USB-012',  name: 'USB-C Hub 7-in-1',             category: 'IT Hardware',     unitPrice: 89.00,   unit: 'each',  preferredVendor: 'V001', maxQtyAlert: 100, restricted: false },
    { id: 'I013', code: 'CS-VPN-013',  name: 'VPN License (Annual)',         category: 'Cloud Services',  unitPrice: 149.00,  unit: 'license', preferredVendor: 'V014', maxQtyAlert: 1000, restricted: false },
    { id: 'I014', code: 'OS-NTB-014',  name: 'Spiral Notebooks (Pack of 10)', category: 'Office Supplies', unitPrice: 19.99,  unit: 'pack',  preferredVendor: 'V002', maxQtyAlert: 200, restricted: false },
    { id: 'I015', code: 'SC-ACS-015',  name: 'Access Control Badge Reader',  category: 'Security',        unitPrice: 599.00,  unit: 'each',  preferredVendor: 'V008', maxQtyAlert: 10, restricted: false },
    { id: 'I016', code: 'IT-SRV-016',  name: 'Server Rack Unit 2U',          category: 'IT Hardware',     unitPrice: 3499.00, unit: 'each',  preferredVendor: 'V010', maxQtyAlert: 5, restricted: true, restrictionReason: 'Requires CISO approval' },
    { id: 'I017', code: 'PR-PPR-017',  name: 'Glossy Photo Paper A4 (100)',  category: 'Printing',        unitPrice: 32.00,   unit: 'pack',  preferredVendor: 'V013', maxQtyAlert: 100, restricted: false },
    { id: 'I018', code: 'FN-CBT-018',  name: 'Conference Room Cabinet',      category: 'Furniture',       unitPrice: 1299.00, unit: 'each',  preferredVendor: 'V005', maxQtyAlert: 5, restricted: false },
    { id: 'I019', code: 'CS-MS365-019','name': 'Microsoft 365 Business License', category: 'Cloud Services', unitPrice: 22.00, unit: 'license/month', preferredVendor: 'V006', maxQtyAlert: 1000, restricted: false },
    { id: 'I020', code: 'IT-WFI-020',  name: 'Wi-Fi Access Point Enterprise', category: 'IT Hardware',    unitPrice: 449.00,  unit: 'each',  preferredVendor: 'V001', maxQtyAlert: 20, restricted: false },
  ],

  // ── Departments & Budgets ─────────────────────────────────
  departments: [
    { id: 'D001', name: 'Information Technology', costCenter: 'CC-100', annualBudget: 500000, spent: 312500, manager: 'Sarah Chen',    approvalThreshold: 10000 },
    { id: 'D002', name: 'Human Resources',        costCenter: 'CC-200', annualBudget: 150000, spent: 87000,  manager: 'Michael Torres', approvalThreshold: 5000 },
    { id: 'D003', name: 'Finance',                costCenter: 'CC-300', annualBudget: 200000, spent: 145000, manager: 'Priya Sharma',   approvalThreshold: 7500 },
    { id: 'D004', name: 'Marketing',              costCenter: 'CC-400', annualBudget: 350000, spent: 298000, manager: 'James Wilson',   approvalThreshold: 8000 },
    { id: 'D005', name: 'Operations',             costCenter: 'CC-500', annualBudget: 400000, spent: 201000, manager: 'Lisa Park',      approvalThreshold: 15000 },
    { id: 'D006', name: 'Sales',                  costCenter: 'CC-600', annualBudget: 300000, spent: 188000, manager: 'David Kim',      approvalThreshold: 10000 },
    { id: 'D007', name: 'Research & Development', costCenter: 'CC-700', annualBudget: 600000, spent: 421000, manager: 'Elena Vasquez',  approvalThreshold: 25000 },
    { id: 'D008', name: 'Legal & Compliance',     costCenter: 'CC-800', annualBudget: 180000, spent: 95000,  manager: 'Robert Hayes',   approvalThreshold: 5000 },
  ],

  // ── Policy Rules ──────────────────────────────────────────
  policyRules: [
    { id: 'P001', name: 'Single Source Justification', rule: 'Orders above $5,000 from a single vendor require justification documentation.' },
    { id: 'P002', name: 'Three-Quote Rule',            rule: 'Purchases above $10,000 require at least three vendor quotes.' },
    { id: 'P003', name: 'CFO Approval',               rule: 'Any single requisition above $50,000 requires CFO approval.' },
    { id: 'P004', name: 'IT Hardware Pre-Approval',   rule: 'All IT hardware purchases must be pre-approved by IT department.' },
    { id: 'P005', name: 'Restricted Vendor Policy',   rule: 'Purchases from restricted vendors are blocked pending procurement review.' },
    { id: 'P006', name: 'Budget Overrun Policy',      rule: 'Requisitions that would exceed remaining budget require Finance approval.' },
    { id: 'P007', name: 'Green Procurement',          rule: 'Furniture purchases must meet ISO 14001 environmental standards.' },
    { id: 'P008', name: 'Data Privacy',               rule: 'Cloud service vendors must be GDPR and SOC2 compliant.' },
  ],

  // ── Historical Requisitions ───────────────────────────────
  historicalRequisitions: [
    { id: 'REQ-2024-001', dept: 'D001', item: 'I001', vendor: 'V001', qty: 5,  totalAmount: 6495.00,  status: 'approved',  date: '2024-10-15', requester: 'Alice Johnson' },
    { id: 'REQ-2024-002', dept: 'D002', item: 'I003', vendor: 'V002', qty: 20, totalAmount: 250.00,   status: 'approved',  date: '2024-10-18', requester: 'Bob Martinez' },
    { id: 'REQ-2024-003', dept: 'D004', item: 'I017', vendor: 'V013', qty: 10, totalAmount: 320.00,   status: 'approved',  date: '2024-10-20', requester: 'Carol White' },
    { id: 'REQ-2024-004', dept: 'D001', item: 'I002', vendor: 'V010', qty: 8,  totalAmount: 5192.00,  status: 'approved',  date: '2024-10-22', requester: 'Dan Brown' },
    { id: 'REQ-2024-005', dept: 'D003', item: 'I007', vendor: 'V006', qty: 50, totalAmount: 9950.00,  status: 'approved',  date: '2024-10-25', requester: 'Eva Green' },
    { id: 'REQ-2024-006', dept: 'D007', item: 'I016', vendor: 'V010', qty: 2,  totalAmount: 6998.00,  status: 'pending',   date: '2024-11-01', requester: 'Frank Lee' },
    { id: 'REQ-2024-007', dept: 'D005', item: 'I005', vendor: 'V005', qty: 10, totalAmount: 4990.00,  status: 'approved',  date: '2024-11-05', requester: 'Grace Kim' },
    { id: 'REQ-2024-008', dept: 'D006', item: 'I019', vendor: 'V006', qty: 25, totalAmount: 550.00,   status: 'approved',  date: '2024-11-08', requester: 'Henry Zhou' },
    { id: 'REQ-2024-009', dept: 'D001', item: 'I012', vendor: 'V001', qty: 30, totalAmount: 2670.00,  status: 'approved',  date: '2024-11-10', requester: 'Iris Patel' },
    { id: 'REQ-2024-010', dept: 'D002', item: 'I006', vendor: 'V011', qty: 5,  totalAmount: 3995.00,  status: 'rejected',  date: '2024-11-12', requester: 'Jack Robinson', rejectionReason: 'Budget exhausted for this quarter' },
    { id: 'REQ-2024-011', dept: 'D004', item: 'I009', vendor: 'V012', qty: 6,  totalAmount: 1794.00,  status: 'approved',  date: '2024-11-15', requester: 'Karen Liu' },
    { id: 'REQ-2024-012', dept: 'D007', item: 'I001', vendor: 'V001', qty: 12, totalAmount: 15588.00, status: 'approved',  date: '2024-11-18', requester: 'Liam Adams' },
    { id: 'REQ-2024-013', dept: 'D005', item: 'I015', vendor: 'V008', qty: 4,  totalAmount: 2396.00,  status: 'approved',  date: '2024-11-20', requester: 'Maya Singh' },
    { id: 'REQ-2024-014', dept: 'D003', item: 'I013', vendor: 'V014', qty: 100,totalAmount: 14900.00, status: 'pending',   date: '2024-11-22', requester: 'Noah Davis' },
    { id: 'REQ-2024-015', dept: 'D006', item: 'I008', vendor: 'V001', qty: 15, totalAmount: 2235.00,  status: 'approved',  date: '2024-11-25', requester: 'Olivia Chen' },
  ],

  // ── Approval Workflow ─────────────────────────────────────
  approvalLevels: [
    { range: [0, 1000],    approver: 'Line Manager',        sla: '1 business day' },
    { range: [1001, 5000], approver: 'Department Head',     sla: '2 business days' },
    { range: [5001, 25000],approver: 'Finance Controller',  sla: '3 business days' },
    { range: [25001, 50000],approver: 'VP Procurement',     sla: '5 business days' },
    { range: [50001, Infinity], approver: 'CFO',            sla: '7 business days' },
  ],

  // ── Frequently Used Combos (for auto-fill suggestions) ───
  frequentCombos: [
    { deptId: 'D001', itemId: 'I001', vendorId: 'V001', avgQty: 5 },
    { deptId: 'D001', itemId: 'I002', vendorId: 'V010', avgQty: 4 },
    { deptId: 'D001', itemId: 'I012', vendorId: 'V001', avgQty: 10 },
    { deptId: 'D002', itemId: 'I003', vendorId: 'V002', avgQty: 10 },
    { deptId: 'D002', itemId: 'I014', vendorId: 'V002', avgQty: 5 },
    { deptId: 'D003', itemId: 'I007', vendorId: 'V006', avgQty: 25 },
    { deptId: 'D004', itemId: 'I017', vendorId: 'V013', avgQty: 8 },
    { deptId: 'D005', itemId: 'I005', vendorId: 'V005', avgQty: 5 },
    { deptId: 'D006', itemId: 'I019', vendorId: 'V006', avgQty: 20 },
    { deptId: 'D007', itemId: 'I001', vendorId: 'V001', avgQty: 8 },
  ],

  // Helper methods
  getVendorById:    (id) => MasterData.vendors.find(v => v.id === id),
  getItemById:      (id) => MasterData.items.find(i => i.id === id),
  getDeptById:      (id) => MasterData.departments.find(d => d.id === id),
  getItemsByCategory:(cat) => MasterData.items.filter(i => i.category === cat),
  getApprovedVendors:()   => MasterData.vendors.filter(v => v.status === 'approved'),
  getVendorsByCategory:(cat) => MasterData.vendors.filter(v => v.category === cat),
  getRemainingBudget:(deptId) => {
    const d = MasterData.getDeptById(deptId);
    return d ? d.annualBudget - d.spent : 0;
  },
  getApprovalLevel: (amount) => {
    return MasterData.approvalLevels.find(l => amount >= l.range[0] && amount <= l.range[1]);
  }
};

export default MasterData;
