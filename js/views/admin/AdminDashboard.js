/**
 * AdminDashboard.js - Executive College ERP Dashboard for Academic Office
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { AidProfileDetail } from '../shared/AidProfileDetail.js';

export const AdminDashboard = {
  chartInstance: null,

  render() {
    const stats = Storage.getAdminDashboardStats();
    const todayFormatted = Calculations.formatDate(stats.date);

    return `
      <div class="space-y-6">
        
        <!-- Welcome & Quick Action Bar -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Academic Office Executive Portal
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Academic Aid Monitoring & Allocation ERP</h2>
            <p class="text-sm text-slate-500 mt-1">Real-time status overview for <span class="font-bold text-slate-700">${todayFormatted}</span></p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <a href="#admin/allocations" class="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
              New Allocation
            </a>
            <a href="#admin/aids" class="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
              Add Academic Aid
            </a>
            <a href="#admin/reports" class="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all border border-slate-300/80">
              <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Generate Reports
            </a>
          </div>
        </div>

        <!-- 8 Core ERP KPI Metrics Cards -->
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
          
          <!-- Total Academic Aids -->
          <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Aids</div>
            <div class="text-2xl font-black text-slate-900 mt-1">${stats.totalAids}</div>
            <div class="text-[10px] text-slate-500 font-medium mt-1">Master database</div>
          </div>

          <!-- Active Academic Aids -->
          <div class="bg-white p-4 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Active Aids</div>
            <div class="text-2xl font-black text-emerald-700 mt-1">${stats.activeAidsCount}</div>
            <div class="text-[10px] text-emerald-600 font-medium mt-1">Eligible for duty</div>
          </div>

          <!-- Currently Assigned -->
          <div class="bg-white p-4 rounded-xl border border-blue-200 bg-blue-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Assigned</div>
            <div class="text-2xl font-black text-blue-700 mt-1">${stats.assignedCount}</div>
            <div class="text-[10px] text-blue-600 font-medium mt-1">On active tenure</div>
          </div>

          <!-- Unassigned -->
          <div class="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Unassigned</div>
            <div class="text-2xl font-black text-amber-700 mt-1">${stats.unassignedCount}</div>
            <div class="text-[10px] text-amber-600 font-medium mt-1">Available pool</div>
          </div>

          <!-- Today's Submitted -->
          <div class="bg-white p-4 rounded-xl border border-indigo-200 bg-indigo-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">Submitted</div>
            <div class="text-2xl font-black text-indigo-700 mt-1">${stats.submittedCount}</div>
            <div class="text-[10px] text-indigo-600 font-medium mt-1">Logs recorded</div>
          </div>

          <!-- Today's Pending -->
          <div class="bg-white p-4 rounded-xl border border-rose-200 bg-rose-50/20 shadow-2xs cursor-pointer hover:border-rose-400 transition-colors" onclick="location.hash='#admin/missing-submissions'">
            <div class="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center justify-between">
              <span>Pending</span>
              <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
            </div>
            <div class="text-2xl font-black text-rose-700 mt-1">${stats.pendingCount}</div>
            <div class="text-[10px] text-rose-600 font-bold underline mt-1">View list &rarr;</div>
          </div>

          <!-- Total Hours Logged Today -->
          <div class="bg-white p-4 rounded-xl border border-purple-200 bg-purple-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Hours Today</div>
            <div class="text-2xl font-black text-purple-700 mt-1">${stats.totalHoursToday}h</div>
            <div class="text-[10px] text-purple-600 font-medium mt-1">${Calculations.formatMinutes(stats.totalMinutesToday)}</div>
          </div>

          <!-- Temporary Assignments Today -->
          <div class="bg-white p-4 rounded-xl border border-cyan-200 bg-cyan-50/20 shadow-2xs cursor-pointer hover:border-cyan-400 transition-colors" onclick="location.hash='#admin/temp-work'">
            <div class="text-[11px] font-bold text-cyan-800 uppercase tracking-wider">Temp Work</div>
            <div class="text-2xl font-black text-cyan-800 mt-1">${stats.tempAssignmentsTodayCount}</div>
            <div class="text-[10px] text-cyan-700 font-medium mt-1">Special duty</div>
          </div>

        </div>

        <!-- Charts & Analytics Section -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Department Distribution Chart -->
          <div class="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Department Workload & Allocation Distribution</h3>
                <p class="text-xs text-slate-500">Active Academic Aids deployed per academic department</p>
              </div>
              <span class="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-lg">Real-time</span>
            </div>
            <div class="h-64 relative">
              <canvas id="admin-dept-chart"></canvas>
            </div>
          </div>

          <!-- Work Type Distribution (Donut) -->
          <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-sm font-bold text-slate-900">Work Category Breakdown</h3>
              </div>
              <p class="text-xs text-slate-500 mb-4">Distribution of logged activities across categories</p>
              <div class="h-48 relative">
                <canvas id="admin-worktype-chart"></canvas>
              </div>
            </div>
            <div class="pt-3 border-t border-slate-100 text-[11px] text-slate-500 text-center">
              Covers Research, Faculty Assistance, Exam Cell & Admin
            </div>
          </div>

        </div>

        <!-- Today's Live Academic Aid Activity Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h3 class="text-base font-bold text-slate-900">Academic Aid Daily Status Monitor</h3>
              <p class="text-xs text-slate-500 mt-0.5">Live roster of active Academic Aids and today's work logs</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-medium text-slate-500">Filter:</span>
              <button id="filter-all" class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 text-white">All (${stats.aidStatusRows.length})</button>
              <button id="filter-submitted" class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">Submitted (${stats.submittedCount})</button>
              <button id="filter-pending" class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">Pending (${stats.pendingCount})</button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Academic Aid</th>
                  <th class="py-3 px-4">Department</th>
                  <th class="py-3 px-4">Current Allocation</th>
                  <th class="py-3 px-4">Faculty / Supervisor</th>
                  <th class="py-3 px-4">Allocation Period</th>
                  <th class="py-3 px-4">Today's Work</th>
                  <th class="py-3 px-4">Hours Today</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="admin-aid-status-tbody" class="divide-y divide-slate-100 text-slate-700">
                ${stats.aidStatusRows.map(row => `
                  <tr class="hover:bg-slate-50/80 transition-colors aid-status-row" data-submitted="${row.todaySubmitted}">
                    <!-- Aid Name & Code -->
                    <td class="py-3.5 px-4">
                      <div class="flex items-center gap-2.5">
                        <div class="w-8 h-8 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                          ${row.aidName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <button class="font-bold text-blue-700 hover:underline text-left cursor-pointer btn-view-profile" data-aid-id="${row.aidId}">
                            ${row.aidName}
                          </button>
                          <div class="text-[10px] text-slate-400">${row.aidCode}</div>
                        </div>
                      </div>
                    </td>

                    <!-- Department -->
                    <td class="py-3.5 px-4 font-medium text-slate-600">${row.department}</td>

                    <!-- Current Allocation Type -->
                    <td class="py-3.5 px-4">
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        row.currentAllocation === 'Unassigned' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        row.currentAllocation === 'Faculty' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                        'bg-purple-100 text-purple-800 border border-purple-200'
                      }">
                        ${row.currentAllocation}
                      </span>
                    </td>

                    <!-- Faculty -->
                    <td class="py-3.5 px-4 font-semibold text-slate-800">${row.faculty}</td>

                    <!-- Allocation Period -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <div class="text-slate-800 font-medium">${row.allocationPeriod}</div>
                      ${row.daysRemaining > 0 ? `
                        <div class="text-[10px] text-blue-600 font-semibold">${row.daysRemaining} days left</div>
                      ` : ''}
                    </td>

                    <!-- Today's Work Submitted -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      ${row.todaySubmitted ? `
                        <span class="inline-flex items-center gap-1.5 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                          YES (${row.todayEntriesCount} ${row.todayEntriesCount === 1 ? 'entry' : 'entries'})
                        </span>
                      ` : `
                        <span class="inline-flex items-center gap-1.5 text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          <svg class="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                          NO (Pending)
                        </span>
                      `}
                    </td>

                    <!-- Hours Today -->
                    <td class="py-3.5 px-4 whitespace-nowrap font-bold ${row.todayMinutes > 0 ? 'text-purple-700' : 'text-slate-400'}">
                      ${row.todayHoursFormatted}
                    </td>

                    <!-- Status -->
                    <td class="py-3.5 px-4">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        ${row.status}
                      </span>
                    </td>

                    <!-- Actions -->
                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold transition-colors btn-view-profile" data-aid-id="${row.aidId}">
                        View Profile
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  },

  attachEvents() {
    // Attach profile modal openers
    document.querySelectorAll('.btn-view-profile').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const aidId = e.currentTarget.getAttribute('data-aid-id');
        if (aidId) {
          const aid = Storage.getAcademicAidById(aidId);
          Modal.open({
            title: `Academic Aid Profile — ${aid ? aid.name : aidId}`,
            size: '2xl',
            content: AidProfileDetail.render(aidId),
            footer: `
              <button class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg" onclick="window.Modal.close()">
                Close Profile
              </button>
            `
          });
        }
      });
    });

    // Filter status buttons
    const rows = document.querySelectorAll('.aid-status-row');
    const filterAll = document.getElementById('filter-all');
    const filterSubmitted = document.getElementById('filter-submitted');
    const filterPending = document.getElementById('filter-pending');

    const updateFilterActive = (activeBtn) => {
      [filterAll, filterSubmitted, filterPending].forEach(b => {
        b.className = 'px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200';
      });
      activeBtn.className = 'px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 text-white';
    };

    filterAll?.addEventListener('click', () => {
      updateFilterActive(filterAll);
      rows.forEach(r => r.style.display = '');
    });

    filterSubmitted?.addEventListener('click', () => {
      updateFilterActive(filterSubmitted);
      rows.forEach(r => {
        r.style.display = r.getAttribute('data-submitted') === 'true' ? '' : 'none';
      });
    });

    filterPending?.addEventListener('click', () => {
      updateFilterActive(filterPending);
      rows.forEach(r => {
        r.style.display = r.getAttribute('data-submitted') === 'false' ? '' : 'none';
      });
    });

    // Initialize Chart.js charts
    this.renderCharts();
  },

  renderCharts() {
    if (typeof window.Chart === 'undefined') return;

    // 1. Department Allocation Bar Chart
    const deptCtx = document.getElementById('admin-dept-chart');
    if (deptCtx) {
      const depts = Storage.getDepartments();
      const allocations = Storage.getAllocations(true).filter(a => a.status === 'Active');
      
      const labels = depts.map(d => d.code);
      const dataCounts = depts.map(d => allocations.filter(a => a.departmentId === d.id || (a.departmentCode === d.code)).length);

      new window.Chart(deptCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Assigned Academic Aids',
            data: dataCounts,
            backgroundColor: 'rgba(37, 99, 235, 0.8)',
            borderColor: 'rgb(29, 78, 216)',
            borderWidth: 1.5,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { stepSize: 1, precision: 0 }
            }
          }
        }
      });
    }

    // 2. Work Type Donut Chart
    const workCtx = document.getElementById('admin-worktype-chart');
    if (workCtx) {
      const entries = Storage.getDailyWorkEntries(false);
      const counts = {};
      entries.forEach(e => {
        counts[e.workType] = (counts[e.workType] || 0) + (e.durationMinutes || 0);
      });

      const labels = Object.keys(counts);
      const dataHours = labels.map(k => Math.round((counts[k] / 60) * 10) / 10);

      new window.Chart(workCtx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: dataHours,
            backgroundColor: [
              '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'
            ]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 10, font: { size: 10 } }
            }
          }
        }
      });
    }
  }
};
