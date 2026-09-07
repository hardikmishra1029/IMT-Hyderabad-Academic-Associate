/**
 * SettingsView.js - Institutional Settings, Holiday Calendar & System Backup
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';

export const SettingsView = {
  render() {
    const holidays = Storage.getHolidays();
    const depts = Storage.getDepartments();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              <span class="w-2 h-2 rounded-full bg-slate-600"></span> College Configuration
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Institutional Settings & Calendars</h2>
            <p class="text-sm text-slate-500 mt-1">Configure institutional holidays, academic calendars, and system backup archives</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <!-- Holiday Calendar Module -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-base font-bold text-slate-900">Institutional Holiday Calendar</h3>
                <p class="text-xs text-slate-500">Days excluded from missing daily submission calculations</p>
              </div>
              <button id="btn-add-holiday" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors">
                + Add Holiday
              </button>
            </div>

            <div class="divide-y divide-slate-100 max-h-80 overflow-y-auto custom-scrollbar">
              ${holidays.map(h => `
                <div class="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div class="font-bold text-slate-900">${h.name}</div>
                    <div class="text-slate-500 text-[11px]">${Calculations.formatDate(h.date)} &bull; <span class="font-medium text-blue-700">${h.type}</span></div>
                  </div>
                  <button class="p-1 text-slate-400 hover:text-rose-600 transition-colors btn-delete-holiday" data-id="${h.id}" data-name="${h.name}">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Academic Departments List -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
            <div>
              <h3 class="text-base font-bold text-slate-900">College Departments & Academic Wings</h3>
              <p class="text-xs text-slate-500">Active institutional faculties and administrative cells</p>
            </div>

            <div class="divide-y divide-slate-100 max-h-80 overflow-y-auto custom-scrollbar">
              ${depts.map(d => `
                <div class="py-3 text-xs">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-slate-900">${d.name}</span>
                    <span class="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700 text-[10px]">${d.code}</span>
                  </div>
                  <div class="text-slate-500 text-[11px] mt-0.5">${d.building} &bull; Head: <strong>${d.head}</strong></div>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

      </div>
    `;
  },

  attachEvents(currentUser, onRefresh) {
    // Add Holiday
    document.getElementById('btn-add-holiday')?.addEventListener('click', () => {
      Modal.open({
        title: 'Add Institutional Holiday',
        size: 'sm',
        content: `
          <form id="form-add-holiday" class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Holiday Name *</label>
              <input type="text" id="hol-name" required placeholder="e.g. Gandhi Jayanti" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Date *</label>
              <input type="date" id="hol-date" required value="${Calculations.getTodayDateString()}" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Holiday Type</label>
              <select id="hol-type" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="National Holiday">National Holiday</option>
                <option value="Institutional Holiday">Institutional Holiday</option>
                <option value="Gazetted Holiday">Gazetted Holiday</option>
                <option value="Academic Break">Academic Break</option>
              </select>
            </div>
          </form>
        `,
        footer: `
          <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
          <button id="btn-submit-holiday" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Save Holiday</button>
        `
      });

      document.getElementById('btn-submit-holiday')?.addEventListener('click', () => {
        const form = document.getElementById('form-add-holiday');
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        Storage.addHoliday({
          name: document.getElementById('hol-name').value.trim(),
          date: document.getElementById('hol-date').value,
          type: document.getElementById('hol-type').value
        }, currentUser);

        Modal.close();
        Toast.success('Holiday added to calendar!');
        onRefresh();
      });
    });

    // Delete Holiday
    document.querySelectorAll('.btn-delete-holiday').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const name = e.currentTarget.getAttribute('data-name');
        Storage.deleteHoliday(id, currentUser);
        Toast.info(`Holiday ${name} removed.`);
        onRefresh();
      });
    });
  }
};
