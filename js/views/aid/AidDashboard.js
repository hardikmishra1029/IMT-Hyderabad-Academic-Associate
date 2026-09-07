/**
 * AidDashboard.js - Academic Aid Main Dashboard & Status Overview
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';

export const AidDashboard = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    const stats = Storage.getAidDashboardStats(aidId);

    if (!stats || !stats.aid) {
      return `
        <div class="p-8 bg-white rounded-2xl border border-slate-200 text-center">
          <h3 class="text-base font-bold text-slate-800">Academic Aid Profile Not Linked</h3>
          <p class="text-xs text-slate-500 mt-1">Please select an Academic Aid profile from the persona switcher in the top bar.</p>
        </div>
      `;
    }

    const { aid, currentAllocation, hasSubmittedToday, todayHoursFormatted, todayMinutes, todayEntries, totalHoursAllTimeFormatted, recentEntries } = stats;

    return `
      <div class="space-y-6">
        
        <!-- Welcome Card -->
        <div class="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-white/10 ring-2 ring-white/20 text-white flex items-center justify-center font-black text-xl shadow-inner">
              ${aid.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div class="text-xs font-bold text-blue-300 uppercase tracking-wider mb-0.5">Academic Aid Workspace</div>
              <h2 class="text-2xl font-black tracking-tight">Welcome, ${aid.name}</h2>
              <p class="text-xs text-blue-200 mt-0.5">${aid.aidCode} &bull; ${aid.departmentName}</p>
            </div>
          </div>

          <!-- Today's Status Pill -->
          <div class="flex items-center gap-3 bg-white/10 backdrop-blur-xs p-3.5 rounded-xl border border-white/10">
            <div class="text-center px-3 border-r border-white/10">
              <div class="text-xs font-bold ${hasSubmittedToday ? 'text-emerald-300' : 'text-amber-300'} uppercase">
                ${hasSubmittedToday ? '✓ Work Submitted' : '⏳ Pending Log'}
              </div>
              <div class="text-[11px] text-blue-200 mt-0.5">Today's Status</div>
            </div>
            <div class="text-center px-3">
              <div class="text-lg font-black text-white">${todayHoursFormatted}</div>
              <div class="text-[10px] text-blue-200 uppercase font-semibold">Hours Today</div>
            </div>
          </div>
        </div>

        <!-- Current Allocation Card -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6">
          <div class="flex items-center justify-between gap-2 mb-4">
            <div class="flex items-center gap-2.5">
              <span class="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
              <h3 class="text-base font-bold text-slate-900">Current Regular Allocation</h3>
            </div>
            ${currentAllocation ? `
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                ${currentAllocation.allocationType}
              </span>
            ` : `
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                Unassigned
              </span>
            `}
          </div>

          ${currentAllocation ? `
            <div class="space-y-4">
              <div class="p-4 bg-slate-50 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div>
                  <span class="text-slate-400 block text-[11px] uppercase font-bold">Faculty / Supervisor</span>
                  <strong class="text-slate-900 text-sm mt-0.5 block">${currentAllocation.facultyName !== 'N/A' ? currentAllocation.facultyName : 'Direct Department Office'}</strong>
                </div>

                <div>
                  <span class="text-slate-400 block text-[11px] uppercase font-bold">Department</span>
                  <strong class="text-slate-900 text-sm mt-0.5 block">${currentAllocation.departmentName}</strong>
                </div>

                <div>
                  <span class="text-slate-400 block text-[11px] uppercase font-bold">Allocation Period</span>
                  <strong class="text-slate-900 text-sm mt-0.5 block">${Calculations.formatDate(currentAllocation.startDate)} to ${Calculations.formatDate(currentAllocation.endDate)}</strong>
                </div>

                <div>
                  <span class="text-slate-400 block text-[11px] uppercase font-bold">Expected Daily Hours</span>
                  <strong class="text-slate-900 text-sm mt-0.5 block">${currentAllocation.expectedHoursPerDay || 4} Hours / day</strong>
                </div>
              </div>

              <div class="text-xs text-slate-700 bg-blue-50/50 p-3.5 rounded-xl border border-blue-100">
                <span class="font-bold text-blue-900 block mb-1">Work Assigned:</span>
                ${currentAllocation.workDescription}
              </div>

              <!-- Days Completed vs Remaining Progress -->
              <div class="pt-2">
                <div class="flex justify-between text-xs font-semibold mb-1.5">
                  <span class="text-emerald-700">Days Completed: <strong>${currentAllocation.daysCompleted} Days</strong></span>
                  <span class="text-blue-700">Days Remaining: <strong>${currentAllocation.daysRemaining} Days</strong></span>
                  <span class="text-slate-500">Total Duration: ${currentAllocation.totalDays} Days</span>
                </div>
                <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div class="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full" style="width: ${Math.min(100, Math.round((currentAllocation.daysCompleted / currentAllocation.totalDays) * 100))}%"></div>
                </div>
              </div>
            </div>
          ` : `
            <div class="p-6 text-center text-slate-500 text-xs italic bg-slate-50 rounded-xl">
              You are not currently allocated to any faculty or department. Please contact the Academic Office for allocation.
            </div>
          `}
        </div>

        <!-- 4 Quick Actions -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <a href="#aid/today-work" class="p-5 bg-white hover:bg-blue-50/60 rounded-2xl border border-slate-200 hover:border-blue-300 shadow-2xs transition-all group flex flex-col justify-between">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
              </div>
              <h4 class="font-bold text-slate-900 text-sm">Add Today's Work</h4>
            </div>
            <p class="text-xs text-slate-500">Log regular activities, times and descriptions for today</p>
          </a>

          <a href="#aid/temp-work" class="p-5 bg-white hover:bg-amber-50/60 rounded-2xl border border-slate-200 hover:border-amber-300 shadow-2xs transition-all group flex flex-col justify-between">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h4 class="font-bold text-slate-900 text-sm">Add Temporary Work</h4>
            </div>
            <p class="text-xs text-slate-500">Log one-day work without altering your regular allocation</p>
          </a>

          <a href="#aid/work-history" class="p-5 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-2xs transition-all group flex flex-col justify-between">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
              </div>
              <h4 class="font-bold text-slate-900 text-sm">View Work History</h4>
            </div>
            <p class="text-xs text-slate-500">Review past submissions, durations, and supervisor remarks</p>
          </a>

          <a href="#aid/allocation-history" class="p-5 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-2xs transition-all group flex flex-col justify-between">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              </div>
              <h4 class="font-bold text-slate-900 text-sm">Allocation History</h4>
            </div>
            <p class="text-xs text-slate-500">Explore your chronological tenure history & past supervisors</p>
          </a>

        </div>

        <!-- Today's Logged Activities Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
            <div>
              <h3 class="text-base font-bold text-slate-900">Today's Work Log (${Calculations.formatDate(Calculations.getTodayDateString())})</h3>
              <p class="text-xs text-slate-500 mt-0.5">Total logged today: <strong class="text-purple-700 font-bold">${todayHoursFormatted}</strong></p>
            </div>
            <a href="#aid/today-work" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors">
              + Add Another Activity Today
            </a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Work Category</th>
                  <th class="py-3 px-4">Time Window</th>
                  <th class="py-3 px-4">Duration</th>
                  <th class="py-3 px-4">Work Done Description</th>
                  <th class="py-3 px-4">Remarks</th>
                  <th class="py-3 px-4">Supervisor Feedback</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${todayEntries.map(e => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        e.isTemporary ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'
                      }">
                        ${e.workType}
                      </span>
                    </td>
                    <td class="py-3.5 px-4 font-semibold whitespace-nowrap text-slate-800">
                      ${Calculations.formatTime(e.startTime)} – ${Calculations.formatTime(e.endTime)}
                    </td>
                    <td class="py-3.5 px-4 font-bold text-purple-700 whitespace-nowrap">
                      ${e.durationFormatted}
                    </td>
                    <td class="py-3.5 px-4 max-w-sm text-slate-700 leading-relaxed font-medium">
                      ${e.workDescription}
                    </td>
                    <td class="py-3.5 px-4 max-w-xs text-slate-500 text-[11px]">
                      ${e.remarks || '-'}
                    </td>
                    <td class="py-3.5 px-4 max-w-xs text-slate-600 text-[11px] italic">
                      ${e.facultyRemarks || '<span class="text-slate-300">Pending</span>'}
                    </td>
                  </tr>
                `).join('')}

                ${todayEntries.length === 0 ? `
                  <tr>
                    <td colspan="6" class="py-8 text-center text-slate-400 italic">
                      You haven't logged any work for today yet. Click "Add Today's Work" above to submit your daily activities.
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
