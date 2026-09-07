/**
 * AuditLogView.js - Institutional Audit Trail & Modification Log
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';

export const AuditLogView = {
  render() {
    const logs = Storage.getAuditLogs();

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-purple-600"></span> Compliance & Security
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">System Audit Trail & Event Logs</h2>
            <p class="text-sm text-slate-500 mt-1">Immutable audit log tracking all allocations, daily work modifications, and profile changes</p>
          </div>

          <div class="text-xs font-bold bg-purple-50 text-purple-800 border border-purple-200 px-3.5 py-2 rounded-xl">
            🔒 ${logs.length} Total Audit Entries
          </div>
        </div>

        <!-- Audit Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">Action</th>
                  <th class="py-3 px-4">Actor / User</th>
                  <th class="py-3 px-4">Entity Type</th>
                  <th class="py-3 px-4">Description</th>
                  <th class="py-3 px-4 text-right">Data Diff</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${logs.map(log => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    
                    <!-- Timestamp -->
                    <td class="py-3.5 px-4 whitespace-nowrap font-medium text-slate-900">
                      <div>${Calculations.formatDate(log.timestamp.slice(0, 10))}</div>
                      <div class="text-[10px] text-slate-400 font-mono">${new Date(log.timestamp).toLocaleTimeString()}</div>
                    </td>

                    <!-- Action -->
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        log.action.includes('Created') || log.action.includes('Added') ? 'bg-emerald-100 text-emerald-800' :
                        log.action.includes('Cancelled') || log.action.includes('Deleted') ? 'bg-rose-100 text-rose-800' :
                        'bg-blue-100 text-blue-800'
                      }">
                        ${log.action}
                      </span>
                    </td>

                    <!-- Actor -->
                    <td class="py-3.5 px-4 font-semibold text-slate-800">
                      <div>${log.userName}</div>
                    </td>

                    <!-- Entity -->
                    <td class="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                      ${log.entityType}
                    </td>

                    <!-- Description -->
                    <td class="py-3.5 px-4 max-w-md text-slate-700 leading-relaxed font-medium">
                      ${log.description}
                    </td>

                    <!-- Diff Inspector -->
                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 text-[11px] btn-view-diff" data-id="${log.id}">
                        Inspect Values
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

  attachEvents() {
    document.querySelectorAll('.btn-view-diff').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const logs = Storage.getAuditLogs();
        const log = logs.find(l => l.id === id);
        if (!log) return;

        Modal.open({
          title: `Audit Inspector — ${log.action}`,
          size: 'lg',
          content: `
            <div class="space-y-4 text-xs">
              <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div class="font-bold text-slate-900">${log.description}</div>
                <div class="text-slate-500 mt-0.5">By: ${log.userName} &bull; Timestamp: ${log.timestamp}</div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 class="font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1.5 text-rose-700">Previous Value</h4>
                  <pre class="p-3 bg-rose-50/50 rounded-xl border border-rose-200 text-rose-900 font-mono text-[11px] overflow-x-auto max-h-60">${
                    log.previousValue ? JSON.stringify(log.previousValue, null, 2) : 'null (New Record Created)'
                  }</pre>
                </div>

                <div>
                  <h4 class="font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1.5 text-emerald-700">New Value</h4>
                  <pre class="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200 text-emerald-900 font-mono text-[11px] overflow-x-auto max-h-60">${
                    log.newValue ? JSON.stringify(log.newValue, null, 2) : 'null (Record Deleted)'
                  }</pre>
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
  }
};
