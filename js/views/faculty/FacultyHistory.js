/**
 * FacultyHistory.js - Faculty View: Historical Academic Aid Supervision Records
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';

export const FacultyHistory = {
  render(currentUser) {
    const facultyId = currentUser.linkedId || 'FAC-001';
    const stats = Storage.getFacultyDashboardStats(facultyId);

    const allAllocations = stats ? stats.allAllocations : [];

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-emerald-600"></span> Supervision Archive
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Supervisory Allocation History</h2>
            <p class="text-sm text-slate-500 mt-1">Complete historical record of all Academic Aids who have served under your department/lab</p>
          </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Allocation ID</th>
                  <th class="py-3 px-4">Academic Aid</th>
                  <th class="py-3 px-4">Allocation Type</th>
                  <th class="py-3 px-4">Allocation Period</th>
                  <th class="py-3 px-4">Total Days</th>
                  <th class="py-3 px-4">Work Description</th>
                  <th class="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${allAllocations.map(a => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="py-3.5 px-4 font-bold text-slate-900">${a.allocationCode}</td>
                    <td class="py-3.5 px-4 font-bold text-blue-900">${a.aidName} (${a.aidCode})</td>
                    <td class="py-3.5 px-4 font-medium text-slate-700">${a.allocationType}</td>
                    <td class="py-3.5 px-4 font-medium text-slate-800">${Calculations.formatDate(a.startDate)} – ${Calculations.formatDate(a.endDate)}</td>
                    <td class="py-3.5 px-4 font-bold text-slate-900">${a.totalDays} Days</td>
                    <td class="py-3.5 px-4 max-w-sm leading-relaxed">${a.workDescription}</td>
                    <td class="py-3.5 px-4">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        a.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                        a.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' :
                        'bg-slate-200 text-slate-700'
                      }">
                        ${a.status}
                      </span>
                    </td>
                  </tr>
                `).join('')}

                ${allAllocations.length === 0 ? `
                  <tr>
                    <td colspan="7" class="py-8 text-center text-slate-400 italic">
                      No past or active allocations recorded under your faculty profile.
                    </td>
                  </tr>
                ` : ''}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  },

  attachEvents() {}
};
