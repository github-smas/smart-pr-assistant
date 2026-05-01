// ============================================================
// dashboard.js — Analytics, Charts & Budget Visualizations
// ============================================================
import MasterData from './data.js';
import { formatCurrency } from './validation.js';

let charts = {};

export function initDashboard() {
  renderKPICards();
  renderBudgetChart();
  renderStatusDonut();
  renderComplianceTrend();
  renderTopVendors();
  renderRecentActivity();
}

// ── KPI Summary Cards ──────────────────────────────────────
function renderKPICards() {
  const reqs    = MasterData.historicalRequisitions;
  const total   = reqs.length;
  const approved = reqs.filter(r => r.status === 'approved').length;
  const pending  = reqs.filter(r => r.status === 'pending').length;
  const rejected = reqs.filter(r => r.status === 'rejected').length;
  const totalSpend = reqs.filter(r => r.status === 'approved').reduce((s, r) => s + r.totalAmount, 0);
  const complianceRate = Math.round((approved / (approved + rejected)) * 100);

  document.getElementById('kpi-total').textContent     = total;
  document.getElementById('kpi-approved').textContent  = approved;
  document.getElementById('kpi-pending').textContent   = pending;
  document.getElementById('kpi-rejected').textContent  = rejected;
  document.getElementById('kpi-spend').textContent     = formatCurrency(totalSpend);
  document.getElementById('kpi-compliance').textContent = complianceRate + '%';
}

// ── Budget Utilization Bar Chart ───────────────────────────
function renderBudgetChart() {
  const ctx = document.getElementById('budgetChart');
  if (!ctx) return;
  if (charts.budget) charts.budget.destroy();

  const depts   = MasterData.departments;
  const labels  = depts.map(d => d.name.replace('& ', '&\n'));
  const spent   = depts.map(d => d.spent);
  const remaining = depts.map(d => d.annualBudget - d.spent);

  charts.budget = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Spent',
          data: spent,
          backgroundColor: 'rgba(139, 92, 246, 0.8)',
          borderColor: 'rgba(139, 92, 246, 1)',
          borderWidth: 1,
          borderRadius: 6
        },
        {
          label: 'Remaining',
          data: remaining,
          backgroundColor: 'rgba(34, 211, 238, 0.3)',
          borderColor: 'rgba(34, 211, 238, 0.8)',
          borderWidth: 1,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`
          }
        }
      },
      scales: {
        x: {
          stacked: true,
          ticks: { color: '#94a3b8', font: { size: 11 } },
          grid:  { color: 'rgba(148,163,184,0.1)' }
        },
        y: {
          stacked: true,
          ticks: {
            color: '#94a3b8',
            callback: v => '$' + (v / 1000) + 'K'
          },
          grid: { color: 'rgba(148,163,184,0.1)' }
        }
      }
    }
  });
}

// ── Status Donut Chart ────────────────────────────────────
function renderStatusDonut() {
  const ctx = document.getElementById('statusChart');
  if (!ctx) return;
  if (charts.status) charts.status.destroy();

  const reqs = MasterData.historicalRequisitions;
  const approved = reqs.filter(r => r.status === 'approved').length;
  const pending  = reqs.filter(r => r.status === 'pending').length;
  const rejected = reqs.filter(r => r.status === 'rejected').length;

  charts.status = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Approved', 'Pending', 'Rejected'],
      datasets: [{
        data: [approved, pending, rejected],
        backgroundColor: ['rgba(34,197,94,0.8)', 'rgba(234,179,8,0.8)', 'rgba(239,68,68,0.8)'],
        borderColor:     ['rgba(34,197,94,1)',   'rgba(234,179,8,1)',   'rgba(239,68,68,1)'],
        borderWidth: 2,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#94a3b8', padding: 16, font: { family: 'Inter' } }
        }
      }
    }
  });
}

// ── Compliance Trend Line Chart ───────────────────────────
function renderComplianceTrend() {
  const ctx = document.getElementById('complianceChart');
  if (!ctx) return;
  if (charts.compliance) charts.compliance.destroy();

  // Simulate monthly compliance trend
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const complianceData = [72, 78, 75, 83, 88, 92];
  const budgetAdherence = [68, 74, 80, 82, 85, 89];

  charts.compliance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Policy Compliance %',
          data: complianceData,
          borderColor: 'rgba(139,92,246,1)',
          backgroundColor: 'rgba(139,92,246,0.15)',
          borderWidth: 2,
          pointBackgroundColor: 'rgba(139,92,246,1)',
          pointRadius: 5,
          fill: true,
          tension: 0.4
        },
        {
          label: 'Budget Adherence %',
          data: budgetAdherence,
          borderColor: 'rgba(34,211,238,1)',
          backgroundColor: 'rgba(34,211,238,0.1)',
          borderWidth: 2,
          pointBackgroundColor: 'rgba(34,211,238,1)',
          pointRadius: 5,
          fill: true,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } }
      },
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } },
        y: {
          min: 60, max: 100,
          ticks: { color: '#94a3b8', callback: v => v + '%' },
          grid: { color: 'rgba(148,163,184,0.1)' }
        }
      }
    }
  });
}

// ── Top Vendors Table ─────────────────────────────────────
function renderTopVendors() {
  const container = document.getElementById('topVendors');
  if (!container) return;

  const reqs = MasterData.historicalRequisitions;
  const vendorTotals = {};
  reqs.forEach(r => {
    const v = MasterData.getVendorById(MasterData.getItemById(r.item)?.preferredVendor);
    if (!v) return;
    if (!vendorTotals[v.id]) vendorTotals[v.id] = { vendor: v, total: 0, count: 0 };
    vendorTotals[v.id].total += r.totalAmount;
    vendorTotals[v.id].count += 1;
  });

  const sorted = Object.values(vendorTotals).sort((a, b) => b.total - a.total).slice(0, 6);

  container.innerHTML = sorted.map((entry, i) => `
    <div class="vendor-row">
      <span class="vendor-rank">#${i+1}</span>
      <div class="vendor-info">
        <span class="vendor-name">${entry.vendor.name}</span>
        <span class="vendor-cat">${entry.vendor.category}</span>
      </div>
      <div class="vendor-stats">
        <span class="vendor-total">${formatCurrency(entry.total)}</span>
        <span class="vendor-count">${entry.count} orders</span>
      </div>
      <span class="vendor-rating">⭐ ${entry.vendor.rating}</span>
    </div>
  `).join('');
}

// ── Recent Activity Feed ──────────────────────────────────
function renderRecentActivity() {
  const container = document.getElementById('recentActivity');
  if (!container) return;

  const reqs = MasterData.historicalRequisitions.slice(-8).reverse();
  container.innerHTML = reqs.map(r => {
    const item = MasterData.getItemById(r.item);
    const statusClass = r.status === 'approved' ? 'status-approved'
                      : r.status === 'pending'  ? 'status-pending'
                      : 'status-rejected';
    const statusIcon = r.status === 'approved' ? '✅' : r.status === 'pending' ? '⏳' : '❌';
    return `
      <div class="activity-item">
        <div class="activity-icon ${statusClass}">${statusIcon}</div>
        <div class="activity-content">
          <p class="activity-title">${r.id} — ${item?.name || 'Unknown Item'}</p>
          <p class="activity-meta">${r.requester} · ${r.date} · ${formatCurrency(r.totalAmount)}</p>
        </div>
        <span class="badge badge-${r.status}">${r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span>
      </div>
    `;
  }).join('');
}

// ── Refresh dashboard ─────────────────────────────────────
export function refreshDashboard() {
  Object.values(charts).forEach(c => c && c.destroy());
  charts = {};
  initDashboard();
}
