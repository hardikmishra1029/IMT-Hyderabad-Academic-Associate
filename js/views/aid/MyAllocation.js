/**
 * MyAllocation.js - Academic Aid Current Allocation Details View
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';

export const MyAllocation = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    const todayStr = Calculations.getTodayDateString();
    const aid = Storage.getAcademicAidById(aidId, true);
    const activeAlloc = Storage.getActiveAllocationForAid(aidId, todayStr);

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Official Assignment Status
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">My Active Allocation</h2>
            <p class="text-sm text-slate-500 mt-1">Review your current institutional placement, tenure duration, and supervisor</p>
          </div>
        </div>

        ${activeAlloc ? `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
            
            <!-- Banner -->
            <div class="p-4.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span class="text-xs font-bold text-blue-700 uppercase tracking-wider">Active Assignment</span>
                <h3 class="text-lg font-black text-slate-900 mt-0.5">
                  Assigned to <span class="text-blue-800">${activeAlloc.supervisorDisplay}</span>
                </h3>
                <p class="text-xs text-slate-600 font-medium mt-0.5">
                  From <strong>${Calculations.formatDate(activeAlloc.startDate)}</strong> to <strong>${Calculations.formatDate(activeAlloc.endDate)}</strong>
                </p>
              </div>

              <span class="px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-600 text-white shadow-xs">
                ${activeAlloc.allocationType}
              </span>
            </div>

            <!-- Key Metrics Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span class="text-slate-400 font-bold uppercase block mb-1">Total Duration</span>
                <div class="text-xl font-black text-slate-900">${activeAlloc.totalDays} Days</div>
                <span class="text-[11px] text-slate-500 mt-0.5 block">${Calculations.formatDate(activeAlloc.startDate)} – ${Calculations.formatDate(activeAlloc.endDate)}</span>
              </div>

              <div class="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 text-xs">
                <span class="text-emerald-700 font-bold uppercase block mb-1">Days Completed</span>
                <div class="text-xl font-black text-emerald-800">${activeAlloc.daysCompleted} Days</div>
                <span class="text-[11px] text-emerald-600 mt-0.5 block">Active since ${Calculations.formatDate(activeAlloc.startDate)}</span>
              </div>

              <div class="p-4 bg-blue-50/50 rounded-xl border border-blue-200 text-xs">
                <span class="text-blue-700 font-bold uppercase block mb-1">Days Remaining</span>
                <div class="text-xl font-black text-blue-800">${activeAlloc.daysRemaining} Days</div>
                <span class="text-[11px] text-blue-600 mt-0.5 block">Ending on ${Calculations.formatDate(activeAlloc.endDate)}</span>
              </div>

              <div class="p-4 bg-purple-50/50 rounded-xl border border-purple-200 text-xs">
                <span class="text-purple-700 font-bold uppercase block mb-1">Expected Load</span>
                <div class="text-xl font-black text-purple-800">${activeAlloc.expectedHoursPerDay || 4} Hours/day</div>
                <span class="text-[11px] text-purple-600 mt-0.5 block">Monsoon Academic Session</span>
              </div>
            </div>

            <!-- Progress Bar -->
            <div class="space-y-2">
              <div class="flex justify-between text-xs font-bold">
                <span class="text-emerald-700">${Math.min(100, Math.round((activeAlloc.daysCompleted / activeAlloc.totalDays) * 100))}% Completed</span>
                <span class="text-slate-500">${activeAlloc.daysRemaining} Days Remaining</span>
              </div>
              <div class="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div class="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full" style="width: ${Math.min(100, Math.round((activeAlloc.daysCompleted / activeAlloc.totalDays) * 100))}%"></div>
              </div>
            </div>

            <!-- Detailed Description & Guidelines -->
            <div class="space-y-3 pt-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">Scope of Work & Assigned Responsibilities</h4>
              <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed font-medium">
                ${activeAlloc.workDescription}
              </div>
            </div>

            ${activeAlloc.remarks ? `
              <div class="space-y-1 text-xs">
                <span class="font-bold text-slate-500 uppercase tracking-wider text-[11px]">Administrative Remarks:</span>
                <div class="text-slate-600 italic">${activeAlloc.remarks}</div>
              </div>
            ` : ''}

          </div>
        ` : `
          <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 italic">
            You do not have an active regular allocation at this moment.
          </div>
        `}

      </div>
    `;
  },

  attachEvents() {}
};
