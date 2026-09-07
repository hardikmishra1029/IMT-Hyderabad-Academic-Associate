/**
 * FacultyView.js - Faculty Master Database & Supervisor Monitoring
 */

import { Storage } from '../../db/storage.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';
import { Calculations } from '../../utils/calculations.js';

export const FacultyView = {
  render() {
    const facultyList = Storage.getFaculty(true);
    const depts = Storage.getDepartments();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Master Database
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Faculty Directory & Supervisors</h2>
            <p class="text-sm text-slate-500 mt-1">Manage faculty members, departments, and active Academic Aid allocations</p>
          </div>

          <div>
            <button id="btn-add-faculty" class="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
              Add Faculty Member
            </button>
          </div>
        </div>

        <!-- Filter & Search Bar -->
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="relative flex-1">
            <input type="text" id="search-faculty" placeholder="Search by faculty name, email, or code..." class="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <div class="flex items-center gap-2.5">
            <select id="filter-faculty-dept" class="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">All Departments</option>
              ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Faculty Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Faculty Code</th>
                  <th class="py-3 px-4">Faculty Name</th>
                  <th class="py-3 px-4">Designation</th>
                  <th class="py-3 px-4">Department</th>
                  <th class="py-3 px-4">Official Email</th>
                  <th class="py-3 px-4">Assigned Aids</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${facultyList.map(f => `
                  <tr class="hover:bg-slate-50/80 transition-colors faculty-row" data-name="${f.name.toLowerCase()}" data-code="${f.facultyCode.toLowerCase()}" data-email="${f.email.toLowerCase()}" data-dept="${f.departmentId}">
                    
                    <td class="py-3.5 px-4 font-bold text-slate-900">${f.facultyCode}</td>

                    <td class="py-3.5 px-4 font-bold text-blue-900">${f.name}</td>

                    <td class="py-3.5 px-4 font-medium text-slate-700">${f.designation}</td>

                    <td class="py-3.5 px-4 font-semibold text-slate-800">${f.departmentName}</td>

                    <td class="py-3.5 px-4 text-slate-600">${f.email}</td>

                    <!-- Assigned Aids Count Pill -->
                    <td class="py-3.5 px-4">
                      <button class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                        f.assignedAidsCount > 0 
                          ? 'bg-blue-100 text-blue-800 hover:bg-blue-200 cursor-pointer border border-blue-200' 
                          : 'bg-slate-100 text-slate-500'
                      } btn-view-assigned" data-id="${f.id}" data-name="${f.name}">
                        <span>${f.assignedAidsCount} ${f.assignedAidsCount === 1 ? 'Aid' : 'Aids'} Assigned</span>
                        ${f.assignedAidsCount > 0 ? `<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>` : ''}
                      </button>
                    </td>

                    <td class="py-3.5 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        f.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                      }">
                        ${f.status}
                      </span>
                    </td>

                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-medium btn-edit-faculty" title="Edit Faculty" data-id="${f.id}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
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

  attachEvents(currentUser, onRefresh) {
    const depts = Storage.getDepartments();

    // View Assigned Aids Modal
    document.querySelectorAll('.btn-view-assigned').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const facId = e.currentTarget.getAttribute('data-id');
        const facName = e.currentTarget.getAttribute('data-name');
        const allocations = Storage.getAllocations(true).filter(a => a.facultyId === facId && a.status === 'Active');

        Modal.open({
          title: `Academic Aids Assigned to ${facName}`,
          size: 'lg',
          content: allocations.length > 0 ? `
            <div class="space-y-3">
              ${allocations.map(a => `
                <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between gap-3">
                  <div>
                    <div class="font-bold text-slate-900 text-sm">${a.aidName} (${a.aidCode})</div>
                    <div class="text-slate-500 mt-0.5">${a.workDescription}</div>
                    <div class="text-blue-700 font-semibold mt-1">Period: ${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)} (${a.daysRemaining} days left)</div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full font-bold bg-blue-100 text-blue-800 text-[10px]">
                    ${a.allocationType}
                  </span>
                </div>
              `).join('')}
            </div>
          ` : `
            <p class="text-xs text-slate-500 italic py-4 text-center">No Academic Aids are currently allocated to this faculty member.</p>
          `,
          footer: `
            <button class="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg" onclick="window.Modal.close()">
              Close
            </button>
          `
        });
      });
    });

    // Add Faculty Modal
    document.getElementById('btn-add-faculty')?.addEventListener('click', () => {
      Modal.open({
        title: 'Add Faculty Member',
        size: 'md',
        content: `
          <form id="form-create-faculty" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Full Name & Title *</label>
              <input type="text" id="fac-name" required placeholder="e.g. Prof. Arvind Sharma" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
              <input type="text" id="fac-designation" required placeholder="e.g. Professor & Head of Department" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Department *</label>
                <select id="fac-dept" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  ${depts.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Faculty Code</label>
                <input type="text" id="fac-code" placeholder="Auto-generated if empty" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Official Email *</label>
                <input type="email" id="fac-email" required placeholder="arvind.sharma@apex.edu" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input type="tel" id="fac-phone" placeholder="+91 98201 11223" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>
            </div>
          </form>
        `,
        footer: `
          <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
          <button id="btn-submit-create-faculty" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Save Faculty</button>
        `
      });

      document.getElementById('btn-submit-create-faculty')?.addEventListener('click', () => {
        const form = document.getElementById('form-create-faculty');
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        const newFac = Storage.createFaculty({
          name: document.getElementById('fac-name').value.trim(),
          designation: document.getElementById('fac-designation').value.trim(),
          departmentId: document.getElementById('fac-dept').value,
          facultyCode: document.getElementById('fac-code').value.trim(),
          email: document.getElementById('fac-email').value.trim(),
          phone: document.getElementById('fac-phone').value.trim(),
          status: 'Active'
        }, currentUser);

        Modal.close();
        Toast.success(`Faculty member ${newFac.name} added successfully!`);
        onRefresh();
      });
    });

    // Edit Faculty Modal
    document.querySelectorAll('.btn-edit-faculty').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const fac = Storage.getFacultyById(id);
        if (!fac) return;

        Modal.open({
          title: `Edit Faculty — ${fac.name}`,
          size: 'md',
          content: `
            <form id="form-edit-faculty" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Full Name & Title *</label>
                <input type="text" id="edit-fac-name" required value="${fac.name}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                <input type="text" id="edit-fac-designation" required value="${fac.designation}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Department</label>
                  <select id="edit-fac-dept" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                    ${depts.map(d => `<option value="${d.id}" ${d.id === fac.departmentId ? 'selected' : ''}>${d.name}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select id="edit-fac-status" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                    <option value="Active" ${fac.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Inactive" ${fac.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input type="email" id="edit-fac-email" required value="${fac.email}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                  <input type="tel" id="edit-fac-phone" value="${fac.phone || ''}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                </div>
              </div>
            </form>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-submit-edit-faculty" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Save Changes</button>
          `
        });

        document.getElementById('btn-submit-edit-faculty')?.addEventListener('click', () => {
          Storage.updateFaculty(id, {
            name: document.getElementById('edit-fac-name').value.trim(),
            designation: document.getElementById('edit-fac-designation').value.trim(),
            departmentId: document.getElementById('edit-fac-dept').value,
            status: document.getElementById('edit-fac-status').value,
            email: document.getElementById('edit-fac-email').value.trim(),
            phone: document.getElementById('edit-fac-phone').value.trim()
          }, currentUser);

          Modal.close();
          Toast.success(`Faculty profile updated.`);
          onRefresh();
        });
      });
    });

    // Search and filter
    const rows = document.querySelectorAll('.faculty-row');
    const searchInput = document.getElementById('search-faculty');
    const deptSelect = document.getElementById('filter-faculty-dept');

    const filterFaculty = () => {
      const q = searchInput.value.toLowerCase().trim();
      const dept = deptSelect.value;

      rows.forEach(r => {
        const name = r.getAttribute('data-name');
        const code = r.getAttribute('data-code');
        const email = r.getAttribute('data-email');
        const rowDept = r.getAttribute('data-dept');

        const matchesQuery = !q || name.includes(q) || code.includes(q) || email.includes(q);
        const matchesDept = !dept || rowDept === dept;

        r.style.display = matchesQuery && matchesDept ? '' : 'none';
      });
    };

    searchInput?.addEventListener('input', filterFaculty);
    deptSelect?.addEventListener('change', filterFaculty);
  }
};
