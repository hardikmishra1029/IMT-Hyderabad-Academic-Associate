/**
 * Modal.js - Universal ERP Modal and Dialog Manager
 */

export const Modal = {
  container: null,
  activeCallback: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'modal-portal';
      this.container.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-200 opacity-0 pointer-events-none';
      document.body.appendChild(this.container);

      // Close on backdrop click
      this.container.addEventListener('click', (e) => {
        if (e.target === this.container) {
          this.close();
        }
      });

      // Escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen()) {
          this.close();
        }
      });
    }
  },

  isOpen() {
    return this.container && !this.container.classList.contains('pointer-events-none');
  },

  open({ title, content, footer = '', size = 'lg', onClose = null }) {
    this.init();
    this.activeCallback = onClose;

    const sizeClass = {
      sm: 'max-w-md',
      md: 'max-w-lg',
      lg: 'max-w-2xl',
      xl: 'max-w-4xl',
      '2xl': 'max-w-6xl',
      full: 'max-w-[95vw]'
    }[size] || 'max-w-2xl';

    this.container.innerHTML = `
      <div class="relative w-full ${sizeClass} max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transform transition-all duration-200 scale-95">
        <!-- Modal Header -->
        <div class="px-6 py-4.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-2.5 h-6 bg-blue-700 rounded-full"></div>
            <h3 class="text-lg font-bold text-slate-900 tracking-tight">${title}</h3>
          </div>
          <button id="modal-close-btn" class="text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 p-2 rounded-lg transition-colors focus:outline-none">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="px-6 py-5 overflow-y-auto flex-1 custom-scrollbar text-slate-700 text-sm">
          ${content}
        </div>

        <!-- Modal Footer -->
        ${footer ? `
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
            ${footer}
          </div>
        ` : ''}
      </div>
    `;

    document.getElementById('modal-close-btn')?.addEventListener('click', () => this.close());

    // Show modal
    this.container.classList.remove('pointer-events-none', 'opacity-0');
    this.container.classList.add('opacity-100');
    const modalBox = this.container.firstElementChild;
    if (modalBox) {
      requestAnimationFrame(() => {
        modalBox.classList.remove('scale-95');
        modalBox.classList.add('scale-100');
      });
    }
  },

  close() {
    if (!this.container || this.container.classList.contains('pointer-events-none')) return;

    const modalBox = this.container.firstElementChild;
    if (modalBox) {
      modalBox.classList.remove('scale-100');
      modalBox.classList.add('scale-95');
    }

    this.container.classList.remove('opacity-100');
    this.container.classList.add('opacity-0', 'pointer-events-none');

    if (this.activeCallback) {
      const cb = this.activeCallback;
      this.activeCallback = null;
      cb();
    }
  },

  confirm({ title = 'Confirm Action', message, confirmText = 'Confirm', cancelText = 'Cancel', confirmClass = 'bg-blue-600 hover:bg-blue-700 text-white', onConfirm }) {
    this.open({
      title,
      size: 'sm',
      content: `
        <div class="py-2 flex items-start gap-4">
          <div class="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
          <div class="flex-1">
            <p class="text-sm text-slate-700 leading-relaxed">${message}</p>
          </div>
        </div>
      `,
      footer: `
        <button id="modal-cancel-btn" class="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/60 rounded-lg transition-colors">
          ${cancelText}
        </button>
        <button id="modal-confirm-btn" class="px-4.5 py-2 text-sm font-semibold rounded-lg shadow-xs transition-colors ${confirmClass}">
          ${confirmText}
        </button>
      `
    });

    document.getElementById('modal-cancel-btn')?.addEventListener('click', () => this.close());
    document.getElementById('modal-confirm-btn')?.addEventListener('click', () => {
      this.close();
      if (onConfirm) onConfirm();
    });
  }
};
