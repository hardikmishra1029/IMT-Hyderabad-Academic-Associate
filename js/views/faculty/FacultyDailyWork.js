/**
 * FacultyDailyWork.js - Faculty Daily Work Submissions Review & Remarks Panel
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';

export const FacultyDailyWork = {
  render(currentUser) {
    const facultyId = currentUser.linkedId || 'FAC-001';
    const stats = Storage.getFacultyDashboardStats(facultyId);

    const entries = stats ? stats.recentEntries : [];

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-emerald-600"></span> Supervisory Work Approval
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Daily Work Logs & Remarks</h2>
            <p class="text-sm text-slate-500 mt-1">Review work done by your assigned Academic Aids and add feedback/remarks</p>
          </div>
        </div>

        <!-- Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Date</th>
                  <th class="py-3 px-4">Academic Aid</th>
                  <th class="py-3 px-4">Work Category</th>
                  <th class="py-3 px-4">Time Window</th>
                  <th class="py-3 px-4">Duration</th>
                  <th class="py-3 px-4">Work Performed Description</th>
                  <th class="py-3 px-4">Supervisory Remarks</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${entries.map(e => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    
                    <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">${Calculations.formatDate(e.date)}</td>

                    <td class="py-3.5 px-4">
                      <div class="font-bold text-blue-900">${e.aidName}</div>
                      <div class="text-[10px] text-slate-400">${e.aidCode}</div>
                    </td>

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
                      ${e.facultyRemarks || '<span class="text-amber-600 font-semibold not-italic bg-amber-50 px-2 py-0.5 rounded">Pending Remarks</span>'}
                    </td>

                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        e.status === 'Reviewed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }">
                        ${e.status}
                      </span>
                    </td>

                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-colors btn-add-remarks" data-id="${e.id}" data-aid="${e.aidName}" data-date="${e.date}" data-remarks="${(e.facultyRemarks || '').replace(/"/g, '&quot;')}">
                        ${e.facultyRemarks ? 'Edit Remarks' : 'Add Remarks'}
                      </button>
                    </td>
                  </tr>
                `).join('')}

                ${entries.length === 0 ? `
                  <tr>
                    <td colspan="9" class="py-8 text-center text-slate-400 italic">
                      No daily work submissions found for your assigned Academic Aids.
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
    document.querySelectorAll('.btn-add-remarks').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const aidName = e.currentTarget.getAttribute('data-aid');
        const date = e.currentTarget.getAttribute('data-date');
        const existingRemarks = e.currentTarget.getAttribute('data-remarks') || '';

        Modal.open({
          title: `Supervisory Feedback & Remarks — ${aidName}`,
          size: 'md',
          content: `
            <div class="space-y-3">
              <p class="text-xs text-slate-600">
                Log supervisory acknowledgement and feedback for work submitted on <strong>${Calculations.formatDate(date)}</strong>.
              </p>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Supervisor Remarks *</label>
                <textarea id="faculty-remarks-text" rows="3" required placeholder="e.g. Lab tasks verified. Satisfactory work." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none">${existingRemarks}</textarea>
              </div>
            </div>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-submit-fac-remarks" class="px-4.5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs">Submit Remarks</button>
          `
        });

        document.getElementById('btn-submit-fac-remarks')?.addEventListener('click', () => {
          const text = document.getElementById('faculty-remarks-text').value.trim();
          if (!text) {
            Toast.error('Please enter supervisory remarks.');
            return;
          }

          Storage.updateDailyWorkEntry(id, {
            facultyRemarks: text,
            status: 'Reviewed'
          }, currentUser);

          Modal.close();
          Toast.success('Supervisory remarks recorded successfully!');
          onRefresh();
        });
      });
    });
  }
};
