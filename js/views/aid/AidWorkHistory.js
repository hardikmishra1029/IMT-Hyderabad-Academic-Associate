/**
 * AidWorkHistory.js - Academic Aid Personal Work Submissions History
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';

export const AidWorkHistory = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    const entries = Storage.getDailyWorkEntries(true).filter(e => e.aidId === aidId);
    const totalMinutes = entries.reduce((s, e) => s + (e.durationMinutes || 0), 0);
    const todayStr = Calculations.getTodayDateString();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Personal Log Archive
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">My Work Submission History</h2>
            <p class="text-sm text-slate-500 mt-1">Review all your submitted daily work logs, total hours, and supervisor remarks</p>
          </div>

          <div class="p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs text-purple-900 font-bold">
            Cumulative Total: ${Calculations.formatMinutes(totalMinutes, true)} (${entries.length} Logs)
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="relative flex-1">
            <input type="text" id="search-my-work" placeholder="Search your past work entries by keyword or category..." class="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <div class="flex items-center gap-2.5">
            <input type="date" id="filter-my-date" class="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
          </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Date</th>
                  <th class="py-3 px-4">Work Category</th>
                  <th class="py-3 px-4">Time Window</th>
                  <th class="py-3 px-4">Duration</th>
                  <th class="py-3 px-4">Work Done Description</th>
                  <th class="py-3 px-4">Supervisor Feedback</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${entries.map(e => {
                  const isCurrentDay = e.date === todayStr;
                  return `
                    <tr class="hover:bg-slate-50/80 transition-colors my-work-row" data-search="${(e.workType + ' ' + e.workDescription + ' ' + e.date).toLowerCase()}" data-date="${e.date}">
                      
                      <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">${Calculations.formatDate(e.date)}</td>

                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${
                          e.isTemporary ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'
                        }">
                          ${e.workType}
                        </span>
                      </td>

                      <td class="py-3.5 px-4 whitespace-nowrap font-medium text-slate-800">
                        ${Calculations.formatTime(e.startTime)} – ${Calculations.formatTime(e.endTime)}
                      </td>

                      <td class="py-3.5 px-4 whitespace-nowrap font-bold text-purple-700">
                        ${e.durationFormatted}
                      </td>

                      <td class="py-3.5 px-4 max-w-sm text-slate-700 leading-relaxed font-medium">
                        ${e.workDescription}
                      </td>

                      <td class="py-3.5 px-4 max-w-xs text-[11px] italic text-slate-600">
                        ${e.facultyRemarks || '<span class="text-slate-300">Pending review</span>'}
                      </td>

                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          e.status === 'Reviewed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }">
                          ${e.status}
                        </span>
                      </td>

                      <td class="py-3.5 px-4 text-right whitespace-nowrap">
                        ${isCurrentDay ? `
                          <button class="text-blue-600 hover:text-blue-800 font-bold btn-edit-today" data-id="${e.id}">
                            Edit (Today)
                          </button>
                        ` : `
                          <span class="text-[10px] text-slate-400">Locked</span>
                        `}
                      </td>
                    </tr>
                  `;
                }).join('')}

                ${entries.length === 0 ? `
                  <tr>
                    <td colspan="8" class="py-8 text-center text-slate-400 italic">
                      You haven't submitted any daily work entries yet.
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

  attachEvents(currentUser, onRefresh) {
    const rows = document.querySelectorAll('.my-work-row');
    const searchInput = document.getElementById('search-my-work');
    const dateInput = document.getElementById('filter-my-date');

    const filterRows = () => {
      const q = searchInput.value.toLowerCase().trim();
      const dt = dateInput.value;

      rows.forEach(r => {
        const s = r.getAttribute('data-search');
        const d = r.getAttribute('data-date');
        const mQ = !q || s.includes(q);
        const mD = !dt || d === dt;
        r.style.display = mQ && mD ? '' : 'none';
      });
    };

    searchInput?.addEventListener('input', filterRows);
    dateInput?.addEventListener('change', filterRows);

    // Edit today handler
    document.querySelectorAll('.btn-edit-today').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const entry = Storage.getDailyWorkEntryById(id);
        if (!entry) return;

        Modal.open({
          title: 'Edit Today\'s Work Entry',
          size: 'md',
          content: `
            <form id="form-edit-today-hist" class="space-y-3 text-xs">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-bold text-slate-700 mb-1">Start Time</label>
                  <input type="time" id="eh-start-time" value="${entry.startTime}" required class="w-full px-3 py-2 rounded-lg border border-slate-300">
                </div>
                <div>
                  <label class="block font-bold text-slate-700 mb-1">End Time</label>
                  <input type="time" id="eh-end-time" value="${entry.endTime}" required class="w-full px-3 py-2 rounded-lg border border-slate-300">
                </div>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Work Description *</label>
                <textarea id="eh-work-desc" rows="3" required class="w-full px-3 py-2 rounded-lg border border-slate-300">${entry.workDescription}</textarea>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Remarks</label>
                <input type="text" id="eh-work-remarks" value="${entry.remarks || ''}" class="w-full px-3 py-2 rounded-lg border border-slate-300">
              </div>
            </form>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-save-eh-entry" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Save</button>
          `
        });

        document.getElementById('btn-save-eh-entry')?.addEventListener('click', () => {
          const s = document.getElementById('eh-start-time').value;
          const e = document.getElementById('eh-end-time').value;
          const desc = document.getElementById('eh-work-desc').value.trim();
          const rem = document.getElementById('eh-work-remarks').value.trim();

          Storage.updateDailyWorkEntry(id, {
            startTime: s,
            endTime: e,
            workDescription: desc,
            remarks: rem
          }, currentUser);

          Modal.close();
          Toast.success('Work log updated.');
          onRefresh();
        });
      });
    });
  }
};
