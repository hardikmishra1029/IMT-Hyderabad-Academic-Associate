/**
 * MyAcademicAids.js - Faculty View: Detailed Assigned Academic Aids
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { AidProfileDetail } from '../shared/AidProfileDetail.js';

export const MyAcademicAids = {
  render(currentUser) {
    const facultyId = currentUser.linkedId || 'FAC-001';
    const stats = Storage.getFacultyDashboardStats(facultyId);

    const activeAllocations = stats ? stats.activeAllocations : [];

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-emerald-600"></span> Faculty Supervision
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">My Assigned Academic Aids</h2>
            <p class="text-sm text-slate-500 mt-1">Review active Academic Aids working under your supervision, their period, and duty scopes</p>
          </div>
        </div>

        <!-- Aids Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${activeAllocations.map(a => {
            const aid = Storage.getAcademicAidById(a.aidId, true);
            const progressPct = a.totalDays > 0 ? Math.min(100, Math.round((a.daysCompleted / a.totalDays) * 100)) : 0;
            return `
              <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 flex flex-col justify-between hover:border-emerald-300 transition-all">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <div class="flex items-center gap-3">
                      <div class="w-11 h-11 rounded-xl bg-emerald-900 text-white font-black text-base flex items-center justify-center shadow-xs">
                        ${a.aidName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <h3 class="font-bold text-slate-900 text-base leading-tight">${a.aidName}</h3>
                        <p class="text-xs text-slate-400 font-mono">${a.aidCode} &bull; ${aid ? aid.departmentName : ''}</p>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      ${a.allocationType}
                    </span>
                  </div>

                  <div class="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/80 mb-4">
                    <span class="font-bold text-slate-700 block mb-0.5">Assigned Scope:</span>
                    ${a.workDescription}
                  </div>

                  <div class="space-y-2 text-xs">
                    <div class="flex justify-between text-slate-600">
                      <span>Allocation Period:</span>
                      <strong class="text-slate-900">${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)}</strong>
                    </div>

                    <div class="flex justify-between text-slate-600">
                      <span>Expected Daily Load:</span>
                      <strong class="text-slate-900">${a.expectedHoursPerDay || 4} Hours/day</strong>
                    </div>

                    <div class="flex justify-between text-[11px] font-semibold pt-1">
                      <span class="text-emerald-700 font-bold">${a.daysCompleted} days completed</span>
                      <span class="text-blue-700 font-bold">${a.daysRemaining} days remaining</span>
                    </div>

                    <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div class="bg-emerald-600 h-full rounded-full" style="width: ${progressPct}%"></div>
                    </div>
                  </div>
                </div>

                <div class="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                  <button class="flex-1 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl transition-colors btn-view-aid-modal" data-id="${a.aidId}">
                    View Full Profile & Timeline
                  </button>
                </div>
              </div>
            `;
          }).join('')}

          ${activeAllocations.length === 0 ? `
            <div class="col-span-3 p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400 italic">
              No Academic Aids are currently allocated to your supervision.
            </div>
          ` : ''}
        </div>

      </div>
    `;
  },

  attachEvents() {
    document.querySelectorAll('.btn-view-aid-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const aid = Storage.getAcademicAidById(id);
        Modal.open({
          title: `Academic Aid Profile — ${aid.name}`,
          size: '2xl',
          content: AidProfileDetail.render(id),
          footer: `
            <button class="px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg" onclick="window.Modal.close()">Close</button>
          `
        });
      });
    });
  }
};
