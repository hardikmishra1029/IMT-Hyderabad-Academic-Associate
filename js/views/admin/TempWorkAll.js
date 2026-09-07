/**
 * TempWorkAll.js - Temporary / One-Day Work Assignments Administrative Monitor
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';

export const TempWorkAll = {
  render() {
    const tempAssignments = Storage.getTemporaryAssignments(true);

    return `
      <div class="space-y-6">
        
        <!-- Header & Core Architecture Banner -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-amber-600"></span> Non-Overwriting Assignment Isolation
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Temporary & One-Day Work Registry</h2>
            <p class="text-sm text-slate-500 mt-1">Audit temporary duties performed by Academic Aids outside their regular permanent supervisor</p>
          </div>
        </div>

        <!-- Architectural Policy Notice Banner -->
        <div class="bg-amber-50 border border-amber-200/80 rounded-2xl p-4.5 text-xs text-amber-900 flex items-start gap-3.5 shadow-2xs">
          <div class="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
            ⚡
          </div>
          <div class="leading-relaxed">
            <h4 class="font-bold text-amber-950 text-sm">ERP Policy: Permanent Allocation Protection</h4>
            <p class="mt-0.5 text-amber-900/90">
              When an Academic Aid performs temporary one-day work (e.g., helping Examination Cell for 3 hours), the system logs the activity independently and <strong>guarantees that their permanent allocation (e.g. to Prof. Arvind Sharma) is never overwritten or cancelled</strong>.
            </p>
          </div>
        </div>

        <!-- Temporary Work Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Date</th>
                  <th class="py-3 px-4">Academic Aid</th>
                  <th class="py-3 px-4">Permanent Supervisor</th>
                  <th class="py-3 px-4">Temporary Department / Cell</th>
                  <th class="py-3 px-4">Assigned By</th>
                  <th class="py-3 px-4">Time & Duration</th>
                  <th class="py-3 px-4">Purpose / Reason</th>
                  <th class="py-3 px-4">Duty Description</th>
                  <th class="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${tempAssignments.map(t => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    
                    <!-- Date -->
                    <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                      ${Calculations.formatDate(t.date)}
                    </td>

                    <!-- Aid -->
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-blue-900">${t.aidName}</div>
                      <div class="text-[10px] text-slate-400">${t.aidCode}</div>
                    </td>

                    <!-- Regular Supervisor (Preserved) -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <div class="font-medium text-slate-800">${t.regularSupervisor}</div>
                      <div class="text-[10px] text-emerald-700 font-bold">✓ Preserved (Intact)</div>
                    </td>

                    <!-- Temporary Deputed Department -->
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-amber-900">${t.departmentOrFaculty}</div>
                      <div class="text-[10px] text-amber-700 font-medium">${t.category}</div>
                    </td>

                    <!-- Assigned By -->
                    <td class="py-3.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                      ${t.assignedBy}
                    </td>

                    <!-- Time & Duration -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <div class="font-bold text-purple-700">${t.durationFormatted}</div>
                      <div class="text-[10px] text-slate-500">${Calculations.formatTime(t.startTime)} - ${Calculations.formatTime(t.endTime)}</div>
                    </td>

                    <!-- Reason -->
                    <td class="py-3.5 px-4 max-w-xs truncate" title="${t.reason}">
                      ${t.reason}
                    </td>

                    <!-- Description -->
                    <td class="py-3.5 px-4 max-w-xs truncate" title="${t.description}">
                      ${t.description}
                    </td>

                    <!-- Status Badge -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Temporary Duty
                      </span>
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

  attachEvents() {}
};
