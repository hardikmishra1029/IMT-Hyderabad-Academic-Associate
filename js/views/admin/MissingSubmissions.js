/**
 * MissingSubmissions.js - Missing Daily Submissions Tracker with Institutional Holiday Awareness
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Toast } from '../../components/Toast.js';

export const MissingSubmissions = {
  selectedDate: Calculations.getTodayDateString(),

  render() {
    const missingData = Storage.getMissingSubmissionsForDate(this.selectedDate);
    const dateFormatted = Calculations.formatDate(this.selectedDate);

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-rose-600"></span> Compliance & Attendance Monitoring
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Missing Daily Work Submissions</h2>
            <p class="text-sm text-slate-500 mt-1">Track Academic Aids who have not submitted daily work for <span class="font-bold text-slate-800">${dateFormatted}</span></p>
          </div>

          <!-- Date Selector -->
          <div class="flex items-center gap-2">
            <label for="missing-date-picker" class="text-xs font-bold text-slate-600">Target Date:</label>
            <input type="date" id="missing-date-picker" value="${this.selectedDate}" class="px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-2xs">
          </div>
        </div>

        <!-- Holiday / Weekend Alert Banner if applicable -->
        ${missingData.isNonWorkingDay ? `
          <div class="bg-blue-50 border border-blue-200 rounded-2xl p-5 text-xs text-blue-900 flex items-center gap-3.5 shadow-2xs">
            <div class="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0 font-bold text-base">
              📅
            </div>
            <div>
              <h4 class="font-bold text-sm text-blue-950">
                Non-Instructional / Non-Working Day Detected: ${missingData.holiday ? missingData.holiday.name : 'Weekend (Saturday/Sunday)'}
              </h4>
              <p class="mt-0.5 text-blue-800/90">
                Academic Aids are not required to submit daily entries on institutional holidays or weekends unless specifically deputed.
              </p>
            </div>
          </div>
        ` : ''}

        <!-- Status Summary Stats -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white p-4.5 rounded-xl border border-slate-200 shadow-2xs">
            <div class="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Active Aids</div>
            <div class="text-2xl font-black text-slate-900 mt-1">${missingData.totalActiveAids}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Eligible aids today</div>
          </div>

          <div class="bg-white p-4.5 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-2xs">
            <div class="text-xs font-bold text-emerald-700 uppercase tracking-wider">Submitted Work</div>
            <div class="text-2xl font-black text-emerald-700 mt-1">${missingData.submittedCount}</div>
            <div class="text-[11px] text-emerald-600 mt-0.5">Logs recorded</div>
          </div>

          <div class="bg-white p-4.5 rounded-xl border border-rose-200 bg-rose-50/20 shadow-2xs">
            <div class="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center justify-between">
              <span>Pending Submissions</span>
              <span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            </div>
            <div class="text-2xl font-black text-rose-700 mt-1">${missingData.missingCount}</div>
            <div class="text-[11px] text-rose-600 mt-0.5">0 hours logged for selected date</div>
          </div>
        </div>

        <!-- Pending Aids Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
            <div>
              <h3 class="text-base font-bold text-slate-900">Academic Aids with Pending Submissions</h3>
              <p class="text-xs text-slate-500 mt-0.5">Click "Send Reminder" to trigger an automated submission alert</p>
            </div>

            ${missingData.missingCount > 0 ? `
              <button id="btn-nudge-all" class="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                Send Reminder to All (${missingData.missingCount})
              </button>
            ` : ''}
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Aid Code</th>
                  <th class="py-3 px-4">Academic Aid Name</th>
                  <th class="py-3 px-4">Department</th>
                  <th class="py-3 px-4">Current Supervisor</th>
                  <th class="py-3 px-4">Contact Info</th>
                  <th class="py-3 px-4">Status Today</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${missingData.missingAids.length > 0 ? missingData.missingAids.map(a => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    
                    <td class="py-3.5 px-4 font-bold text-slate-900">${a.aidCode}</td>

                    <td class="py-3.5 px-4">
                      <div class="font-bold text-blue-900 text-sm">${a.aidName}</div>
                    </td>

                    <td class="py-3.5 px-4 font-medium text-slate-700">${a.department}</td>

                    <td class="py-3.5 px-4 font-semibold text-slate-800">${a.supervisor}</td>

                    <td class="py-3.5 px-4 text-[11px]">
                      <div>${a.email}</div>
                      <div class="text-slate-400">${a.phone || 'No phone'}</div>
                    </td>

                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                        <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Missing Log
                      </span>
                    </td>

                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold border border-rose-200 transition-colors btn-nudge-aid" data-name="${a.aidName}">
                        Send Reminder
                      </button>
                    </td>
                  </tr>
                `).join('') : `
                  <tr>
                    <td colspan="7" class="py-8 text-center text-slate-500 italic">
                      🎉 Excellent! All active Academic Aids have submitted their daily work for ${dateFormatted}.
                    </td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  },

  attachEvents(currentUser, onRefresh) {
    document.getElementById('missing-date-picker')?.addEventListener('change', (e) => {
      this.selectedDate = e.target.value;
      onRefresh();
    });

    document.querySelectorAll('.btn-nudge-aid').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const name = e.currentTarget.getAttribute('data-name');
        Toast.success(`Daily work submission reminder dispatched to ${name}!`);
      });
    });

    document.getElementById('btn-nudge-all')?.addEventListener('click', () => {
      Toast.success('Bulk reminder notifications dispatched to all pending Academic Aids!');
    });
  }
};
