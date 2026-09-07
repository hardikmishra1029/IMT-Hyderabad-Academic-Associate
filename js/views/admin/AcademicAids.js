/**
 * AcademicAids.js - Master Academic Aid Database & Management
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';
import { AidProfileDetail } from '../shared/AidProfileDetail.js';

export const AcademicAids = {
  render() {
    const aids = Storage.getAcademicAids(true);
    const depts = Storage.getDepartments();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Master Database
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Academic Aid Directory</h2>
            <p class="text-sm text-slate-500 mt-1">Manage academic aid profiles, employment details, status, and allocations</p>
          </div>

          <div class="flex items-center gap-3">
            <button id="btn-add-aid" class="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
              Register New Academic Aid
            </button>
          </div>
        </div>

        <!-- Filter & Search Bar -->
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="relative flex-1">
            <input type="text" id="search-aids" placeholder="Search by name, Aid ID, Employee ID, or email..." class="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <div class="flex items-center gap-2.5">
            <select id="filter-dept" class="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">All Departments</option>
              ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
            </select>

            <select id="filter-status" class="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <!-- Academic Aids Master Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Aid Code / ID</th>
                  <th class="py-3 px-4">Full Name</th>
                  <th class="py-3 px-4">Department</th>
                  <th class="py-3 px-4">Contact Details</th>
                  <th class="py-3 px-4">Current Supervisor</th>
                  <th class="py-3 px-4">Total Hours</th>
                  <th class="py-3 px-4">Date Joined</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody id="aids-table-body" class="divide-y divide-slate-100 text-slate-700">
                ${aids.map(aid => `
                  <tr class="hover:bg-slate-50/80 transition-colors aid-row" data-name="${aid.name.toLowerCase()}" data-code="${aid.aidCode.toLowerCase()}" data-empid="${aid.empId.toLowerCase()}" data-email="${aid.email.toLowerCase()}" data-dept="${aid.departmentId}" data-status="${aid.status}">
                    
                    <!-- Aid Code / Emp ID -->
                    <td class="py-3.5 px-4 font-bold text-slate-900">
                      <div>${aid.aidCode}</div>
                      <div class="text-[10px] font-medium text-slate-400">${aid.empId}</div>
                    </td>

                    <!-- Full Name -->
                    <td class="py-3.5 px-4">
                      <div class="flex items-center gap-2.5">
                        <div class="w-8 h-8 rounded-full bg-blue-900 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                          ${aid.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <button class="font-bold text-blue-700 hover:underline text-left btn-profile" data-id="${aid.id}">
                            ${aid.name}
                          </button>
                        </div>
                      </div>
                    </td>

                    <!-- Department -->
                    <td class="py-3.5 px-4 font-medium text-slate-700">${aid.departmentName}</td>

                    <!-- Contact -->
                    <td class="py-3.5 px-4 text-[11px]">
                      <div>${aid.email}</div>
                      <div class="text-slate-400">${aid.phone || 'No phone'}</div>
                    </td>

                    <!-- Current Supervisor -->
                    <td class="py-3.5 px-4">
                      <div class="font-semibold text-slate-900">${aid.currentSupervisor}</div>
                      ${aid.currentAllocation ? `
                        <div class="text-[10px] text-blue-600 font-medium">Until ${Calculations.formatDate(aid.currentAllocation.endDate)} (${aid.currentAllocation.daysRemaining}d left)</div>
                      ` : `
                        <div class="text-[10px] text-amber-600 font-medium">Unassigned</div>
                      `}
                    </td>

                    <!-- Total Hours Logged -->
                    <td class="py-3.5 px-4 font-bold text-purple-700">
                      ${Calculations.formatMinutes(aid.totalMinutesLogged)}
                    </td>

                    <!-- Date Joined -->
                    <td class="py-3.5 px-4 whitespace-nowrap text-slate-600">${Calculations.formatDate(aid.dateJoined)}</td>

                    <!-- Status -->
                    <td class="py-3.5 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        aid.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }">
                        ${aid.status}
                      </span>
                    </td>

                    <!-- Actions -->
                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <div class="inline-flex items-center gap-1.5">
                        <button class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 font-medium btn-profile" title="View Full Profile" data-id="${aid.id}">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                        </button>
                        <button class="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-medium btn-edit-aid" title="Edit Aid Details" data-id="${aid.id}">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                        </button>
                        <button class="p-1.5 rounded-lg ${aid.status === 'Active' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'} font-medium btn-toggle-status" title="${aid.status === 'Active' ? 'Deactivate Aid' : 'Activate Aid'}" data-id="${aid.id}" data-name="${aid.name}" data-status="${aid.status}">
                          ${aid.status === 'Active' ? `
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path></svg>
                          ` : `
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          `}
                        </button>
                      </div>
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

  attachEvents(currentUser, onRefresh) {
    const depts = Storage.getDepartments();

    // Profile View Handler
    document.querySelectorAll('.btn-profile').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const aid = Storage.getAcademicAidById(id);
        Modal.open({
          title: `Academic Aid Profile — ${aid.name}`,
          size: '2xl',
          content: AidProfileDetail.render(id),
          footer: `
            <button class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg" onclick="window.Modal.close()">
              Close Profile
            </button>
          `
        });
      });
    });

    // Add New Academic Aid Modal
    document.getElementById('btn-add-aid')?.addEventListener('click', () => {
      Modal.open({
        title: 'Register New Academic Aid',
        size: 'lg',
        content: `
          <form id="form-create-aid" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input type="text" id="aid-fullname" required placeholder="e.g. Hardik Patel" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Official Email *</label>
                <input type="email" id="aid-email" required placeholder="hardik.patel@apex.edu" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Academic Aid ID</label>
                <input type="text" id="aid-code" placeholder="Auto-generated if blank" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Employee / College ID</label>
                <input type="text" id="aid-empid" placeholder="e.g. EMP-AID-108" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input type="tel" id="aid-phone" placeholder="+91 98765 43210" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Department *</label>
                <select id="aid-department" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  ${depts.map(d => `<option value="${d.id}">${d.name} (${d.code})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Date Joined *</label>
                <input type="date" id="aid-datejoined" required value="${Calculations.getTodayDateString()}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Qualifications & Background</label>
              <input type="text" id="aid-qualifications" placeholder="e.g. B.Tech Computer Science, Data Structures TA" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Administrative Notes</label>
              <textarea id="aid-notes" rows="2" placeholder="Special requirements, skills, or remarks..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
            </div>
          </form>
        `,
        footer: `
          <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
          <button id="btn-submit-create-aid" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Register Aid</button>
        `
      });

      document.getElementById('btn-submit-create-aid')?.addEventListener('click', () => {
        const form = document.getElementById('form-create-aid');
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        const newAid = Storage.createAcademicAid({
          name: document.getElementById('aid-fullname').value.trim(),
          email: document.getElementById('aid-email').value.trim(),
          aidCode: document.getElementById('aid-code').value.trim(),
          empId: document.getElementById('aid-empid').value.trim(),
          phone: document.getElementById('aid-phone').value.trim(),
          departmentId: document.getElementById('aid-department').value,
          dateJoined: document.getElementById('aid-datejoined').value,
          qualifications: document.getElementById('aid-qualifications').value.trim(),
          notes: document.getElementById('aid-notes').value.trim(),
          status: 'Active'
        }, currentUser);

        Modal.close();
        Toast.success(`Academic Aid ${newAid.name} registered successfully with code ${newAid.aidCode}!`);
        onRefresh();
      });
    });

    // Edit Academic Aid
    document.querySelectorAll('.btn-edit-aid').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const aidId = e.currentTarget.getAttribute('data-id');
        const aid = Storage.getAcademicAidById(aidId);
        if (!aid) return;

        Modal.open({
          title: `Edit Academic Aid — ${aid.name}`,
          size: 'lg',
          content: `
            <form id="form-edit-aid" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input type="text" id="edit-aid-fullname" required value="${aid.name}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Official Email *</label>
                  <input type="email" id="edit-aid-email" required value="${aid.email}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Aid ID</label>
                  <input type="text" id="edit-aid-code" value="${aid.aidCode}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-100" readonly>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Employee ID</label>
                  <input type="text" id="edit-aid-empid" value="${aid.empId}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input type="tel" id="edit-aid-phone" value="${aid.phone || ''}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Department</label>
                  <select id="edit-aid-department" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                    ${depts.map(d => `<option value="${d.id}" ${d.id === aid.departmentId ? 'selected' : ''}>${d.name}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select id="edit-aid-status" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                    <option value="Active" ${aid.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Inactive" ${aid.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Date Joined</label>
                  <input type="date" id="edit-aid-datejoined" value="${aid.dateJoined}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Qualifications</label>
                <input type="text" id="edit-aid-qualifications" value="${aid.qualifications || ''}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Administrative Notes</label>
                <textarea id="edit-aid-notes" rows="2" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">${aid.notes || ''}</textarea>
              </div>
            </form>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-submit-edit-aid" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Save Changes</button>
          `
        });

        document.getElementById('btn-submit-edit-aid')?.addEventListener('click', () => {
          Storage.updateAcademicAid(aidId, {
            name: document.getElementById('edit-aid-fullname').value.trim(),
            email: document.getElementById('edit-aid-email').value.trim(),
            empId: document.getElementById('edit-aid-empid').value.trim(),
            phone: document.getElementById('edit-aid-phone').value.trim(),
            departmentId: document.getElementById('edit-aid-department').value,
            status: document.getElementById('edit-aid-status').value,
            dateJoined: document.getElementById('edit-aid-datejoined').value,
            qualifications: document.getElementById('edit-aid-qualifications').value.trim(),
            notes: document.getElementById('edit-aid-notes').value.trim()
          }, currentUser);

          Modal.close();
          Toast.success(`Academic Aid profile for ${aid.name} updated!`);
          onRefresh();
        });
      });
    });

    // Toggle Status (Activate / Deactivate)
    document.querySelectorAll('.btn-toggle-status').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const name = e.currentTarget.getAttribute('data-name');
        const currentStatus = e.currentTarget.getAttribute('data-status');
        const targetAction = currentStatus === 'Active' ? 'Deactivate' : 'Activate';

        Modal.confirm({
          title: `${targetAction} Academic Aid`,
          message: `Are you sure you want to ${targetAction.toLowerCase()} <strong>${name}</strong>? ${
            currentStatus === 'Active' ? 'This aid will no longer be eligible for new allocations.' : 'This aid will be re-enabled for allocations and daily tracking.'
          }`,
          confirmText: targetAction,
          confirmClass: currentStatus === 'Active' ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white',
          onConfirm: () => {
            Storage.toggleAidStatus(id, currentUser);
            Toast.info(`Status for ${name} changed.`);
            onRefresh();
          }
        });
      });
    });

    // Client-side table filter & search
    const rows = document.querySelectorAll('.aid-row');
    const searchInput = document.getElementById('search-aids');
    const deptSelect = document.getElementById('filter-dept');
    const statusSelect = document.getElementById('filter-status');

    const filterTable = () => {
      const q = searchInput.value.toLowerCase().trim();
      const dept = deptSelect.value;
      const status = statusSelect.value;

      rows.forEach(r => {
        const name = r.getAttribute('data-name');
        const code = r.getAttribute('data-code');
        const empid = r.getAttribute('data-empid');
        const email = r.getAttribute('data-email');
        const rowDept = r.getAttribute('data-dept');
        const rowStatus = r.getAttribute('data-status');

        const matchesQuery = !q || name.includes(q) || code.includes(q) || empid.includes(q) || email.includes(q);
        const matchesDept = !dept || rowDept === dept;
        const matchesStatus = !status || rowStatus === status;

        r.style.display = matchesQuery && matchesDept && matchesStatus ? '' : 'none';
      });
    };

    searchInput?.addEventListener('input', filterTable);
    deptSelect?.addEventListener('change', filterTable);
    statusSelect?.addEventListener('change', filterTable);
  }
};
