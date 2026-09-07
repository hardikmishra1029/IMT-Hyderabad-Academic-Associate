/**
 * exportUtils.js - CSV, Excel (XLSX), and PDF export engine for College ERP reports
 */

export const ExportUtils = {
  /**
   * Export JSON array to CSV file
   */
  exportToCSV(filename, data, headers) {
    if (!data || !data.length) {
      alert('No data available to export.');
      return;
    }

    const headerKeys = Object.keys(headers);
    const headerLabels = Object.values(headers);

    let csvContent = headerLabels.map(h => `"${(h || '').replace(/"/g, '""')}"`).join(',') + '\r\n';

    data.forEach(row => {
      const rowValues = headerKeys.map(key => {
        let val = row[key];
        if (val === null || val === undefined) val = '';
        val = String(val).replace(/"/g, '""');
        return `"${val}"`;
      });
      csvContent += rowValues.join(',') + '\r\n';
    });

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Export JSON array to Excel (.xlsx) file using SheetJS
   */
  exportToExcel(filename, data, headers, sheetName = 'ERP Report') {
    if (!data || !data.length) {
      alert('No data available to export.');
      return;
    }

    if (typeof window.XLSX === 'undefined') {
      console.warn('SheetJS library not loaded, falling back to CSV export.');
      this.exportToCSV(filename, data, headers);
      return;
    }

    const headerKeys = Object.keys(headers);
    const headerLabels = Object.values(headers);

    // Map data to header labels
    const excelRows = data.map(item => {
      const rowObj = {};
      headerKeys.forEach((key, index) => {
        const label = headerLabels[index];
        rowObj[label] = item[key] !== undefined && item[key] !== null ? item[key] : '';
      });
      return rowObj;
    });

    const worksheet = window.XLSX.utils.json_to_sheet(excelRows);

    // Auto-size columns based on content
    const colWidths = headerLabels.map(header => {
      let maxLen = header.length;
      data.forEach(item => {
        const key = headerKeys[headerLabels.indexOf(header)];
        const val = item[key] ? String(item[key]) : '';
        if (val.length > maxLen) maxLen = Math.min(val.length, 45);
      });
      return { wch: maxLen + 4 };
    });
    worksheet['!cols'] = colWidths;

    const workbook = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 30));

    window.XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  },

  /**
   * Export report to institutional PDF with Letterhead, Report Meta, and Table
   */
  exportToPDF(reportTitle, subtitle, data, headers, metaInfo = {}) {
    if (typeof window.jspdf === 'undefined') {
      alert('PDF generation library is loading or unavailable. Please try CSV or Excel export.');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape', 'pt', 'a4');

    // Page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // 1. College Header Banner
    doc.setFillColor(30, 58, 138); // Deep College Navy Blue (#1e3a8a)
    doc.rect(0, 0, pageWidth, 54, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('APEX INSTITUTE OF TECHNOLOGY & MANAGEMENT', 40, 26);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(224, 231, 255);
    doc.text('Office of Academic Affairs & Research Allocations | Academic ERP Portal', 40, 42);

    // Right-side badge
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, pageWidth - 40, 34, { align: 'right' });

    // 2. Report Title & Subtitle
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(reportTitle.toUpperCase(), 40, 78);

    if (subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(subtitle, 40, 93);
    }

    // 3. Metadata Summary Pills / Details (if provided)
    let startY = subtitle ? 105 : 95;
    if (metaInfo && Object.keys(metaInfo).length > 0) {
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(40, startY, pageWidth - 80, 26, 4, 4, 'F');
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);

      const metaStrings = Object.entries(metaInfo).map(([k, v]) => `${k}: ${v}`);
      const metaText = metaStrings.join('   |   ');
      doc.text(metaText, 50, startY + 16);
      startY += 36;
    } else {
      startY += 10;
    }

    // 4. AutoTable Data
    const tableHeaders = [Object.values(headers)];
    const headerKeys = Object.keys(headers);
    const tableBody = data.map(item => {
      return headerKeys.map(k => (item[k] !== undefined && item[k] !== null ? String(item[k]) : '-'));
    });

    doc.autoTable({
      head: tableHeaders,
      body: tableBody,
      startY: startY,
      margin: { left: 40, right: 40, bottom: 45 },
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'left',
        cellPadding: 5
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [30, 41, 59],
        cellPadding: 4.5
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      didDrawPage: (data) => {
        // Footer on every page
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Page ${data.pageNumber} of ${pageCount} — Confidential College ERP Document`,
          pageWidth / 2,
          pageHeight - 20,
          { align: 'center' }
        );
        doc.text('Authorized Signatory: Dean (Academic Affairs)', pageWidth - 40, pageHeight - 20, { align: 'right' });
      }
    });

    const safeTitle = reportTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
    doc.save(`${safeTitle}_${new Date().toISOString().slice(0, 10)}.pdf`);
  }
};
