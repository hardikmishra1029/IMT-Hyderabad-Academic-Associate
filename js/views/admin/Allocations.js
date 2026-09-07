/**
 * Allocations.js - Allocation Management Engine (Create, Extend, Modify, Cancel)
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Validator } from '../../utils/validator.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';

export const Allocations = {
  render() {
    const allocations = Storage.getAllocations(true);
    const aids = Storage.getAcademicAids(true);
    const faculty = Storage.getFaculty(true);
    const depts = Storage.getDepartments();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Allocation Control
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Academic Aid Allocation Master</h2>
            <p class="text-sm text-slate-500 mt-1">Assign Academic Aids to faculty, departments, examination, or research projects</p>
          </div>

          <div>
            <button id="btn-create-allocation" class="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
              Create New Allocation
            </button>
          </div>
        </div>

        <!-- Filter & Search Bar -->
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="relative flex-1">
            <input type="text" id="search-allocations" placeholder="Search by aid name, faculty, allocation code, or description..." class="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <select id="filter-alloc-status" class="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select id="filter-alloc-type" class="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">All Allocation Types</option>
              <option value="Faculty">Faculty</option>
              <option value="Department">Department</option>
              <option value="Academic Office">Academic Office</option>
              <option value="Examination Work">Examination Work</option>
              <option value="Research Work">Research Work</option>
              <option value="Administrative Work">Administrative Work</option>
              <option value="Project">Project</option>
              <option value="Event">Event</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <!-- Allocations Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Allocation ID</th>
                  <th class="py-3 px-4">Academic Aid</th>
                  <th class="py-3 px-4">Type</th>
                  <th class="py-3 px-4">Assigned Supervisor / Dept</th>
                  <th class="py-3 px-4">Period & Duration</th>
                  <th class="py-3 px-4">Days Progress</th>
                  <th class="py-3 px-4">Work Description</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${allocations.map(a => {
                  const progressPct = a.totalDays > 0 ? Math.min(100, Math.round((a.daysCompleted / a.totalDays) * 100)) : 0;
                  return `
                    <tr class="hover:bg-slate-50/80 transition-colors alloc-row" data-search="${(a.aidName + ' ' + a.aidCode + ' ' + a.facultyName + ' ' + a.departmentName + ' ' + a.allocationCode + ' ' + a.workDescription).toLowerCase()}" data-status="${a.status}" data-type="${a.allocationType}">
                      
                      <!-- Allocation ID -->
                      <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                        <div>${a.allocationCode || a.id}</div>
                        <div class="text-[10px] text-slate-400 font-normal">Exp: ${a.expectedHoursPerDay || 4}h/day</div>
                      </td>

                      <!-- Academic Aid -->
                      <td class="py-3.5 px-4">
                        <div class="font-bold text-blue-900">${a.aidName}</div>
                        <div class="text-[10px] text-slate-400">${a.aidCode}</div>
                      </td>

                      <!-- Type -->
                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          a.allocationType === 'Faculty' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          a.allocationType === 'Research Work' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                          a.allocationType === 'Examination Work' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          'bg-slate-100 text-slate-800 border border-slate-200'
                        }">
                          ${a.allocationType}
                        </span>
                      </td>

                      <!-- Supervisor / Department -->
                      <td class="py-3.5 px-4">
                        <div class="font-semibold text-slate-900">${a.supervisorDisplay}</div>
                        <div class="text-[10px] text-slate-500">${a.departmentName}</div>
                      </td>

                      <!-- Period & Total Duration -->
                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <div class="font-medium text-slate-800">${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)}</div>
                        <div class="text-[10px] text-slate-500 font-bold">Total Duration = ${a.totalDays} Days</div>
                      </td>

                      <!-- Days Completed / Remaining -->
                      <td class="py-3.5 px-4 whitespace-nowrap min-w-[140px]">
                        ${a.status === 'Active' ? `
                          <div class="text-[11px] font-semibold text-slate-700 flex justify-between">
                            <span>${a.daysCompleted}d done</span>
                            <span class="text-blue-700 font-bold">${a.daysRemaining}d left</span>
                          </div>
                          <div class="w-full bg-slate-200 h-1.5 rounded-full mt-1 overflow-hidden">
                            <div class="bg-blue-600 h-full rounded-full" style="width: ${progressPct}%"></div>
                          </div>
                        ` : a.status === 'Upcoming' ? `
                          <div class="text-[11px] text-blue-600 font-semibold">Starts in ${Calculations.calculateDaysRemaining(Calculations.getTodayDateString(), a.startDate)} days</div>
                        ` : `
                          <div class="text-[11px] text-slate-400 font-medium">${a.daysCompleted} Days Completed</div>
                        `}
                      </td>

                      <!-- Work Description -->
                      <td class="py-3.5 px-4 max-w-xs truncate" title="${a.workDescription}">
                        ${a.workDescription}
                      </td>

                      <!-- Status -->
                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          a.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                          a.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' :
                          a.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                          'bg-slate-200 text-slate-700'
                        }">
                          ${a.status}
                        </span>
                      </td>

                      <!-- Actions -->
                      <td class="py-3.5 px-4 text-right whitespace-nowrap">
                        <div class="inline-flex items-center gap-1.5">
                          <button class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 font-medium btn-extend-alloc" title="Extend / Modify Allocation Period" data-id="${a.id}">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                          </button>
                          ${a.status !== 'Cancelled' && a.status !== 'Completed' ? `
                            <button class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-medium btn-cancel-alloc" title="Cancel Allocation" data-id="${a.id}" data-code="${a.allocationCode}" data-aid="${a.aidName}">
                              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  },

  attachEvents(currentUser, onRefresh) {
    const aids = Storage.getAcademicAids(true).filter(a => a.status === 'Active');
    const faculty = Storage.getFaculty(true).filter(f => f.status === 'Active');
    const depts = Storage.getDepartments();

    // Create New Allocation Wizard Modal
    document.getElementById('btn-create-allocation')?.addEventListener('click', () => {
      Modal.open({
        title: 'Create New Allocation',
        size: 'lg',
        content: `
          <form id="form-create-allocation" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Select Academic Aid *</label>
                <select id="new-alloc-aid" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="">-- Choose Academic Aid --</option>
                  ${aids.map(a => `
                    <option value="${a.id}">${a.name} (${a.aidCode} - ${a.departmentName})</option>
                  `).join('')}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Allocation Type *</label>
                <select id="new-alloc-type" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="Faculty">Faculty</option>
                  <option value="Department">Department</option>
                  <option value="Academic Office">Academic Office</option>
                  <option value="Examination Work">Examination Work</option>
                  <option value="Research Work">Research Work</option>
                  <option value="Administrative Work">Administrative Work</option>
                  <option value="Project">Project</option>
                  <option value="Event">Event</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Faculty Supervisor (if applicable)</label>
                <select id="new-alloc-faculty" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="">-- None / Direct Department --</option>
                  ${faculty.map(f => `
                    <option value="${f.id}">${f.name} (${f.departmentName})</option>
                  `).join('')}
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Host Department *</label>
                <select id="new-alloc-dept" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Start Date *</label>
                <input type="date" id="new-alloc-start" required value="${Calculations.getTodayDateString()}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">End Date *</label>
                <input type="date" id="new-alloc-end" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Expected Hours / Day</label>
                <input type="number" id="new-alloc-hours" min="1" max="8" value="4" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>

            <!-- Live Duration Preview Badge -->
            <div id="alloc-live-calc" class="p-3 bg-blue-50 rounded-lg border border-blue-200 text-xs text-blue-900 hidden font-medium">
              Duration calculation preview...
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Work Description & Scope *</label>
              <textarea id="new-alloc-desc" required rows="2" placeholder="e.g. Lab course assistance, grading records, research literature collation..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Administrative Remarks</label>
              <input type="text" id="new-alloc-remarks" placeholder="Optional notes or grant reference" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>
          </form>
        `,
        footer: `
          <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
          <button id="btn-submit-create-alloc" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Allocate Academic Aid</button>
        `
      });

      const startDateInput = document.getElementById('new-alloc-start');
      const endDateInput = document.getElementById('new-alloc-end');
      const liveCalcBox = document.getElementById('alloc-live-calc');

      // Auto set default end date to end of current month
      const today = new Date();
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      endDateInput.value = endOfMonth.toISOString().slice(0, 10);

      const updateLiveCalc = () => {
        const s = startDateInput.value;
        const e = endDateInput.value;
        if (s && e) {
          const days = Calculations.calculateAllocationDurationDays(s, e);
          if (days > 0) {
            liveCalcBox.classList.remove('hidden');
            liveCalcBox.innerHTML = `
              <strong>Calculated Duration:</strong> ${days} Days (${Calculations.formatDate(s)} to ${Calculations.formatDate(e)})
            `;
          } else {
            liveCalcBox.classList.remove('hidden');
            liveCalcBox.innerHTML = `<span class="text-rose-700 font-bold">Error: End date must be on or after Start date.</span>`;
          }
        }
      };

      startDateInput.addEventListener('change', updateLiveCalc);
      endDateInput.addEventListener('change', updateLiveCalc);
      updateLiveCalc();

      document.getElementById('btn-submit-create-alloc')?.addEventListener('click', () => {
        const form = document.getElementById('form-create-allocation');
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        const startDate = startDateInput.value;
        const endDate = endDateInput.value;

        const dateCheck = Validator.validateAllocationDates(startDate, endDate);
        if (!dateCheck.valid) {
          Toast.error(dateCheck.message);
          return;
        }

        const newAlloc = Storage.createAllocation({
          aidId: document.getElementById('new-alloc-aid').value,
          allocationType: document.getElementById('new-alloc-type').value,
          facultyId: document.getElementById('new-alloc-faculty').value || null,
          departmentId: document.getElementById('new-alloc-dept').value,
          startDate,
          endDate,
          expectedHoursPerDay: document.getElementById('new-alloc-hours').value,
          workDescription: document.getElementById('new-alloc-desc').value.trim(),
          remarks: document.getElementById('new-alloc-remarks').value.trim()
        }, currentUser);

        Modal.close();
        Toast.success(`Allocation created successfully for ${newAlloc.startDate} to ${newAlloc.endDate}!`);
        onRefresh();
      });
    });

    // Extend / Modify Allocation Period
    document.querySelectorAll('.btn-extend-alloc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const allocId = e.currentTarget.getAttribute('data-id');
        const alloc = Storage.getAllocationById(allocId);
        if (!alloc) return;

        Modal.open({
          title: `Extend / Modify Allocation Period — ${alloc.aidName}`,
          size: 'md',
          content: `
            <div class="space-y-4">
              <div class="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div class="font-bold text-slate-800">${alloc.aidName} (${alloc.aidCode})</div>
                <div class="text-slate-600">${alloc.supervisorDisplay} &bull; ${alloc.allocationType}</div>
                <div class="text-blue-700 font-semibold mt-1">Current Period: ${Calculations.formatDate(alloc.startDate)} to ${Calculations.formatDate(alloc.endDate)} (${alloc.totalDays} Days)</div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                  <input type="date" id="modify-start-date" value="${alloc.startDate}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">New End Date *</label>
                  <input type="date" id="modify-end-date" value="${alloc.endDate}" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Work Description</label>
                <textarea id="modify-desc" rows="2" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">${alloc.workDescription}</textarea>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Extension / Modification Reason</label>
                <input type="text" id="modify-reason" placeholder="e.g. Extended for lab exams continuation" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-submit-modify-alloc" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Update Allocation</button>
          `
        });

        document.getElementById('btn-submit-modify-alloc')?.addEventListener('click', () => {
          const newStart = document.getElementById('modify-start-date').value;
          const newEnd = document.getElementById('modify-end-date').value;
          const reason = document.getElementById('modify-reason').value.trim();

          const validation = Validator.validateAllocationDates(newStart, newEnd);
          if (!validation.valid) {
            Toast.error(validation.message);
            return;
          }

          Storage.modifyAllocation(allocId, {
            startDate: newStart,
            endDate: newEnd,
            workDescription: document.getElementById('modify-desc').value.trim(),
            remarks: (alloc.remarks ? alloc.remarks + ' | ' : '') + `Modified: ${reason || 'Period adjusted'}`
          }, currentUser);

          Modal.close();
          Toast.success(`Allocation updated successfully!`);
          onRefresh();
        });
      });
    });

    // Cancel Allocation
    document.querySelectorAll('.btn-cancel-alloc').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const aidName = e.currentTarget.getAttribute('data-aid');

        Modal.confirm({
          title: 'Cancel Allocation',
          message: `Are you sure you want to cancel the allocation for <strong>${aidName}</strong>? The record will be archived as Cancelled.`,
          confirmText: 'Cancel Allocation',
          confirmClass: 'bg-rose-600 hover:bg-rose-700 text-white',
          onConfirm: () => {
            Storage.cancelAllocation(id, 'Cancelled by Academic Office Administrator', currentUser);
            Toast.warning('Allocation cancelled.');
            onRefresh();
          }
        });
      });
    });

    // Search and filters
    const rows = document.querySelectorAll('.alloc-row');
    const searchInput = document.getElementById('search-allocations');
    const statusSelect = document.getElementById('filter-alloc-status');
    const typeSelect = document.getElementById('filter-alloc-type');

    const filterAllocations = () => {
      const q = searchInput.value.toLowerCase().trim();
      const st = statusSelect.value;
      const tp = typeSelect.value;

      rows.forEach(r => {
        const sData = r.getAttribute('data-search');
        const rStatus = r.getAttribute('data-status');
        const rType = r.getAttribute('data-type');

        const matchesQuery = !q || sData.includes(q);
        const matchesStatus = !st || rStatus === st;
        const matchesType = !tp || rType === tp;

        r.style.display = matchesQuery && matchesStatus && matchesType ? '' : 'none';
      });
    };

    searchInput?.addEventListener('input', filterAllocations);
    statusSelect?.addEventListener('change', filterAllocations);
    typeSelect?.addEventListener('change', filterAllocations);
  }
};
