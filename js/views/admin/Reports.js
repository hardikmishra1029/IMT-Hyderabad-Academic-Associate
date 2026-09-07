/**
 * Reports.js - Comprehensive College ERP Reporting Center & Multi-format Export Engine
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { ExportUtils } from '../../utils/exportUtils.js';
import { Toast } from '../../components/Toast.js';

export const Reports = {
  activeReportType: 'daily',
  filters: {
    startDate: '',
    endDate: '',
    aidId: '',
    facultyId: '',
    deptId: '',
    workType: '',
    tempOnly: ''
  },

  render() {
    const aids = Storage.getAcademicAids(true);
    const faculty = Storage.getFaculty(true);
    const depts = Storage.getDepartments();

    // Default dates if empty
    if (!this.filters.startDate) {
      const d = new Date();
      d.setDate(1); // 1st of current month
      this.filters.startDate = d.toISOString().slice(0, 10);
    }
    if (!this.filters.endDate) {
      this.filters.endDate = Calculations.getTodayDateString();
    }

    const reportData = this.generateReportData();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Institutional Analytics & Exports
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Academic Aid ERP Reports Center</h2>
            <p class="text-sm text-slate-500 mt-1">Generate filtered audit reports, utilization metrics, and official college records</p>
          </div>

          <!-- Export Action Buttons -->
          <div class="flex flex-wrap items-center gap-2.5">
            <button id="btn-export-csv" class="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 transition-all">
              <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Export CSV
            </button>

            <button id="btn-export-xlsx" class="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              Export Excel (.xlsx)
            </button>

            <button id="btn-export-pdf" class="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
              Official College PDF
            </button>
          </div>
        </div>

        <!-- Report Type Tabs -->
        <div class="bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs overflow-x-auto">
          <div class="flex items-center gap-1.5 min-w-max">
            ${[
              { id: 'daily', label: 'Daily Work Report' },
              { id: 'weekly', label: 'Weekly Summary' },
              { id: 'monthly', label: 'Monthly Utilization' },
              { id: 'aid-wise', label: 'Academic Aid-wise' },
              { id: 'faculty-wise', label: 'Faculty Supervisor-wise' },
              { id: 'dept-wise', label: 'Department-wise' },
              { id: 'allocation-hist', label: 'Allocation History' },
              { id: 'temp-work', label: 'Temporary Duties' },
              { id: 'missing-report', label: 'Missing Submissions' }
            ].map(tab => `
              <button class="px-3.5 py-2 rounded-xl text-xs font-bold transition-all btn-report-tab ${
                this.activeReportType === tab.id 
                  ? 'bg-blue-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:bg-slate-100'
              }" data-type="${tab.id}">
                ${tab.label}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Filter Controls -->
        <div class="bg-white p-4.5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Report Filter Parameters</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">From Date</label>
              <input type="date" id="rep-start-date" value="${this.filters.startDate}" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">To Date</label>
              <input type="date" id="rep-end-date" value="${this.filters.endDate}" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Academic Aid</label>
              <select id="rep-aid" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Academic Aids</option>
                ${aids.map(a => `<option value="${a.id}" ${this.filters.aidId === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Faculty</label>
              <select id="rep-faculty" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Faculty</option>
                ${faculty.map(f => `<option value="${f.id}" ${this.filters.facultyId === f.id ? 'selected' : ''}>${f.name}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Department</label>
              <select id="rep-dept" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Departments</option>
                ${depts.map(d => `<option value="${d.id}" ${this.filters.deptId === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Work Type</label>
              <select id="rep-worktype" class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="">All Categories</option>
                <option value="Regular Assigned Work" ${this.filters.workType === 'Regular Assigned Work' ? 'selected' : ''}>Regular Assigned Work</option>
                <option value="Faculty Work" ${this.filters.workType === 'Faculty Work' ? 'selected' : ''}>Faculty Work</option>
                <option value="Examination Work" ${this.filters.workType === 'Examination Work' ? 'selected' : ''}>Examination Work</option>
                <option value="Research Work" ${this.filters.workType === 'Research Work' ? 'selected' : ''}>Research Work</option>
                <option value="Administrative Work" ${this.filters.workType === 'Administrative Work' ? 'selected' : ''}>Administrative Work</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Report Results Preview Container -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          
          <div class="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div>
              <h3 class="text-base font-bold text-slate-900">${reportData.title}</h3>
              <p class="text-xs text-slate-500 mt-0.5">${reportData.subtitle}</p>
            </div>
            <div class="text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              ${reportData.rows.length} Total Records Found
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  ${reportData.columns.map(c => `<th class="py-3 px-4">${c.label}</th>`).join('')}
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${reportData.rows.length > 0 ? reportData.rows.map(row => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    ${reportData.columns.map(c => `
                      <td class="py-3.5 px-4 ${c.class || ''}">${row[c.key] !== undefined && row[c.key] !== null ? row[c.key] : '-'}</td>
                    `).join('')}
                  </tr>
                `).join('') : `
                  <tr>
                    <td colspan="${reportData.columns.length}" class="py-8 text-center text-slate-400 italic">
                      No records matched the selected filter criteria.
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

  generateReportData() {
    const type = this.activeReportType;
    const { startDate, endDate, aidId, facultyId, deptId, workType } = this.filters;

    const allEntries = Storage.getDailyWorkEntries(true);
    const allAllocations = Storage.getAllocations(true);
    const allAids = Storage.getAcademicAids(true);
    const allFaculty = Storage.getFaculty(true);
    const allDepts = Storage.getDepartments();

    // 1. Daily / Filtered Work Report
    if (type === 'daily' || type === 'weekly' || type === 'monthly') {
      const filtered = allEntries.filter(e => {
        const mDate = (!startDate || e.date >= startDate) && (!endDate || e.date <= endDate);
        const mAid = !aidId || e.aidId === aidId;
        const mFac = !facultyId || e.facultyId === facultyId;
        const mDept = !deptId || (allAids.find(a => a.id === e.aidId) || {}).departmentId === deptId;
        const mType = !workType || e.workType === workType;
        return mDate && mAid && mFac && mDept && mType;
      });

      return {
        title: `${type === 'daily' ? 'Daily Work Report' : type === 'weekly' ? 'Weekly Work Summary' : 'Monthly Work Utilization Report'}`,
        subtitle: `Period: ${Calculations.formatDate(startDate)} to ${Calculations.formatDate(endDate)}`,
        columns: [
          { key: 'dateFormatted', label: 'Date', class: 'font-bold whitespace-nowrap' },
          { key: 'aidName', label: 'Academic Aid', class: 'font-bold text-blue-900' },
          { key: 'aidCode', label: 'Aid Code' },
          { key: 'departmentName', label: 'Department' },
          { key: 'facultyName', label: 'Supervisor' },
          { key: 'workType', label: 'Category', class: 'font-semibold' },
          { key: 'timeRange', label: 'Time' },
          { key: 'durationFormatted', label: 'Duration', class: 'font-bold text-purple-700' },
          { key: 'workDescription', label: 'Work Description' }
        ],
        rows: filtered.map(e => ({
          ...e,
          dateFormatted: Calculations.formatDate(e.date),
          timeRange: `${Calculations.formatTime(e.startTime)} - ${Calculations.formatTime(e.endTime)}`
        }))
      };
    }

    // 2. Academic Aid-Wise Summary Report
    if (type === 'aid-wise') {
      const rows = allAids.map(aid => {
        const entries = allEntries.filter(e => e.aidId === aid.id && (!startDate || e.date >= startDate) && (!endDate || e.date <= endDate));
        const totalMinutes = entries.reduce((s, e) => s + (e.durationMinutes || 0), 0);
        return {
          aidCode: aid.aidCode,
          aidName: aid.name,
          department: aid.departmentName,
          supervisor: aid.currentSupervisor,
          entriesCount: entries.length,
          totalHours: Calculations.formatMinutes(totalMinutes, true),
          status: aid.status
        };
      });

      return {
        title: 'Academic Aid-Wise Utilization Summary',
        subtitle: `Aggregated activity from ${Calculations.formatDate(startDate)} to ${Calculations.formatDate(endDate)}`,
        columns: [
          { key: 'aidCode', label: 'Aid Code', class: 'font-bold' },
          { key: 'aidName', label: 'Academic Aid Name', class: 'font-bold text-blue-900' },
          { key: 'department', label: 'Department' },
          { key: 'supervisor', label: 'Current Supervisor' },
          { key: 'entriesCount', label: 'Logs Submitted' },
          { key: 'totalHours', label: 'Total Hours Worked', class: 'font-bold text-purple-700' },
          { key: 'status', label: 'Status' }
        ],
        rows
      };
    }

    // 3. Faculty-Wise Report
    if (type === 'faculty-wise') {
      const rows = allFaculty.map(f => {
        const facultyAllocations = allAllocations.filter(a => a.facultyId === f.id);
        const assignedAids = new Set(facultyAllocations.map(a => a.aidName)).size;
        const workLogs = allEntries.filter(e => e.facultyId === f.id && (!startDate || e.date >= startDate) && (!endDate || e.date <= endDate));
        const totalMinutes = workLogs.reduce((s, e) => s + (e.durationMinutes || 0), 0);

        return {
          facultyCode: f.facultyCode,
          facultyName: f.name,
          department: f.departmentName,
          assignedAids: `${assignedAids} Aids`,
          logsCount: workLogs.length,
          totalHours: Calculations.formatMinutes(totalMinutes, true)
        };
      });

      return {
        title: 'Faculty Supervisor Workload & Assistance Report',
        subtitle: `Academic Aid assistance received by faculty supervisors`,
        columns: [
          { key: 'facultyCode', label: 'Faculty Code' },
          { key: 'facultyName', label: 'Faculty Name', class: 'font-bold text-slate-900' },
          { key: 'department', label: 'Department' },
          { key: 'assignedAids', label: 'Aids Supervised', class: 'font-semibold' },
          { key: 'logsCount', label: 'Submissions' },
          { key: 'totalHours', label: 'Total Hours Assisted', class: 'font-bold text-purple-700' }
        ],
        rows
      };
    }

    // 4. Department-Wise Report
    if (type === 'dept-wise') {
      const rows = allDepts.map(d => {
        const deptAids = allAids.filter(a => a.departmentId === d.id);
        const activeAllocations = allAllocations.filter(a => a.departmentId === d.id && a.status === 'Active');
        const deptEntries = allEntries.filter(e => {
          const aid = allAids.find(a => a.id === e.aidId);
          return aid && aid.departmentId === d.id && (!startDate || e.date >= startDate) && (!endDate || e.date <= endDate);
        });
        const totalMinutes = deptEntries.reduce((s, e) => s + (e.durationMinutes || 0), 0);

        return {
          deptCode: d.code,
          deptName: d.name,
          head: d.head,
          totalAids: deptAids.length,
          activeAllocations: activeAllocations.length,
          totalHours: Calculations.formatMinutes(totalMinutes, true)
        };
      });

      return {
        title: 'Departmental Academic Aid Allocation Report',
        subtitle: `Distribution and workload across all departments`,
        columns: [
          { key: 'deptCode', label: 'Code', class: 'font-bold' },
          { key: 'deptName', label: 'Department Name', class: 'font-bold text-slate-900' },
          { key: 'head', label: 'Head of Department' },
          { key: 'totalAids', label: 'Total Aids' },
          { key: 'activeAllocations', label: 'Active Allocations' },
          { key: 'totalHours', label: 'Total Hours Logged', class: 'font-bold text-purple-700' }
        ],
        rows
      };
    }

    // 5. Allocation History Report
    if (type === 'allocation-hist') {
      return {
        title: 'Master Allocation History Report',
        subtitle: `Complete historical and current allocation records`,
        columns: [
          { key: 'allocationCode', label: 'Allocation ID', class: 'font-bold' },
          { key: 'aidName', label: 'Academic Aid', class: 'font-bold text-blue-900' },
          { key: 'allocationType', label: 'Type' },
          { key: 'supervisorDisplay', label: 'Supervisor / Department' },
          { key: 'displayPeriod', label: 'Allocation Period' },
          { key: 'totalDays', label: 'Duration (Days)' },
          { key: 'status', label: 'Status', class: 'font-semibold' },
          { key: 'workDescription', label: 'Scope of Work' }
        ],
        rows: allAllocations
      };
    }

    // 6. Temporary Duties Report
    if (type === 'temp-work') {
      const temps = Storage.getTemporaryAssignments(true);
      return {
        title: 'Temporary & One-Day Assignments Report',
        subtitle: `Duties performed outside regular allocations (Regular allocation preserved)`,
        columns: [
          { key: 'dateFormatted', label: 'Date', class: 'font-bold' },
          { key: 'aidName', label: 'Academic Aid', class: 'font-bold text-blue-900' },
          { key: 'regularSupervisor', label: 'Permanent Supervisor' },
          { key: 'departmentOrFaculty', label: 'Temporary Department / Cell' },
          { key: 'assignedBy', label: 'Assigned By' },
          { key: 'durationFormatted', label: 'Duration', class: 'font-bold text-purple-700' },
          { key: 'reason', label: 'Reason / Purpose' }
        ],
        rows: temps.map(t => ({ ...t, dateFormatted: Calculations.formatDate(t.date) }))
      };
    }

    // 7. Missing Submissions Report
    if (type === 'missing-report') {
      const missing = Storage.getMissingSubmissionsForDate(Calculations.getTodayDateString());
      return {
        title: 'Missing Submissions Audit Report',
        subtitle: `Academic Aids with 0 logged hours on ${Calculations.formatDate(missing.date)}`,
        columns: [
          { key: 'aidCode', label: 'Aid Code', class: 'font-bold' },
          { key: 'aidName', label: 'Academic Aid Name', class: 'font-bold text-rose-900' },
          { key: 'department', label: 'Department' },
          { key: 'supervisor', label: 'Supervisor' },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone' }
        ],
        rows: missing.missingAids
      };
    }

    return { title: 'Report', subtitle: '', columns: [], rows: [] };
  },

  attachEvents(currentUser, onRefresh) {
    // Tab switching
    document.querySelectorAll('.btn-report-tab').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.activeReportType = e.currentTarget.getAttribute('data-type');
        onRefresh();
      });
    });

    // Filter controls
    const startInput = document.getElementById('rep-start-date');
    const endInput = document.getElementById('rep-end-date');
    const aidSelect = document.getElementById('rep-aid');
    const facSelect = document.getElementById('rep-faculty');
    const deptSelect = document.getElementById('rep-dept');
    const typeSelect = document.getElementById('rep-worktype');

    const updateFilters = () => {
      this.filters.startDate = startInput?.value || '';
      this.filters.endDate = endInput?.value || '';
      this.filters.aidId = aidSelect?.value || '';
      this.filters.facultyId = facSelect?.value || '';
      this.filters.deptId = deptSelect?.value || '';
      this.filters.workType = typeSelect?.value || '';
      onRefresh();
    };

    [startInput, endInput, aidSelect, facSelect, deptSelect, typeSelect].forEach(el => {
      el?.addEventListener('change', updateFilters);
    });

    // Export CSV
    document.getElementById('btn-export-csv')?.addEventListener('click', () => {
      const report = this.generateReportData();
      const headers = {};
      report.columns.forEach(c => { headers[c.key] = c.label; });
      ExportUtils.exportToCSV(`Apex_ERP_${this.activeReportType}_Report`, report.rows, headers);
      Toast.success('CSV Report downloaded.');
    });

    // Export Excel (.xlsx)
    document.getElementById('btn-export-xlsx')?.addEventListener('click', () => {
      const report = this.generateReportData();
      const headers = {};
      report.columns.forEach(c => { headers[c.key] = c.label; });
      ExportUtils.exportToExcel(`Apex_ERP_${this.activeReportType}_Report`, report.rows, headers, report.title);
      Toast.success('Excel (.xlsx) Report generated and downloaded.');
    });

    // Export PDF
    document.getElementById('btn-export-pdf')?.addEventListener('click', () => {
      const report = this.generateReportData();
      const headers = {};
      report.columns.forEach(c => { headers[c.key] = c.label; });
      ExportUtils.exportToPDF(
        report.title,
        report.subtitle,
        report.rows,
        headers,
        { 'Total Records': report.rows.length, 'Generated By': currentUser.name }
      );
      Toast.success('Institutional PDF Report generated.');
    });
  }
};
