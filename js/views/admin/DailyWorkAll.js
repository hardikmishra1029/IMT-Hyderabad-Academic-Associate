/**
 * DailyWorkAll.js - Global College Daily Work Log Explorer
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';
import { ExportUtils } from '../../utils/exportUtils.js';

export const DailyWorkAll = {
  render() {
    const entries = Storage.getDailyWorkEntries(true);
    const aids = Storage.getAcademicAids(true);
    const faculty = Storage.getFaculty(true);
    const depts = Storage.getDepartments();

    const totalMinutes = entries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Institutional Work Tracker
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Daily Work Logs Explorer</h2>
            <p class="text-sm text-slate-500 mt-1">Comprehensive repository of all daily work logged by Academic Aids across departments</p>
          </div>

          <div class="flex items-center gap-2.5">
            <button id="btn-export-daily-csv" class="inline-flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 transition-all">
              <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Export CSV
            </button>
            <button id="btn-export-daily-pdf" class="inline-flex items-center gap-2 px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
              Export PDF
            </button>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Academic Aid</label>
              <select id="filter-work-aid" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Academic Aids</option>
                ${aids.map(a => `<option value="${a.id}">${a.name}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Faculty Supervisor</label>
              <select id="filter-work-faculty" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Supervisors</option>
                ${faculty.map(f => `<option value="${f.id}">${f.name}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Work Type</label>
              <select id="filter-work-type" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Categories</option>
                <option value="Regular Assigned Work">Regular Assigned Work</option>
                <option value="Faculty Work">Faculty Work</option>
                <option value="Department Work">Department Work</option>
                <option value="Examination Work">Examination Work</option>
                <option value="Research Work">Research Work</option>
                <option value="Administrative Work">Administrative Work</option>
                <option value="Event Work">Event Work</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Date</label>
              <input type="date" id="filter-work-date" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Temporary Only?</label>
              <select id="filter-work-temp" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Entries</option>
                <option value="true">Temporary Work Only</option>
                <option value="false">Regular Allocation Only</option>
              </select>
            </div>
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
                  <th class="py-3 px-4">Supervisor / Dept</th>
                  <th class="py-3 px-4">Work Performed Description</th>
                  <th class="py-3 px-4">Faculty Remarks</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${entries.map(e => `
                  <tr class="hover:bg-slate-50/80 transition-colors work-row" data-aid="${e.aidId}" data-faculty="${e.facultyId || ''}" data-type="${e.workType}" data-date="${e.date}" data-temp="${e.isTemporary}">
                    
                    <!-- Date -->
                    <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                      ${Calculations.formatDate(e.date)}
                    </td>

                    <!-- Aid -->
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-blue-900">${e.aidName}</div>
                      <div class="text-[10px] text-slate-400">${e.aidCode}</div>
                    </td>

                    <!-- Work Type -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        e.isTemporary ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }">
                        ${e.isTemporary ? '⚡ ' : ''}${e.workType}
                      </span>
                    </td>

                    <!-- Time Window -->
                    <td class="py-3.5 px-4 whitespace-nowrap font-medium text-slate-800">
                      ${Calculations.formatTime(e.startTime)} – ${Calculations.formatTime(e.endTime)}
                    </td>

                    <!-- Duration -->
                    <td class="py-3.5 px-4 whitespace-nowrap font-bold text-purple-700">
                      ${e.durationFormatted}
                    </td>

                    <!-- Supervisor / Dept -->
                    <td class="py-3.5 px-4">
                      <div class="font-semibold text-slate-800">${e.facultyName}</div>
                      <div class="text-[10px] text-slate-500">${e.departmentName}</div>
                    </td>

                    <!-- Description -->
                    <td class="py-3.5 px-4 max-w-sm truncate" title="${e.workDescription}">
                      ${e.workDescription}
                    </td>

                    <!-- Faculty Remarks -->
                    <td class="py-3.5 px-4 text-slate-500 text-[11px] italic max-w-xs truncate">
                      ${e.facultyRemarks || '<span class="text-slate-300">Pending review</span>'}
                    </td>

                    <!-- Actions -->
                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 font-medium btn-view-entry-detail" title="View Full Details" data-id="${e.id}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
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
    // View Entry Detail
    document.querySelectorAll('.btn-view-entry-detail').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const entry = Storage.getDailyWorkEntryById(id);
        if (!entry) return;

        Modal.open({
          title: `Daily Work Entry Details — ${Calculations.formatDate(entry.date)}`,
          size: 'md',
          content: `
            <div class="space-y-3.5 text-xs">
              <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div class="font-bold text-slate-900 text-sm">${entry.aidName} (${entry.aidCode})</div>
                <div class="text-slate-500 mt-0.5">Supervisor: ${entry.facultyName} &bull; Dept: ${entry.departmentName}</div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="p-2.5 bg-blue-50/60 rounded-lg border border-blue-100">
                  <div class="text-[10px] text-blue-700 font-bold uppercase">Time Log</div>
                  <div class="font-bold text-slate-800 text-sm mt-0.5">${Calculations.formatTime(entry.startTime)} – ${Calculations.formatTime(entry.endTime)}</div>
                </div>
                <div class="p-2.5 bg-purple-50/60 rounded-lg border border-purple-100">
                  <div class="text-[10px] text-purple-700 font-bold uppercase">Total Duration</div>
                  <div class="font-bold text-purple-800 text-sm mt-0.5">${entry.durationFormatted}</div>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-slate-500 uppercase mb-1">Work Done Today</label>
                <div class="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800 leading-relaxed font-medium">
                  ${entry.workDescription}
                </div>
              </div>

              ${entry.remarks ? `
                <div>
                  <label class="block text-[11px] font-bold text-slate-500 uppercase mb-1">Aid Remarks</label>
                  <div class="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700">
                    ${entry.remarks}
                  </div>
                </div>
              ` : ''}

              <div>
                <label class="block text-[11px] font-bold text-slate-500 uppercase mb-1">Faculty Supervisory Remarks</label>
                <div class="p-2.5 ${entry.facultyRemarks ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-400 italic'} rounded-lg border">
                  ${entry.facultyRemarks || 'No supervisor remarks added yet.'}
                </div>
              </div>
            </div>
          `,
          footer: `
            <button class="px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg" onclick="window.Modal.close()">Close</button>
          `
        });
      });
    });

    // CSV & PDF Export handlers
    document.getElementById('btn-export-daily-csv')?.addEventListener('click', () => {
      const entries = Storage.getDailyWorkEntries(true);
      const exportHeaders = {
        date: 'Date',
        aidName: 'Academic Aid Name',
        aidCode: 'Aid Code',
        departmentName: 'Department',
        facultyName: 'Supervisor',
        workType: 'Work Category',
        startTime: 'Start Time',
        endTime: 'End Time',
        durationFormatted: 'Duration',
        workDescription: 'Work Description',
        facultyRemarks: 'Faculty Remarks'
      };
      ExportUtils.exportToCSV('College_Academic_Aid_Daily_Work_Logs', entries, exportHeaders);
    });

    document.getElementById('btn-export-daily-pdf')?.addEventListener('click', () => {
      const entries = Storage.getDailyWorkEntries(true);
      const exportHeaders = {
        date: 'Date',
        aidName: 'Academic Aid',
        departmentName: 'Department',
        workType: 'Category',
        startTime: 'Start',
        endTime: 'End',
        durationShort: 'Duration',
        workDescription: 'Work Description'
      };
      ExportUtils.exportToPDF(
        'Academic Aid Daily Work Logs Summary',
        'Official Institutional Daily Work Submission Archive',
        entries,
        exportHeaders,
        { 'Total Entries': entries.length, 'Generated By': currentUser.name }
      );
    });

    // Filtering logic
    const rows = document.querySelectorAll('.work-row');
    const aidSelect = document.getElementById('filter-work-aid');
    const facSelect = document.getElementById('filter-work-faculty');
    const typeSelect = document.getElementById('filter-work-type');
    const dateInput = document.getElementById('filter-work-date');
    const tempSelect = document.getElementById('filter-work-temp');

    const filterEntries = () => {
      const aidVal = aidSelect.value;
      const facVal = facSelect.value;
      const typeVal = typeSelect.value;
      const dateVal = dateInput.value;
      const tempVal = tempSelect.value;

      rows.forEach(r => {
        const rAid = r.getAttribute('data-aid');
        const rFac = r.getAttribute('data-faculty');
        const rType = r.getAttribute('data-type');
        const rDate = r.getAttribute('data-date');
        const rTemp = r.getAttribute('data-temp');

        const mAid = !aidVal || rAid === aidVal;
        const mFac = !facVal || rFac === facVal;
        const mType = !typeVal || rType === typeVal;
        const mDate = !dateVal || rDate === dateVal;
        const mTemp = !tempVal || rTemp === tempVal;

        r.style.display = mAid && mFac && mType && mDate && mTemp ? '' : 'none';
      });
    };

    [aidSelect, facSelect, typeSelect, dateInput, tempSelect].forEach(el => {
      el?.addEventListener('change', filterEntries);
    });
  }
};
