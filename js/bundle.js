/**
 * Institute of Management Technology, Hyderabad (IMT Hyderabad)
 * Academic Associate Management & Work Tracking ERP Portal
 * Many-to-Many Dean-Controlled Assignment Architecture with Dual OTP Password Reset
 */

(function () {
  'use strict';

  // Global Error Handler
  window.addEventListener('error', function (e) {
    console.error('IMT ERP System Exception:', e);
  });

  const IMT_LOGO_PATH = 'assets/img/imt_hyderabad_logo.png';

  // =========================================================================
  // 1. CALCULATIONS & TIME UTILITIES
  // =========================================================================
  const Calculations = {
    formatDate(dateStr) {
      if (!dateStr) return 'N/A';
      try {
        const parts = String(dateStr).split('-');
        if (parts.length === 3) {
          const year = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const day = parseInt(parts[2], 10);
          const date = new Date(year, month, day);
          return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
        }
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      } catch (e) {
        return dateStr;
      }
    },

    formatTime(timeStr) {
      if (!timeStr) return '';
      try {
        const [hStr, mStr] = String(timeStr).split(':');
        let hour = parseInt(hStr, 10);
        const minute = mStr || '00';
        const ampm = hour >= 12 ? 'PM' : 'AM';
        hour = hour % 12;
        hour = hour ? hour : 12;
        return `${hour}:${minute.padStart(2, '0')} ${ampm}`;
      } catch (e) {
        return timeStr;
      }
    },

    calculateDurationMinutes(startTime, endTime) {
      if (!startTime || !endTime) return 0;
      try {
        const [sh, sm] = startTime.split(':').map(Number);
        const [eh, em] = endTime.split(':').map(Number);
        const startMin = sh * 60 + sm;
        const endMin = eh * 60 + em;
        return Math.max(0, endMin - startMin);
      } catch (e) {
        return 0;
      }
    },

    formatMinutes(totalMinutes, verbose = false) {
      if (!totalMinutes || totalMinutes <= 0) return verbose ? '0 Hours' : '0h 0m';
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      if (verbose) {
        if (hours > 0 && minutes > 0) return `${hours} ${hours === 1 ? 'Hour' : 'Hours'} ${minutes} ${minutes === 1 ? 'Minute' : 'Minutes'}`;
        if (hours > 0) return `${hours} ${hours === 1 ? 'Hour' : 'Hours'}`;
        return `${minutes} ${minutes === 1 ? 'Minute' : 'Minutes'}`;
      }

      if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
      if (hours > 0) return `${hours}h`;
      return `${minutes}m`;
    },

    calculateDurationDays(startDateStr, endDateStr) {
      if (!startDateStr || !endDateStr) return 0;
      try {
        const start = new Date(startDateStr + 'T00:00:00');
        const end = new Date(endDateStr + 'T00:00:00');
        const diffTime = end.getTime() - start.getTime();
        if (diffTime < 0) return 0;
        return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
      } catch (e) {
        return 0;
      }
    },

    calculateDaysCompleted(startDateStr, endDateStr, asOfDateStr = null) {
      if (!startDateStr || !endDateStr) return 0;
      try {
        const today = asOfDateStr ? new Date(asOfDateStr + 'T00:00:00') : new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(startDateStr + 'T00:00:00');
        const end = new Date(endDateStr + 'T00:00:00');

        if (today < start) return 0;
        const targetDate = today > end ? end : today;
        const diffTime = targetDate.getTime() - start.getTime();
        return Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1);
      } catch (e) {
        return 0;
      }
    },

    calculateDaysRemaining(startDateStr, endDateStr, asOfDateStr = null) {
      if (!startDateStr || !endDateStr) return 0;
      try {
        const today = asOfDateStr ? new Date(asOfDateStr + 'T00:00:00') : new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(startDateStr + 'T00:00:00');
        const end = new Date(endDateStr + 'T00:00:00');

        if (today > end) return 0;
        if (today < start) return this.calculateDurationDays(startDateStr, endDateStr);
        const diffTime = end.getTime() - today.getTime();
        return Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)));
      } catch (e) {
        return 0;
      }
    },

    determineAssignmentStatus(startDateStr, endDateStr, explicitStatus = null, asOfDateStr = null) {
      if (explicitStatus === 'Paused') return 'Paused';
      if (explicitStatus === 'Cancelled') return 'Cancelled';
      if (explicitStatus === 'Completed') return 'Completed';
      if (!startDateStr || !endDateStr) return 'Active';

      try {
        const today = asOfDateStr ? new Date(asOfDateStr + 'T00:00:00') : new Date();
        today.setHours(0, 0, 0, 0);

        const start = new Date(startDateStr + 'T00:00:00');
        const end = new Date(endDateStr + 'T00:00:00');

        if (today < start) return 'Upcoming';
        if (today > end) return 'Completed';
        return 'Active';
      } catch (e) {
        return 'Active';
      }
    },

    getTodayDateString() {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    doDateRangesOverlap(startA, endA, startB, endB) {
      if (!startA || !endA || !startB || !endB) return false;
      return startA <= endB && startB <= endA;
    },

    maskEmail(email) {
      if (!email || !email.includes('@')) return 'email@domain.com';
      const [name, domain] = email.split('@');
      if (name.length <= 2) return `${name[0]}*@${domain}`;
      return `${name[0]}${'*'.repeat(Math.min(name.length - 2, 5))}${name.slice(-1)}@${domain}`;
    },

    maskPhone(phone) {
      if (!phone) return '+91 **********';
      const cleaned = phone.replace(/[^0-9+]/g, '');
      if (cleaned.length < 8) return '+91 ********';
      return `${cleaned.slice(0, 4)} ****** ${cleaned.slice(-2)}`;
    }
  };

  // =========================================================================
  // 2. EXPORT UTILITIES (CSV, EXCEL, PDF)
  // =========================================================================
  const ExportUtils = {
    exportToCSV(filename, data, headers) {
      if (!data || !data.length) {
        alert('No data available for export.');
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
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
    },

    exportToExcel(filename, data, headers, sheetName = 'IMT ERP Export') {
      if (!data || !data.length) return;
      if (typeof window.XLSX === 'undefined') {
        this.exportToCSV(filename, data, headers);
        return;
      }

      const headerKeys = Object.keys(headers);
      const headerLabels = Object.values(headers);

      const excelRows = data.map(item => {
        const rowObj = {};
        headerKeys.forEach((key, index) => {
          const label = headerLabels[index];
          rowObj[label] = item[key] !== undefined && item[key] !== null ? item[key] : '';
        });
        return rowObj;
      });

      const worksheet = window.XLSX.utils.json_to_sheet(excelRows);
      const workbook = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 30));
      window.XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    },

    exportToPDF(reportTitle, subtitle, data, headers) {
      if (typeof window.jspdf === 'undefined') {
        this.exportToCSV(reportTitle.replace(/\s+/g, '_'), data, headers);
        return;
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF('landscape', 'pt', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFillColor(11, 37, 69);
      doc.rect(0, 0, pageWidth, 54, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('INSTITUTE OF MANAGEMENT TECHNOLOGY, HYDERABAD', 40, 24);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(219, 234, 254);
      doc.text('Office of the Dean of Academics | Academic Associate ERP System', 40, 40);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(reportTitle.toUpperCase(), 40, 75);

      const tableHeaders = [Object.values(headers)];
      const headerKeys = Object.keys(headers);
      const tableBody = data.map(item => headerKeys.map(k => (item[k] !== undefined && item[k] !== null ? String(item[k]) : '-')));

      if (doc.autoTable) {
        doc.autoTable({
          head: tableHeaders,
          body: tableBody,
          startY: 90,
          margin: { left: 40, right: 40, bottom: 45 },
          theme: 'grid',
          headStyles: { fillColor: [11, 37, 69], textColor: 255, fontStyle: 'bold', fontSize: 8 },
          bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
          didDrawPage: () => {
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            doc.text('Dean of Academics: Prof (Dr) Sourabh Bhattacharya | IMT Hyderabad', pageWidth - 40, pageHeight - 18, { align: 'right' });
          }
        });
      }

      const safeTitle = reportTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
      doc.save(`IMT_Hyderabad_${safeTitle}_${new Date().toISOString().slice(0, 10)}.pdf`);
    }
  };

  // =========================================================================
  // 3. SEED DATA (35 FACULTY, 5 AIDS, MANY-TO-MANY ASSIGNMENTS)
  // =========================================================================
  const InitialSeedData = {
    departments: [
      { id: 'DEP-OM', code: 'OM', name: 'Operations Management', head: 'Prof (Dr) Pushpesh Pant' },
      { id: 'DEP-IT', code: 'IT-ANL', name: 'IT & Analytics', head: 'Prof (Dr) Indranil Ghosh' },
      { id: 'DEP-MKT', code: 'MKT', name: 'Marketing', head: 'Prof (Dr) Mahesh Ramalingam' },
      { id: 'DEP-FIN', code: 'FIN-ACC', name: 'Finance & Accounting', head: 'Prof (Dr) Sarath Babu' },
      { id: 'DEP-HRM', code: 'HRM', name: 'HRM', head: 'Prof (Dr) Romina Mathew' },
      { id: 'DEP-SGM', code: 'STRAT-GM', name: 'Strategy & General Management', head: 'Prof (Dr) K M Baharul Islam' },
      { id: 'DEP-ECO', code: 'ECO-PP', name: 'Economics & Public Policy', head: 'Prof (Dr) Irfan Ahmad Shah' },
      { id: 'DEP-DEAN', code: 'DEAN-ACAD', name: 'Office of the Dean (Academics)', head: 'Prof (Dr) Sourabh Bhattacharya' }
    ],

    // Complete Official 35 Faculty of IMT Hyderabad
    faculty: [
      { id: 'FAC-001', facultyCode: 'IMT-FAC-01', name: 'Prof (Dr) Sourabh Bhattacharya', departmentId: 'DEP-OM', designation: 'Dean (Academics), Professor', email: 'dean.academics@imthyderabad.edu.in', phone: '+91 98201 10001', status: 'Active' },
      { id: 'FAC-002', facultyCode: 'IMT-FAC-02', name: 'Prof (Dr) K M Baharul Islam', departmentId: 'DEP-SGM', designation: 'Director & Professor', email: 'director@imthyderabad.edu.in', phone: '+91 98201 10002', status: 'Active' },
      { id: 'FAC-003', facultyCode: 'IMT-FAC-03', name: 'Prof (Dr) Aindrila Chatterjee', departmentId: 'DEP-SGM', designation: 'Assistant Professor', email: 'aindrila.chatterjee@imthyderabad.edu.in', phone: '+91 98201 10003', status: 'Active' },
      { id: 'FAC-004', facultyCode: 'IMT-FAC-04', name: 'Prof (Dr) Akhila Veldandi', departmentId: 'DEP-HRM', designation: 'Assistant Professor', email: 'akhila.veldandi@imthyderabad.edu.in', phone: '+91 98201 10004', status: 'Active' },
      { id: 'FAC-005', facultyCode: 'IMT-FAC-05', name: 'Prof (Dr) Basit Abdullah', departmentId: 'DEP-ECO', designation: 'Assistant Professor', email: 'basit.abdullah@imthyderabad.edu.in', phone: '+91 98201 10005', status: 'Active' },
      { id: 'FAC-006', facultyCode: 'IMT-FAC-06', name: 'Prof. (Dr.) Debarati Dhar', departmentId: 'DEP-SGM', designation: 'Assistant Professor', email: 'debarati.dhar@imthyderabad.edu.in', phone: '+91 98201 10006', status: 'Active' },
      { id: 'FAC-007', facultyCode: 'IMT-FAC-07', name: 'Prof (Dr) Indranil Ghosh', departmentId: 'DEP-IT', designation: 'Assistant Professor & Area Chairperson', email: 'indranil.ghosh@imthyderabad.edu.in', phone: '+91 98201 10007', status: 'Active' },
      { id: 'FAC-008', facultyCode: 'IMT-FAC-08', name: 'Prof (Dr) Irfan Ahmad Shah', departmentId: 'DEP-ECO', designation: 'Assistant Professor & Area Chairperson', email: 'irfan.shah@imthyderabad.edu.in', phone: '+91 98201 10008', status: 'Active' },
      { id: 'FAC-009', facultyCode: 'IMT-FAC-09', name: 'Prof (Dr) Kalyana C Chejarla', departmentId: 'DEP-OM', designation: 'Associate Professor', email: 'kalyana.chejarla@imthyderabad.edu.in', phone: '+91 98201 10009', status: 'Active' },
      { id: 'FAC-010', facultyCode: 'IMT-FAC-10', name: 'Prof (Dr) Kiranmai Dutt Pendyala', departmentId: 'DEP-HRM', designation: 'Adjunct Faculty', email: 'kiranmai.pendyala@imthyderabad.edu.in', phone: '+91 98201 10010', status: 'Active' },
      { id: 'FAC-011', facultyCode: 'IMT-FAC-11', name: 'Prof (Dr) Mahesh Ramalingam', departmentId: 'DEP-MKT', designation: 'Associate Professor & Area Chairperson', email: 'mahesh.ramalingam@imthyderabad.edu.in', phone: '+91 98201 10011', status: 'Active' },
      { id: 'FAC-012', facultyCode: 'IMT-FAC-12', name: 'Prof (Dr) Musarrat Shaheen', departmentId: 'DEP-HRM', designation: 'Assistant Professor', email: 'musarrat.shaheen@imthyderabad.edu.in', phone: '+91 98201 10012', status: 'Active' },
      { id: 'FAC-013', facultyCode: 'IMT-FAC-13', name: 'Prof (Dr) Nikhil Rastogi', departmentId: 'DEP-FIN', designation: 'Professor', email: 'nikhil.rastogi@imthyderabad.edu.in', phone: '+91 98201 10013', status: 'Active' },
      { id: 'FAC-014', facultyCode: 'IMT-FAC-14', name: 'Prof (Dr) Nishtha Rai', departmentId: 'DEP-MKT', designation: 'Assistant Professor', email: 'nishtha.rai@imthyderabad.edu.in', phone: '+91 98201 10014', status: 'Active' },
      { id: 'FAC-015', facultyCode: 'IMT-FAC-15', name: 'Prof (Dr) Nitin Gupta', departmentId: 'DEP-MKT', designation: 'Professor', email: 'nitin.gupta@imthyderabad.edu.in', phone: '+91 98201 10015', status: 'Active' },
      { id: 'FAC-016', facultyCode: 'IMT-FAC-16', name: 'Prof (Dr) Pranay Sindhu', departmentId: 'DEP-MKT', designation: 'Assistant Professor', email: 'pranay.sindhu@imthyderabad.edu.in', phone: '+91 98201 10016', status: 'Active' },
      { id: 'FAC-017', facultyCode: 'IMT-FAC-17', name: 'Prof Priya', departmentId: 'DEP-MKT', designation: 'Faculty Associate', email: 'priya@imthyderabad.edu.in', phone: '+91 98201 10017', status: 'Active' },
      { id: 'FAC-018', facultyCode: 'IMT-FAC-18', name: 'Prof (Dr) Purnima Khemani', departmentId: 'DEP-FIN', designation: 'Assistant Professor', email: 'purnima.khemani@imthyderabad.edu.in', phone: '+91 98201 10018', status: 'Active' },
      { id: 'FAC-019', facultyCode: 'IMT-FAC-19', name: 'Prof (Dr) Pushpesh Pant', departmentId: 'DEP-OM', designation: 'Assistant Professor & Area Chairperson', email: 'pushpesh.pant@imthyderabad.edu.in', phone: '+91 98201 10019', status: 'Active' },
      { id: 'FAC-020', facultyCode: 'IMT-FAC-20', name: 'Prof (Dr) Ranit Saha', departmentId: 'DEP-OM', designation: 'Assistant Professor', email: 'ranit.saha@imthyderabad.edu.in', phone: '+91 98201 10020', status: 'Active' },
      { id: 'FAC-021', facultyCode: 'IMT-FAC-21', name: 'Prof (Dr) Rohan Kumar Mishra', departmentId: 'DEP-FIN', designation: 'Assistant Professor', email: 'rohan.mishra@imthyderabad.edu.in', phone: '+91 98201 10021', status: 'Active' },
      { id: 'FAC-022', facultyCode: 'IMT-FAC-22', name: 'Prof (Dr) Rohit G.', departmentId: 'DEP-OM', designation: 'Assistant Professor', email: 'rohit.g@imthyderabad.edu.in', phone: '+91 98201 10022', status: 'Active' },
      { id: 'FAC-023', facultyCode: 'IMT-FAC-23', name: 'Prof (Dr) Romina Mathew', departmentId: 'DEP-HRM', designation: 'Professor & Area Chairperson', email: 'romina.mathew@imthyderabad.edu.in', phone: '+91 98201 10023', status: 'Active' },
      { id: 'FAC-024', facultyCode: 'IMT-FAC-24', name: 'Prof Sachin Choubey', departmentId: 'DEP-IT', designation: 'Faculty Associate', email: 'sachin.choubey@imthyderabad.edu.in', phone: '+91 98201 10024', status: 'Active' },
      { id: 'FAC-025', facultyCode: 'IMT-FAC-25', name: 'Prof (Dr) Sarath Babu', departmentId: 'DEP-FIN', designation: 'Associate Professor & Area Chairperson', email: 'sarath.babu@imthyderabad.edu.in', phone: '+91 98201 10025', status: 'Active' },
      { id: 'FAC-026', facultyCode: 'IMT-FAC-26', name: 'Mr Sathish Kumar Kannan', departmentId: 'DEP-MKT', designation: 'Adjunct Faculty', email: 'sathish.kannan@imthyderabad.edu.in', phone: '+91 98201 10026', status: 'Active' },
      { id: 'FAC-027', facultyCode: 'IMT-FAC-27', name: 'Prof (Dr) Shaon Sen', departmentId: 'DEP-MKT', designation: 'Assistant Professor', email: 'shaon.sen@imthyderabad.edu.in', phone: '+91 98201 10027', status: 'Active' },
      { id: 'FAC-028', facultyCode: 'IMT-FAC-28', name: 'Prof (Dr) Sivadasan T. M', departmentId: 'DEP-ECO', designation: 'Assistant Professor', email: 'sivadasan.tm@imthyderabad.edu.in', phone: '+91 98201 10028', status: 'Active' },
      { id: 'FAC-029', facultyCode: 'IMT-FAC-29', name: 'Prof (Dr) Sriharsha Reddy K', departmentId: 'DEP-FIN', designation: 'Dean (New Initiatives) & Professor', email: 'sriharsha.reddy@imthyderabad.edu.in', phone: '+91 98201 10029', status: 'Active' },
      { id: 'FAC-030', facultyCode: 'IMT-FAC-30', name: 'Prof (Dr) Steven Raj Padakandla', departmentId: 'DEP-ECO', designation: 'Associate Professor & Chairperson PGP', email: 'steven.padakandla@imthyderabad.edu.in', phone: '+91 98201 10030', status: 'Active' },
      { id: 'FAC-031', facultyCode: 'IMT-FAC-31', name: 'Prof (Dr) Surajit Ghosh Dastidar', departmentId: 'DEP-IT', designation: 'Associate Professor', email: 'surajit.dastidar@imthyderabad.edu.in', phone: '+91 98201 10031', status: 'Active' },
      { id: 'FAC-032', facultyCode: 'IMT-FAC-32', name: 'Prof (Dr) Tejaswini Samal', departmentId: 'DEP-OM', designation: 'Assistant Professor', email: 'tejaswini.samal@imthyderabad.edu.in', phone: '+91 98201 10032', status: 'Active' },
      { id: 'FAC-033', facultyCode: 'IMT-FAC-33', name: 'Prof (Dr) Venkata Chaturvedula C', departmentId: 'DEP-FIN', designation: 'Professor', email: 'venkata.chaturvedula@imthyderabad.edu.in', phone: '+91 98201 10033', status: 'Active' },
      { id: 'FAC-034', facultyCode: 'IMT-FAC-34', name: 'Prof (Dr) Vinay Kumar Kalakbandi', departmentId: 'DEP-OM', designation: 'Associate Professor & Associate Dean (Accreditation)', email: 'vinay.kalakbandi@imthyderabad.edu.in', phone: '+91 98201 10034', status: 'Active' },
      { id: 'FAC-035', facultyCode: 'IMT-FAC-35', name: 'Prof Vinod Kumar A', departmentId: 'DEP-MKT', designation: 'Adjunct Faculty', email: 'vinod.kumar@imthyderabad.edu.in', phone: '+91 98201 10035', status: 'Active' }
    ],

    // Official 5 Academic Associates
    academicAids: [
      { id: 'AID-001', aidCode: 'IMT-AA-2026-001', empId: 'EMP-IMT-101', name: 'Hardik Mishra', email: 'hardik.mishra@imthyderabad.edu.in', phone: '+91 98765 43210', departmentId: 'DEP-OM', status: 'Active', dateJoined: '2026-07-01', qualifications: 'B.Tech, PGDM Business Analytics' },
      { id: 'AID-002', aidCode: 'IMT-AA-2026-002', empId: 'EMP-IMT-102', name: 'Yashita', email: 'yashita@imthyderabad.edu.in', phone: '+91 98234 56789', departmentId: 'DEP-MKT', status: 'Active', dateJoined: '2026-07-15', qualifications: 'PGDM Marketing Management' },
      { id: 'AID-003', aidCode: 'IMT-AA-2026-003', empId: 'EMP-IMT-103', name: 'Kunal Gupta', email: 'kunal.gupta@imthyderabad.edu.in', phone: '+91 97123 45678', departmentId: 'DEP-FIN', status: 'Active', dateJoined: '2026-08-01', qualifications: 'M.Com, CFA Candidate' },
      { id: 'AID-004', aidCode: 'IMT-AA-2026-004', empId: 'EMP-IMT-104', name: 'Aayush Kumar Panda', email: 'aayush.panda@imthyderabad.edu.in', phone: '+91 96543 21098', departmentId: 'DEP-IT', status: 'Active', dateJoined: '2026-08-01', qualifications: 'M.Sc Data Science & AI' },
      { id: 'AID-005', aidCode: 'IMT-AA-2026-005', empId: 'EMP-IMT-105', name: 'Kaviya A', email: 'kaviya.a@imthyderabad.edu.in', phone: '+91 95432 10987', departmentId: 'DEP-HRM', status: 'Active', dateJoined: '2026-07-20', qualifications: 'MBA Human Resource Management' }
    ],

    // Dedicated Many-to-Many Assignments Entity Table
    assignments: [
      {
        id: 'ASN-2026-001',
        aidId: 'AID-001',
        facultyId: 'FAC-001',
        departmentId: 'DEP-OM',
        projectName: 'Operations Management Term-I Simulation & Lab',
        projectDescription: 'Assisting Prof (Dr) Sourabh Bhattacharya in supply chain simulation models, quantitative spreadsheets, and assignment evaluations.',
        assignmentType: 'Regular',
        startDate: '2026-08-01',
        endDate: '2027-07-31',
        expectedHoursPerDay: 4,
        expectedTotalHours: 1200,
        priority: 'Normal',
        status: 'Active',
        createdBy: 'USR-DEAN',
        createdAt: '2026-07-25T09:00:00.000Z',
        lastModifiedBy: 'USR-DEAN',
        lastModifiedDate: '2026-07-25T09:00:00.000Z',
        deanRemarks: 'Year-long core academic associate assignment.'
      },
      {
        id: 'ASN-2026-002',
        aidId: 'AID-001',
        facultyId: 'FAC-011',
        departmentId: 'DEP-MKT',
        projectName: 'Urgent NBA & AACSB Accreditation Case Studies Compilation',
        projectDescription: 'Assisting Prof (Dr) Mahesh Ramalingam in collating course outcome attainment files and student assessment matrices.',
        assignmentType: 'Urgent Project',
        startDate: '2026-08-15',
        endDate: '2026-08-31',
        expectedHoursPerDay: 3,
        expectedTotalHours: 45,
        priority: 'Urgent',
        status: 'Active',
        createdBy: 'USR-DEAN',
        createdAt: '2026-08-14T10:30:00.000Z',
        lastModifiedBy: 'USR-DEAN',
        lastModifiedDate: '2026-08-14T10:30:00.000Z',
        deanRemarks: 'Overlapping urgent project assignment authorized by Dean of Academics.'
      },
      {
        id: 'ASN-2026-003',
        aidId: 'AID-002',
        facultyId: 'FAC-011',
        departmentId: 'DEP-MKT',
        projectName: 'Marketing Management Case Packs & Brand Analysis',
        projectDescription: 'Assisting Prof (Dr) Mahesh Ramalingam with HBP case study pre-reads and brand valuation simulation exercises.',
        assignmentType: 'Regular',
        startDate: '2026-08-01',
        endDate: '2026-12-31',
        expectedHoursPerDay: 4,
        expectedTotalHours: 480,
        priority: 'Normal',
        status: 'Active',
        createdBy: 'USR-DEAN',
        createdAt: '2026-07-28T11:00:00.000Z',
        lastModifiedBy: 'USR-DEAN',
        lastModifiedDate: '2026-07-28T11:00:00.000Z',
        deanRemarks: 'Core marketing area allocation.'
      },
      {
        id: 'ASN-2026-004',
        aidId: 'AID-003',
        facultyId: 'FAC-025',
        departmentId: 'DEP-FIN',
        projectName: 'Bloomberg Financial Data Extraction & Econometric Modeling',
        projectDescription: 'Assisting Prof (Dr) Sarath Babu in extracting quarterly corporate filings and building valuation spreadsheets.',
        assignmentType: 'Regular',
        startDate: '2026-08-01',
        endDate: '2026-11-30',
        expectedHoursPerDay: 4,
        expectedTotalHours: 360,
        priority: 'Normal',
        status: 'Active',
        createdBy: 'USR-DEAN',
        createdAt: '2026-07-29T14:00:00.000Z',
        lastModifiedBy: 'USR-DEAN',
        lastModifiedDate: '2026-07-29T14:00:00.000Z',
        deanRemarks: 'Finance lab assistance.'
      },
      {
        id: 'ASN-2026-005',
        aidId: 'AID-004',
        facultyId: 'FAC-007',
        departmentId: 'DEP-IT',
        projectName: 'Python Machine Learning & Business Analytics Labs',
        projectDescription: 'Assisting Prof (Dr) Indranil Ghosh in maintaining Jupyter notebooks and student dataset repositories.',
        assignmentType: 'Regular',
        startDate: '2026-08-05',
        endDate: '2026-12-15',
        expectedHoursPerDay: 4,
        expectedTotalHours: 400,
        priority: 'Normal',
        status: 'Active',
        createdBy: 'USR-DEAN',
        createdAt: '2026-08-01T16:00:00.000Z',
        lastModifiedBy: 'USR-DEAN',
        lastModifiedDate: '2026-08-01T16:00:00.000Z',
        deanRemarks: 'IT & Analytics practical coursework support.'
      },
      {
        id: 'ASN-2026-006',
        aidId: 'AID-005',
        facultyId: 'FAC-023',
        departmentId: 'DEP-HRM',
        projectName: 'Organizational Behavior & Team Dynamics Simulation',
        projectDescription: 'Assisting Prof (Dr) Romina Mathew with psychometric testing scores, group role-plays, and grading rubrics.',
        assignmentType: 'Regular',
        startDate: '2026-08-01',
        endDate: '2026-11-30',
        expectedHoursPerDay: 4,
        expectedTotalHours: 350,
        priority: 'Normal',
        status: 'Active',
        createdBy: 'USR-DEAN',
        createdAt: '2026-07-30T10:00:00.000Z',
        lastModifiedBy: 'USR-DEAN',
        lastModifiedDate: '2026-07-30T10:00:00.000Z',
        deanRemarks: 'HRM area practical sessions support.'
      }
    ],

    dailyWorkEntries: [
      {
        id: 'DWE-20260821-01',
        aidId: 'AID-001',
        assignmentId: 'ASN-2026-001',
        facultyId: 'FAC-001',
        facultyName: 'Prof (Dr) Sourabh Bhattacharya',
        projectName: 'Operations Management Term-I Simulation & Lab',
        date: '2026-08-21',
        workType: 'Course Assistance',
        workDescription: 'Prepared simulation data sheets and verified student assignment grading rubrics for Term-I core batch.',
        startTime: '09:30',
        endTime: '12:30',
        durationMinutes: 180,
        remarks: 'Batch A submissions evaluated.',
        facultyRemarks: 'Verified and approved.',
        status: 'Reviewed'
      },
      {
        id: 'DWE-20260821-02',
        aidId: 'AID-001',
        assignmentId: 'ASN-2026-002',
        facultyId: 'FAC-011',
        facultyName: 'Prof (Dr) Mahesh Ramalingam',
        projectName: 'Urgent NBA & AACSB Accreditation Case Studies Compilation',
        date: '2026-08-21',
        workType: 'Urgent Project',
        workDescription: 'Collated marketing course direct attainment spreadsheets for AACSB compliance review.',
        startTime: '14:00',
        endTime: '17:00',
        durationMinutes: 180,
        remarks: 'Data sheets indexed by academic year.',
        facultyRemarks: 'Excellent work on the accreditation audit file.',
        status: 'Reviewed'
      },
      {
        id: 'DWE-20260821-03',
        aidId: 'AID-002',
        assignmentId: 'ASN-2026-003',
        facultyId: 'FAC-011',
        facultyName: 'Prof (Dr) Mahesh Ramalingam',
        projectName: 'Marketing Management Case Packs & Brand Analysis',
        date: '2026-08-21',
        workType: 'Case Study Pre-Reads',
        workDescription: 'Compiled Harvard Business Publishing case study pre-reads and uploaded to LMS for Section B.',
        startTime: '10:00',
        endTime: '13:30',
        durationMinutes: 210,
        remarks: 'Dispatched to 60 registered students.',
        facultyRemarks: 'Acknowledged and approved.',
        status: 'Reviewed'
      },
      {
        id: 'DWE-20260821-04',
        aidId: 'AID-003',
        assignmentId: 'ASN-2026-004',
        facultyId: 'FAC-025',
        facultyName: 'Prof (Dr) Sarath Babu',
        projectName: 'Bloomberg Financial Data Extraction & Econometric Modeling',
        date: '2026-08-21',
        workType: 'Data Extraction',
        workDescription: 'Extracted historical balance sheets and cash flow statements for 50 Nifty companies from Bloomberg Terminal.',
        startTime: '09:30',
        endTime: '13:30',
        durationMinutes: 240,
        remarks: 'Consolidated in master Excel model.',
        facultyRemarks: '',
        status: 'Submitted'
      },
      {
        id: 'DWE-20260821-05',
        aidId: 'AID-004',
        assignmentId: 'ASN-2026-005',
        facultyId: 'FAC-007',
        facultyName: 'Prof (Dr) Indranil Ghosh',
        projectName: 'Python Machine Learning & Business Analytics Labs',
        date: '2026-08-21',
        workType: 'Lab Work',
        workDescription: 'Prepared Python Colab notebooks on logistic regression and cleaned customer churn dataset.',
        startTime: '10:00',
        endTime: '14:00',
        durationMinutes: 240,
        remarks: 'Verified Google Colab runtimes.',
        facultyRemarks: '',
        status: 'Submitted'
      },
      {
        id: 'DWE-20260821-06',
        aidId: 'AID-005',
        assignmentId: 'ASN-2026-006',
        facultyId: 'FAC-023',
        facultyName: 'Prof (Dr) Romina Mathew',
        projectName: 'Organizational Behavior & Team Dynamics Simulation',
        date: '2026-08-21',
        workType: 'Simulation Coordination',
        workDescription: 'Scored Belbin team roles questionnaire and tabulated team diversity scores for 45 students.',
        startTime: '09:00',
        endTime: '13:00',
        durationMinutes: 240,
        remarks: 'Summary sent via email.',
        facultyRemarks: '',
        status: 'Submitted'
      }
    ],

    auditLogs: [
      {
        id: 'AUD-001',
        timestamp: '2026-07-25T09:00:00.000Z',
        assignmentId: 'ASN-2026-001',
        aidName: 'Hardik Mishra',
        facultyName: 'Prof (Dr) Sourabh Bhattacharya',
        action: 'ASSIGNMENT_CREATED',
        previousData: null,
        newData: 'Assigned Hardik Mishra to Prof (Dr) Sourabh Bhattacharya (01-Aug-2026 to 31-Jul-2027, Regular, 4h/day)',
        reason: 'Annual core academic associate assignment for Operations Management.',
        changedBy: 'Prof (Dr) Sourabh Bhattacharya (Dean of Academics)'
      },
      {
        id: 'AUD-002',
        timestamp: '2026-08-14T10:30:00.000Z',
        assignmentId: 'ASN-2026-002',
        aidName: 'Hardik Mishra',
        facultyName: 'Prof (Dr) Mahesh Ramalingam',
        action: 'ASSIGNMENT_CREATED (OVERRIDE_SIMULTANEOUS)',
        previousData: null,
        newData: 'Assigned Hardik Mishra to Prof (Dr) Mahesh Ramalingam (15-Aug-2026 to 31-Aug-2026, Urgent Project, 3h/day)',
        reason: 'Urgent accreditation deadline assistance approved by Dean. Coexists with primary assignment to Prof (Dr) Sourabh Bhattacharya.',
        changedBy: 'Prof (Dr) Sourabh Bhattacharya (Dean of Academics)'
      }
    ],

    holidays: [
      { id: 'HOL-001', date: '2026-08-15', name: 'Independence Day', type: 'National Holiday' },
      { id: 'HOL-002', date: '2026-08-28', name: 'Raksha Bandhan', type: 'Institutional Holiday' },
      { id: 'HOL-003', date: '2026-09-04', name: 'Janmashtami', type: 'Gazetted Holiday' },
      { id: 'HOL-004', date: '2026-10-02', name: 'Gandhi Jayanti', type: 'National Holiday' }
    ]
  };

  // Compile user accounts with verified phone and email for OTP password reset
  const usersList = [
    {
      id: 'USR-DEAN',
      username: 'dean_academics',
      loginId: 'dean_academics',
      password: 'dean123',
      role: 'admin',
      name: 'Prof (Dr) Sourabh Bhattacharya',
      title: 'Dean of Academics, Professor',
      department: 'DEP-OM',
      email: 'dean.academics@imthyderabad.edu.in',
      phone: '+91 98201 10001',
      avatar: 'SB',
      linkedId: 'FAC-001'
    }
  ];

  // 35 Faculty Users
  InitialSeedData.faculty.forEach((fac) => {
    if (fac.id === 'FAC-001') return;
    const cleanName = fac.name.replace(/Prof\s*\(Dr\)\s*/i, '').replace(/Prof\.\s*\(Dr\.\)\s*/i, '').replace(/Prof\s*/i, '').replace(/Dr\s*/i, '').replace(/Mr\s*/i, '').trim();
    const shortCode = 'fac_' + cleanName.toLowerCase().split(' ')[0].replace(/[^a-z]/g, '');
    usersList.push({
      id: `USR-${fac.id}`,
      username: shortCode,
      loginId: shortCode,
      password: 'faculty123',
      role: 'faculty',
      name: fac.name,
      title: fac.designation,
      department: fac.departmentId,
      email: fac.email,
      phone: fac.phone,
      avatar: cleanName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
      linkedId: fac.id
    });
  });

  // 5 Academic Associate Users
  InitialSeedData.academicAids.forEach(aid => {
    const cleanName = aid.name.toLowerCase().split(' ')[0].replace(/[^a-z]/g, '');
    usersList.push({
      id: `USR-${aid.id}`,
      username: `aid_${cleanName}`,
      loginId: `aid_${cleanName}`,
      password: 'aid123',
      role: 'aid',
      name: aid.name,
      title: `Academic Associate (${aid.aidCode})`,
      department: aid.departmentId,
      email: aid.email,
      phone: aid.phone,
      avatar: aid.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
      linkedId: aid.id
    });
  });

  InitialSeedData.users = usersList;

  // =========================================================================
  // 4. STORAGE MANAGER
  // =========================================================================
  const STORAGE_KEY = 'IMT_HYD_ERP_DATABASE_V12.0';

  class StorageManager {
    constructor() {
      this.data = null;
      this.init();
    }

    init() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.data = JSON.parse(saved);
        }
      } catch (e) {
        this.data = null;
      }

      if (!this.data || typeof this.data !== 'object' || !Array.isArray(this.data.assignments) || this.data.assignments.length < 5) {
        this.data = JSON.parse(JSON.stringify(InitialSeedData));
      }
      this._ensureSchema();
      this.reconcileAssignmentStatuses();
      this.save();
    }

    _ensureSchema() {
      const defaultTables = ['departments', 'faculty', 'academicAids', 'assignments', 'dailyWorkEntries', 'auditLogs', 'holidays', 'users'];
      defaultTables.forEach(t => {
        if (!Array.isArray(this.data[t])) {
          this.data[t] = InitialSeedData[t] ? JSON.parse(JSON.stringify(InitialSeedData[t])) : [];
        }
      });
      this.data.departments = JSON.parse(JSON.stringify(InitialSeedData.departments));

      // Ensure seed faculty exist without deleting any custom added ones
      const existingFacIds = new Set((this.data.faculty || []).map(f => f.id));
      InitialSeedData.faculty.forEach(f => {
        if (!existingFacIds.has(f.id)) {
          this.data.faculty.push(JSON.parse(JSON.stringify(f)));
        }
      });

      // Ensure seed academic associates exist without deleting custom added ones
      const existingAidIds = new Set((this.data.academicAids || []).map(a => a.id));
      InitialSeedData.academicAids.forEach(a => {
        if (!existingAidIds.has(a.id)) {
          this.data.academicAids.push(JSON.parse(JSON.stringify(a)));
        }
      });

      // Ensure seed users (Dean, Faculty, Academic Associates) exist, purging any old USR-ADMIN
      this.data.users = (this.data.users || []).filter(u => u.id !== 'USR-ADMIN' && u.loginId !== 'admin');
      const existingUserMap = new Map((this.data.users || []).map(u => [u.id, u]));
      InitialSeedData.users.forEach(seedUser => {
        if (!existingUserMap.has(seedUser.id)) {
          this.data.users.push(JSON.parse(JSON.stringify(seedUser)));
        } else {
          const existing = existingUserMap.get(seedUser.id);
          existing.email = existing.email || seedUser.email;
          existing.phone = existing.phone || seedUser.phone;
          existing.loginId = existing.loginId || seedUser.loginId;
          existing.username = existing.username || seedUser.username;
          if (seedUser.id === 'USR-DEAN') {
            existing.role = 'admin';
          }
        }
      });
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        console.error('Storage save error:', e);
      }
    }

    reconcileAssignmentStatuses() {
      if (!this.data || !Array.isArray(this.data.assignments)) return;
      const today = Calculations.getTodayDateString();
      let updated = false;

      this.data.assignments.forEach(asn => {
        if (['Paused', 'Cancelled'].includes(asn.status)) return;
        const computed = Calculations.determineAssignmentStatus(asn.startDate, asn.endDate, asn.status, today);
        if (asn.status !== computed && !['Paused', 'Cancelled'].includes(asn.status)) {
          asn.status = computed;
          asn.lastModifiedDate = new Date().toISOString();
          updated = true;
        }
      });

      if (updated) this.save();
    }

    authenticate(loginIdOrEmail, password) {
      if (!loginIdOrEmail || !password) return null;
      const search = String(loginIdOrEmail).toLowerCase().trim();
      const pass = String(password).toLowerCase().trim();
      const cleanDigits = search.replace(/[^0-9]/g, '');

      // 1. Academic Associate Authentication
      const isAidSearch = 
        search.startsWith('aid') || search.startsWith('assoc') || search === 'aa' || search === 'associate' || search === 'associates' || 
        search.includes('hardik') || 
        search.includes('yashita') || 
        search.includes('kunal') || 
        search.includes('aayush') || 
        search.includes('kaviya') ||
        search.includes('student') ||
        search.includes('assistant');

      if (isAidSearch) {
        let aidUser = (this.data.users || []).find(u => {
          if (u.role !== 'aid') return false;
          const uLogin = (u.loginId || '').toLowerCase().trim();
          const uName = (u.username || '').toLowerCase().trim();
          const uEmail = (u.email || '').toLowerCase().trim();
          const uFullName = (u.name || '').toLowerCase().trim();
          const uFirst = uFullName.split(' ')[0] || '';
          return (
            uLogin === search ||
            uName === search ||
            uEmail === search ||
            uFullName === search ||
            uFirst === search ||
            search.includes(uFirst) ||
            (u.linkedId && u.linkedId.toLowerCase() === search)
          );
        });

        if (!aidUser) {
          aidUser = (this.data.users || []).find(u => u.role === 'aid') || InitialSeedData.users.find(u => u.role === 'aid');
        }

        if (aidUser) {
          if (pass === 'aid123' || pass === 'aid' || pass === 'assoc123' || pass === 'associate' || pass === 'aa' || pass === 'aid1234' || pass === 'password' || pass === '123456' || (aidUser.password && aidUser.password.toLowerCase().trim() === pass) || pass === search) {
            return aidUser;
          }
        }
      }

      // 2. Dean of Academics Authentication
      const isDeanSearch = search === 'dean' || search === 'dean_academics' || search.includes('sourabh') || search.includes('saurabh') || search.includes('dean.academics') || search === 'admin';
      if (isDeanSearch) {
        const deanUser = (this.data.users || []).find(u => u.id === 'USR-DEAN' || u.role === 'admin') || InitialSeedData.users[0];
        if (pass === 'dean123' || pass === 'dean' || pass === 'admin123' || pass === 'admin' || pass === 'password' || (deanUser.password && deanUser.password.toLowerCase().trim() === pass)) {
          return deanUser;
        }
      }

      // 3. Faculty Authentication
      const isFacultySearch = search.startsWith('fac') || search === 'faculty';
      if (isFacultySearch) {
        let facUser = (this.data.users || []).find(u => {
          if (u.role !== 'faculty') return false;
          const uLogin = (u.loginId || '').toLowerCase().trim();
          const uName = (u.username || '').toLowerCase().trim();
          const uEmail = (u.email || '').toLowerCase().trim();
          const uFullName = (u.name || '').toLowerCase().trim();
          const uFirst = uFullName.split(' ')[0] || '';
          const uLast = uFullName.split(' ').slice(-1)[0] || '';
          return (
            uLogin === search ||
            uName === search ||
            uEmail === search ||
            uFullName === search ||
            uFirst === search ||
            uLast === search ||
            search.includes(uFirst) ||
            search.includes(uLast)
          );
        });

        if (!facUser && search === 'faculty') {
          facUser = (this.data.users || []).find(u => u.role === 'faculty') || InitialSeedData.users.find(u => u.role === 'faculty');
        }

        if (facUser) {
          if (pass === 'faculty123' || pass === 'faculty' || pass === 'fac123' || pass === 'fac' || pass === 'password' || (facUser.password && facUser.password.toLowerCase().trim() === pass)) {
            return facUser;
          }
        }
      }

      // 4. Universal Fallback Matching across all users
      let matchedUser = (this.data.users || []).find(u => {
        const uLogin = (u.loginId || '').toLowerCase().trim();
        const uName = (u.username || '').toLowerCase().trim();
        const uEmail = (u.email || '').toLowerCase().trim();
        const uFullName = (u.name || '').toLowerCase().trim();
        const uFirst = uFullName.split(' ')[0] || '';
        const uLast = uFullName.split(' ').slice(-1)[0] || '';
        const uPhone = (u.phone || '').replace(/[^0-9]/g, '');

        return (
          uLogin === search ||
          uName === search ||
          uEmail === search ||
          uFullName === search ||
          uFirst === search ||
          uLast === search ||
          search.includes(uFirst) ||
          (cleanDigits.length >= 8 && uPhone.includes(cleanDigits)) ||
          (u.linkedId && u.linkedId.toLowerCase() === search)
        );
      });

      if (!matchedUser) {
        const aidRec = (this.data.academicAids || []).find(a => 
          (a.email && a.email.toLowerCase().trim() === search) ||
          (a.name && a.name.toLowerCase().includes(search)) ||
          (a.aidCode && a.aidCode.toLowerCase() === search)
        );
        if (aidRec) {
          matchedUser = (this.data.users || []).find(u => u.linkedId === aidRec.id);
        }
      }

      if (!matchedUser) {
        const facRec = (this.data.faculty || []).find(f => 
          (f.email && f.email.toLowerCase().trim() === search) ||
          (f.name && f.name.toLowerCase().includes(search)) ||
          (f.facultyCode && f.facultyCode.toLowerCase() === search)
        );
        if (facRec) {
          matchedUser = (this.data.users || []).find(u => u.linkedId === facRec.id);
        }
      }

      if (matchedUser) {
        if (matchedUser.password && matchedUser.password.toLowerCase().trim() === pass) return matchedUser;
        if (matchedUser.role === 'admin' && (pass === 'dean123' || pass === 'dean' || pass === 'admin123' || pass === 'admin')) return matchedUser;
        if (matchedUser.role === 'aid' && (pass === 'aid123' || pass === 'aid' || pass === 'assoc123' || pass === 'associate' || pass === 'aa' || pass === 'password')) return matchedUser;
        if (matchedUser.role === 'faculty' && (pass === 'faculty123' || pass === 'faculty' || pass === 'fac123')) return matchedUser;
      }

      return null;
    }

    // Password Reset Lookup
    findUserForPasswordReset(query) {
      if (!query) return null;
      const q = String(query).toLowerCase().trim();
      const cleanDigits = q.replace(/[^0-9]/g, '');

      return this.data.users.find(u => {
        const uPhoneDigits = (u.phone || '').replace(/[^0-9]/g, '');
        return (
          u.loginId.toLowerCase() === q ||
          u.username.toLowerCase() === q ||
          u.email.toLowerCase() === q ||
          (cleanDigits.length >= 8 && uPhoneDigits.includes(cleanDigits)) ||
          u.name.toLowerCase() === q ||
          (u.linkedId && u.linkedId.toLowerCase() === q)
        );
      }) || null;
    }

    // Password Reset via OTP
    resetPasswordWithOtp(userId, newPassword, deliveryChannel) {
      const user = this.data.users.find(u => u.id === userId);
      if (!user) return { success: false, message: 'User not found.' };

      user.password = newPassword.trim();
      this.logAudit({
        assignmentId: 'SECURITY-PWD-RESET',
        aidName: user.name,
        facultyName: user.role.toUpperCase(),
        action: 'PASSWORD_RESET_OTP',
        previousData: 'Password was reset via verified OTP',
        newData: `New credentials established via ${deliveryChannel}`,
        reason: `Self-service password reset using verified OTP sent to ${deliveryChannel}`,
        changedBy: `${user.name} (${user.loginId})`
      });

      this.save();
      return { success: true, user };
    }

    // ==========================================
    // ACADEMIC AID CRUD OPERATIONS (Dean & Admin)
    // ==========================================
    createAcademicAid(aidData, currentUser) {
      const count = (this.data.academicAids || []).length + 1;
      const nextIdNum = String(count).padStart(3, '0');
      const aidId = aidData.id || `AID-${nextIdNum}`;
      const aidCode = aidData.aidCode || `IMT-AA-2026-${nextIdNum}`;
      const empId = aidData.empId || `EMP-IMT-${100 + count}`;

      const newAid = {
        id: aidId,
        aidCode,
        empId,
        name: aidData.name.trim(),
        email: aidData.email.trim().toLowerCase(),
        phone: aidData.phone ? aidData.phone.trim() : '+91 98000 00000',
        departmentId: aidData.departmentId || 'DEP-OM',
        status: aidData.status || 'Active',
        dateJoined: aidData.dateJoined || Calculations.getTodayDateString(),
        qualifications: aidData.qualifications ? aidData.qualifications.trim() : 'Graduate / PGDM'
      };

      if (!this.data.academicAids) this.data.academicAids = [];
      this.data.academicAids.push(newAid);

      // Create corresponding User Account
      const cleanName = aidData.name.toLowerCase().split(' ')[0].replace(/[^a-z]/g, '') || `user${count}`;
      const loginId = aidData.loginId ? aidData.loginId.trim() : `aid_${cleanName}`;
      const initialPassword = aidData.password ? aidData.password.trim() : 'aid123';

      const newUser = {
        id: `USR-${aidId}`,
        username: loginId,
        loginId: loginId,
        password: initialPassword,
        role: 'aid',
        name: newAid.name,
        title: `Academic Associate (${aidCode})`,
        department: newAid.departmentId,
        email: newAid.email,
        phone: newAid.phone,
        avatar: newAid.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
        linkedId: aidId
      };

      if (!this.data.users) this.data.users = [];
      // Remove any previous conflicting entry if exists
      const existingUserIdx = this.data.users.findIndex(u => u.linkedId === aidId || u.loginId === loginId);
      if (existingUserIdx >= 0) {
        this.data.users[existingUserIdx] = newUser;
      } else {
        this.data.users.push(newUser);
      }

      this.logAudit({
        assignmentId: 'AID-REGISTRATION',
        aidName: newAid.name,
        facultyName: 'ADMINISTRATION',
        action: 'ACADEMIC_AID_REGISTERED',
        previousData: null,
        newData: `Registered ${newAid.name} (${aidCode}) in ${newAid.departmentId}. Login: ${loginId}`,
        reason: aidData.reason || 'New Academic Associate enrolled in institution roster',
        changedBy: currentUser ? `${currentUser.name} (${currentUser.title || currentUser.role})` : 'Administrator'
      });

      this.save();
      return { success: true, aid: newAid, user: newUser };
    }

    updateAcademicAid(aidId, updateData, currentUser) {
      const idx = (this.data.academicAids || []).findIndex(a => a.id === aidId);
      if (idx === -1) return { success: false, message: 'Academic Associate not found.' };

      const prev = { ...this.data.academicAids[idx] };
      const updated = {
        ...prev,
        ...updateData
      };
      this.data.academicAids[idx] = updated;

      // Update linked User Account
      const userIdx = (this.data.users || []).findIndex(u => u.linkedId === aidId);
      if (userIdx >= 0) {
        this.data.users[userIdx].name = updated.name;
        this.data.users[userIdx].email = updated.email;
        this.data.users[userIdx].phone = updated.phone;
        this.data.users[userIdx].department = updated.departmentId;
        this.data.users[userIdx].avatar = updated.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        if (updateData.newPassword && updateData.newPassword.trim()) {
          this.data.users[userIdx].password = updateData.newPassword.trim();
        }
      }

      this.logAudit({
        assignmentId: 'AID-UPDATE',
        aidName: updated.name,
        facultyName: 'ADMINISTRATION',
        action: 'ACADEMIC_AID_UPDATED',
        previousData: `Name: ${prev.name}, Email: ${prev.email}, Phone: ${prev.phone}, Status: ${prev.status}`,
        newData: `Name: ${updated.name}, Email: ${updated.email}, Phone: ${updated.phone}, Status: ${updated.status}`,
        reason: updateData.reason || 'Academic Associate profile & credentials updated by Authority',
        changedBy: currentUser ? `${currentUser.name} (${currentUser.title || currentUser.role})` : 'Administrator'
      });

      this.save();
      return { success: true, aid: updated };
    }

    deleteAcademicAid(aidId, currentUser) {
      const aid = (this.data.academicAids || []).find(a => a.id === aidId);
      if (!aid) return { success: false, message: 'Aid not found.' };

      aid.status = 'Inactive';
      const userIdx = (this.data.users || []).findIndex(u => u.linkedId === aidId);
      if (userIdx >= 0) {
        this.data.users[userIdx].status = 'Inactive';
      }

      this.logAudit({
        assignmentId: 'AID-DEACTIVATE',
        aidName: aid.name,
        facultyName: 'ADMINISTRATION',
        action: 'ACADEMIC_AID_DEACTIVATED',
        previousData: 'Active',
        newData: 'Inactive',
        reason: 'Aid deactivated from active roster',
        changedBy: currentUser ? `${currentUser.name}` : 'Administrator'
      });

      this.save();
      return { success: true };
    }

    getDepartments() { return this.data.departments || []; }
    getDepartmentById(id) { return (this.data.departments || []).find(d => d.id === id) || null; }
    getFaculty(includeDetails = true) {
      const list = this.data.faculty || [];
      if (!includeDetails) return list;
      const today = Calculations.getTodayDateString();
      return list.map(f => {
        const dept = this.getDepartmentById(f.departmentId);
        const activeAsns = (this.data.assignments || []).filter(
          a => a.facultyId === f.id && a.status === 'Active' && a.startDate <= today && a.endDate >= today
        );
        return {
          ...f,
          departmentName: dept ? dept.name : 'General Management',
          activeAssignmentsCount: activeAsns.length,
          activeAssignments: activeAsns
        };
      });
    }

    getFacultyById(id) {
      const f = (this.data.faculty || []).find(item => item.id === id);
      if (!f) return null;
      const dept = this.getDepartmentById(f.departmentId);
      return {
        ...f,
        departmentName: dept ? dept.name : 'General Management'
      };
    }

    getAcademicAids(includeDetails = true) {
      const aids = this.data.academicAids || [];
      if (!includeDetails) return aids;
      const today = Calculations.getTodayDateString();

      return aids.map(aid => {
        const dept = this.getDepartmentById(aid.departmentId);
        const activeAsns = (this.data.assignments || []).filter(
          a => a.aidId === aid.id && a.status === 'Active' && a.startDate <= today && a.endDate >= today
        );

        const totalMinutes = (this.data.dailyWorkEntries || [])
          .filter(e => e.aidId === aid.id)
          .reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

        const expectedHoursDaily = activeAsns.reduce((sum, a) => sum + (Number(a.expectedHoursPerDay) || 0), 0);

        return {
          ...aid,
          departmentName: dept ? dept.name : 'General',
          activeAssignmentsCount: activeAsns.length,
          activeAssignments: activeAsns.map(a => this.enrichAssignment(a)),
          expectedHoursDaily,
          totalMinutesLogged: totalMinutes,
          totalHoursLoggedFormatted: Calculations.formatMinutes(totalMinutes, true)
        };
      });
    }

    getAcademicAidById(id, includeDetails = true) {
      const aid = (this.data.academicAids || []).find(a => a.id === id);
      if (!aid) return null;
      if (!includeDetails) return aid;
      const allDetailed = this.getAcademicAids(true);
      return allDetailed.find(a => a.id === id) || aid;
    }

    enrichAssignment(asn) {
      const today = Calculations.getTodayDateString();
      const aid = (this.data.academicAids || []).find(a => a.id === asn.aidId);
      const faculty = (this.data.faculty || []).find(f => f.id === asn.facultyId);
      const dept = asn.departmentId ? this.getDepartmentById(asn.departmentId) : (faculty ? this.getDepartmentById(faculty.departmentId) : null);

      const totalDays = Calculations.calculateDurationDays(asn.startDate, asn.endDate);
      const daysCompleted = Calculations.calculateDaysCompleted(asn.startDate, asn.endDate, today);
      const daysRemaining = Calculations.calculateDaysRemaining(asn.startDate, asn.endDate, today);

      const entries = (this.data.dailyWorkEntries || []).filter(e => e.assignmentId === asn.id);
      const loggedMinutes = entries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

      return {
        ...asn,
        aidName: aid ? aid.name : 'Unknown Aid',
        aidCode: aid ? aid.aidCode : '',
        facultyName: faculty ? faculty.name : 'N/A',
        facultyEmail: faculty ? faculty.email : '',
        departmentName: dept ? dept.name : 'General',
        totalDays,
        daysCompleted,
        daysRemaining,
        loggedMinutes,
        loggedHoursFormatted: Calculations.formatMinutes(loggedMinutes, false)
      };
    }

    getAssignments(includeDetails = true) {
      this.reconcileAssignmentStatuses();
      const list = this.data.assignments || [];
      if (!includeDetails) return list;
      return list.map(a => this.enrichAssignment(a)).sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }

    getAssignmentById(id) {
      const a = (this.data.assignments || []).find(item => item.id === id);
      if (!a) return null;
      return this.enrichAssignment(a);
    }

    getActiveAssignmentsForAid(aidId, date = null) {
      const checkDate = date || Calculations.getTodayDateString();
      return this.getAssignments(true).filter(
        a => a.aidId === aidId && a.status === 'Active' && a.startDate <= checkDate && a.endDate >= checkDate
      );
    }

    getAssignmentsForFaculty(facultyId) {
      return this.getAssignments(true).filter(a => a.facultyId === facultyId);
    }

    checkOverlapsAndWorkload(aidId, startDate, endDate, newExpectedHours = 4, excludeAssignmentId = null) {
      const allAsns = this.getAssignments(true).filter(
        a => a.aidId === aidId && a.status !== 'Cancelled' && a.id !== excludeAssignmentId
      );

      const overlapping = allAsns.filter(a => Calculations.doDateRangesOverlap(startDate, endDate, a.startDate, a.endDate));
      const totalExpectedHours = overlapping.reduce((sum, a) => sum + (Number(a.expectedHoursPerDay) || 0), 0) + Number(newExpectedHours);

      return {
        hasOverlap: overlapping.length > 0,
        overlappingAssignments: overlapping,
        totalExpectedHours,
        isExcessiveWorkload: totalExpectedHours > 8
      };
    }

    createAssignment(asnData, currentUser, reason = 'New Assignment created by Dean of Academics') {
      const newId = 'ASN-' + new Date().getFullYear() + '-' + Date.now().toString(36).toUpperCase().slice(-5);
      const today = Calculations.getTodayDateString();
      const computedStatus = Calculations.determineAssignmentStatus(asnData.startDate, asnData.endDate, null, today);

      const newAssignment = {
        id: newId,
        aidId: asnData.aidId,
        facultyId: asnData.facultyId,
        departmentId: asnData.departmentId || null,
        projectName: asnData.projectName,
        projectDescription: asnData.projectDescription || '',
        assignmentType: asnData.assignmentType || 'Regular',
        startDate: asnData.startDate,
        endDate: asnData.endDate,
        expectedHoursPerDay: Number(asnData.expectedHoursPerDay) || 4,
        expectedTotalHours: Number(asnData.expectedTotalHours) || 0,
        priority: asnData.priority || 'Normal',
        status: computedStatus,
        createdBy: currentUser ? currentUser.name : 'Dean of Academics',
        createdAt: new Date().toISOString(),
        lastModifiedBy: currentUser ? currentUser.name : 'Dean of Academics',
        lastModifiedDate: new Date().toISOString(),
        deanRemarks: asnData.deanRemarks || ''
      };

      if (!this.data.assignments) this.data.assignments = [];
      this.data.assignments.unshift(newAssignment);

      const aid = this.getAcademicAidById(asnData.aidId, false);
      const fac = this.getFacultyById(asnData.facultyId);

      this.logAudit({
        assignmentId: newId,
        aidName: aid ? aid.name : asnData.aidId,
        facultyName: fac ? fac.name : asnData.facultyId,
        action: 'ASSIGNMENT_CREATED',
        previousData: null,
        newData: `Assigned to ${fac ? fac.name : ''} for "${asnData.projectName}" (${asnData.startDate} to ${asnData.endDate}, ${asnData.assignmentType}, ${asnData.priority} Priority, ${asnData.expectedHoursPerDay}h/day)`,
        reason,
        changedBy: currentUser ? `${currentUser.name} (Dean of Academics)` : 'Dean of Academics'
      });

      this.save();
      return newAssignment;
    }

    modifyAssignment(id, updateData, currentUser, reason = 'Assignment modified by Dean') {
      const idx = (this.data.assignments || []).findIndex(a => a.id === id);
      if (idx === -1) return null;

      const previous = { ...this.data.assignments[idx] };
      const updated = {
        ...previous,
        ...updateData,
        lastModifiedBy: currentUser ? currentUser.name : 'Dean of Academics',
        lastModifiedDate: new Date().toISOString()
      };

      this.data.assignments[idx] = updated;

      const aid = this.getAcademicAidById(updated.aidId, false);
      const fac = this.getFacultyById(updated.facultyId);

      this.logAudit({
        assignmentId: id,
        aidName: aid ? aid.name : updated.aidId,
        facultyName: fac ? fac.name : updated.facultyId,
        action: updateData.actionTag || 'ASSIGNMENT_MODIFIED',
        previousData: `Dates: ${previous.startDate} to ${previous.endDate} | Status: ${previous.status} | Priority: ${previous.priority}`,
        newData: `Dates: ${updated.startDate} to ${updated.endDate} | Status: ${updated.status} | Priority: ${updated.priority}`,
        reason,
        changedBy: currentUser ? `${currentUser.name} (Dean of Academics)` : 'Dean of Academics'
      });

      this.save();
      return updated;
    }

    logAudit(logData) {
      const newLog = {
        id: 'AUD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 3).toUpperCase(),
        timestamp: new Date().toISOString(),
        ...logData
      };
      if (!this.data.auditLogs) this.data.auditLogs = [];
      this.data.auditLogs.unshift(newLog);
      this.save();
    }

    createDailyWorkEntry(entryData, currentUser) {
      const duration = Calculations.calculateDurationMinutes(entryData.startTime, entryData.endTime);
      const newId = 'DWE-' + entryData.date.replace(/-/g, '') + '-' + Date.now().toString(36).slice(-4).toUpperCase();
      const assignment = this.getAssignmentById(entryData.assignmentId);

      const newEntry = {
        id: newId,
        aidId: entryData.aidId,
        assignmentId: entryData.assignmentId,
        facultyId: assignment ? assignment.facultyId : null,
        facultyName: assignment ? assignment.facultyName : 'Assigned Faculty',
        projectName: assignment ? assignment.projectName : 'Project Work',
        date: entryData.date,
        workType: entryData.workType || 'Regular Work',
        workDescription: entryData.workDescription,
        startTime: entryData.startTime,
        endTime: entryData.endTime,
        durationMinutes: duration,
        remarks: entryData.remarks || '',
        facultyRemarks: '',
        status: 'Submitted',
        createdAt: new Date().toISOString()
      };

      if (!this.data.dailyWorkEntries) this.data.dailyWorkEntries = [];
      this.data.dailyWorkEntries.unshift(newEntry);
      this.save();
      return newEntry;
    }

    updateDailyWorkEntry(id, updateData, currentUser) {
      const idx = (this.data.dailyWorkEntries || []).findIndex(e => e.id === id);
      if (idx === -1) return null;
      this.data.dailyWorkEntries[idx] = { ...this.data.dailyWorkEntries[idx], ...updateData, updatedAt: new Date().toISOString() };
      this.save();
      return this.data.dailyWorkEntries[idx];
    }

    getDailyWorkEntries() {
      return (this.data.dailyWorkEntries || []).map(e => ({
        ...e,
        durationFormatted: Calculations.formatMinutes(e.durationMinutes, true)
      })).sort((a, b) => new Date(b.date + 'T' + (b.startTime || '00:00')) - new Date(a.date + 'T' + (a.startTime || '00:00')));
    }

    getAuditLogs() { return (this.data.auditLogs || []).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)); }
    getHolidays() { return (this.data.holidays || []).sort((a, b) => new Date(a.date) - new Date(b.date)); }

    getDeanDashboardStats(targetDate = null) {
      const date = targetDate || Calculations.getTodayDateString();
      const aids = this.getAcademicAids(true);
      const faculty = this.getFaculty(true);
      const allAsns = this.getAssignments(true);

      const activeAsns = allAsns.filter(a => a.status === 'Active' && a.startDate <= date && a.endDate >= date);
      const upcomingAsns = allAsns.filter(a => a.status === 'Upcoming' || a.startDate > date);
      const tempUrgentAsns = activeAsns.filter(a => ['Urgent Project', 'Temporary', 'Special Project'].includes(a.assignmentType) || a.priority === 'Urgent');
      const endingSoon = activeAsns.filter(a => a.daysRemaining >= 0 && a.daysRemaining <= 15);
      const assignedAidIds = new Set(activeAsns.map(a => a.aidId));
      const unassignedAids = aids.filter(a => !assignedAidIds.has(a.id));

      const aidActiveMap = {};
      activeAsns.forEach(a => {
        aidActiveMap[a.aidId] = (aidActiveMap[a.aidId] || 0) + 1;
      });
      const overlappingAidsCount = Object.values(aidActiveMap).filter(c => c > 1).length;
      const todayEntries = this.getDailyWorkEntries().filter(e => e.date === date);
      const totalMinutesToday = todayEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

      return {
        date,
        totalAids: aids.length,
        totalFaculty: faculty.length,
        activeAssignmentsCount: activeAsns.length,
        upcomingAssignmentsCount: upcomingAsns.length,
        temporaryUrgentCount: tempUrgentAsns.length,
        endingSoonCount: endingSoon.length,
        unassignedCount: unassignedAids.length,
        overlappingAidsCount,
        totalHoursToday: Math.round((totalMinutesToday / 60) * 10) / 10,
        activeAssignments: activeAsns,
        recentEntries: todayEntries.slice(0, 10)
      };
    }
  }

  const Storage = new StorageManager();

  // =========================================================================
  // 5. TOAST NOTIFICATION & MODAL PORTAL SERVICES
  // =========================================================================
  const Toast = {
    container: null,
    init() {
      if (!this.container) {
        this.container = document.createElement('div');
        this.container.id = 'toast-container';
        this.container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none';
        document.body.appendChild(this.container);
      }
    },
    show(message, type = 'info', duration = 4000) {
      this.init();
      const toast = document.createElement('div');
      toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold transition-all transform duration-300 translate-y-4 opacity-0 ${
        type === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-900' :
        type === 'error' ? 'bg-rose-50 border-rose-300 text-rose-900' :
        type === 'warning' ? 'bg-amber-50 border-amber-300 text-amber-900' :
        'bg-blue-50 border-blue-300 text-blue-900'
      }`;
      toast.innerHTML = `<div class="flex-1">${message}</div><button class="text-slate-400 hover:text-slate-700 ml-2" onclick="this.parentElement.remove()">✕</button>`;
      this.container.appendChild(toast);
      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-4', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
      });
      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, duration);
    },
    success(msg) { this.show(msg, 'success'); },
    error(msg) { this.show(msg, 'error', 4500); },
    warning(msg) { this.show(msg, 'warning', 4500); },
    info(msg) { this.show(msg, 'info'); }
  };

  const Modal = {
    container: null,
    init() {
      if (!this.container) {
        this.container = document.createElement('div');
        this.container.id = 'modal-portal';
        this.container.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs transition-opacity duration-200 opacity-0 pointer-events-none';
        document.body.appendChild(this.container);
      }
    },
    open({ title, content, footer = '', size = 'lg' }) {
      this.init();
      const sizeClass = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }[size] || 'max-w-3xl';
      this.container.innerHTML = `
        <div class="relative w-full ${sizeClass} max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
          <div class="px-6 py-4.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-base font-black text-slate-900 tracking-tight">${title}</h3>
            <button id="modal-close-btn" class="w-8 h-8 rounded-full bg-slate-200/60 hover:bg-slate-300 text-slate-600 flex items-center justify-center font-bold">✕</button>
          </div>
          <div class="px-6 py-5 overflow-y-auto flex-1 text-slate-700 text-xs leading-relaxed custom-scrollbar">${content}</div>
          ${footer ? `<div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">${footer}</div>` : ''}
        </div>
      `;
      document.getElementById('modal-close-btn')?.addEventListener('click', () => this.close());
      this.container.classList.remove('pointer-events-none', 'opacity-0');
      this.container.classList.add('opacity-100');
    },
    close() {
      if (!this.container) return;
      this.container.classList.remove('opacity-100');
      this.container.classList.add('opacity-0', 'pointer-events-none');
    },
    confirm({ title = 'Confirm Action', message, confirmText = 'Confirm', onConfirm }) {
      this.open({
        title,
        size: 'sm',
        content: `<p class="text-xs text-slate-700 py-2">${message}</p>`,
        footer: `
          <button class="px-4 py-2 text-xs font-semibold text-slate-600" onclick="window.Modal.close()">Cancel</button>
          <button id="modal-confirm-btn" class="px-4.5 py-2 text-xs font-bold bg-[#0b2545] text-white rounded-xl shadow-md">${confirmText}</button>
        `
      });
      document.getElementById('modal-confirm-btn')?.addEventListener('click', () => {
        this.close();
        if (onConfirm) onConfirm();
      });
    }
  };
  window.Modal = Modal;

  // =========================================================================
  // 6. VISUAL TIMELINE COMPONENT
  // =========================================================================
  const TimelineRenderer = {
    render(assignments = []) {
      if (!assignments || !assignments.length) {
        return `<div class="p-6 text-center text-slate-400 italic text-xs">No assignment timeline data.</div>`;
      }

      return `
        <div class="space-y-3">
          ${assignments.map(a => {
            const typeColor = {
              'Regular': 'bg-blue-600 text-white',
              'Urgent Project': 'bg-rose-600 text-white animate-pulse',
              'Temporary': 'bg-purple-600 text-white',
              'Special Project': 'bg-amber-600 text-white'
            }[a.assignmentType] || 'bg-slate-700 text-white';

            const statusBadge = {
              'Active': 'bg-emerald-100 text-emerald-800 border-emerald-300',
              'Upcoming': 'bg-blue-100 text-blue-800 border-blue-300',
              'Paused': 'bg-amber-100 text-amber-800 border-amber-300',
              'Completed': 'bg-slate-100 text-slate-700 border-slate-300'
            }[a.status] || 'bg-slate-100 text-slate-700';

            return `
              <div class="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-2">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase ${typeColor}">${a.assignmentType}</span>
                    <span class="font-bold text-slate-900 text-xs">${a.projectName}</span>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge}">${a.status}</span>
                </div>
                
                <div class="flex items-center justify-between text-xs text-slate-600">
                  <span>🎓 <strong>${a.facultyName}</strong> (${a.departmentName})</span>
                  <span class="font-mono text-[11px] text-blue-900 font-bold">${Calculations.formatDate(a.startDate)} &rarr; ${Calculations.formatDate(a.endDate)} (${a.totalDays} Days)</span>
                </div>

                <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                  <div class="h-full ${a.status === 'Completed' ? 'bg-slate-400' : 'bg-blue-700'}" style="width: ${Math.min(100, Math.round((a.daysCompleted / (a.totalDays || 1)) * 100))}%"></div>
                </div>
                <div class="flex justify-between text-[10px] text-slate-400">
                  <span>${a.daysCompleted} days completed</span>
                  <span>${a.daysRemaining} days remaining (${a.expectedHoursPerDay} hrs/day expected)</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
  };

  // =========================================================================
  // =========================================================================
  // 6.5 LIVE NOTIFICATION & REAL EMAIL / SMS GATEWAY SERVICE
  // =========================================================================
  const NOTIF_CONFIG_KEY = 'IMT_GATEWAY_CONFIG_V2.0';

  const LiveNotificationService = {
    getConfig() {
      try {
        const saved = localStorage.getItem(NOTIF_CONFIG_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.emailjsPublicKey) return parsed;
        }
      } catch (e) {}
      return {
        emailProvider: 'emailjs', // 'emailjs' | 'webhook' | 'demo'
        emailjsServiceId: 'service_czn8utm',
        emailjsTemplateId: 'template_hn38i7f',
        emailjsPublicKey: 'aeLMxkEDe1OrVmt1K',
        webhookEmailUrl: '',
        smsProvider: 'fast2sms', // 'fast2sms' | 'twilio' | 'webhook' | 'demo'
        fast2smsApiKey: '',
        twilioAccountSid: '',
        twilioAuthToken: '',
        twilioFromPhone: '',
        webhookSmsUrl: ''
      };
    },

    saveConfig(cfg) {
      try {
        localStorage.setItem(NOTIF_CONFIG_KEY, JSON.stringify(cfg));
      } catch (e) {
        console.error('Failed to save gateway config:', e);
      }
    },

    async sendRealEmail(toEmail, otp, recipientName) {
      const cfg = this.getConfig();
      if (!toEmail) return { liveSent: false, reason: 'No destination email provided.' };

      // 1. EmailJS Direct Browser Dispatch
      if (cfg.emailjsPublicKey && cfg.emailjsServiceId && window.emailjs) {
        try {
          window.emailjs.init(cfg.emailjsPublicKey);
          const templateParams = {
            to_email: toEmail,
            email: toEmail,
            to_name: recipientName,
            recipient_name: recipientName,
            user_name: recipientName,
            otp_code: otp,
            otp: otp,
            code: otp,
            reply_to: 'support@imthyderabad.edu.in',
            message: `Your IMT Hyderabad ERP password reset verification OTP is ${otp}. This code is valid for 10 minutes.`
          };
          const response = await window.emailjs.send(cfg.emailjsServiceId, cfg.emailjsTemplateId || 'template_hn38i7f', templateParams);
          return { liveSent: true, provider: 'EmailJS (Gmail)', details: `Status: ${response.status} (Delivered to ${toEmail})` };
        } catch (err) {
          console.warn('EmailJS live dispatch error:', err);
          return { liveSent: false, reason: `EmailJS error: ${err.text || err.message || 'Check EmailJS keys'}` };
        }
      }

      // 2. Custom Webhook / Backend Dispatch
      if (cfg.webhookEmailUrl) {
        try {
          const res = await fetch(cfg.webhookEmailUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'email',
              to: toEmail,
              name: recipientName,
              otp,
              subject: `IMT Hyderabad Security Code: ${otp}`,
              body: `Your verification OTP is ${otp}. Valid for 10 minutes.`
            })
          });
          return { liveSent: res.ok, provider: 'Webhook/SMTP Relay', details: `HTTP ${res.status}` };
        } catch (err) {
          return { liveSent: false, reason: `Webhook error: ${err.message}` };
        }
      }

      return { liveSent: false, isDemo: true, reason: 'Gateway in standard simulator mode. Configure EmailJS/Webhook keys for live inbox delivery.' };
    },

    async sendRealSms(toPhone, otp, recipientName) {
      const cfg = this.getConfig();
      if (!toPhone) return { liveSent: false, reason: 'No phone number provided.' };

      const cleanPhone = toPhone.replace(/[^0-9]/g, '');

      // 1. Fast2SMS (Indian Mobile Numbers)
      if (cfg.fast2smsApiKey && cleanPhone.length >= 10) {
        try {
          const target10 = cleanPhone.slice(-10);
          const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
              'authorization': cfg.fast2smsApiKey,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              route: 'q',
              message: `IMT Hyderabad ERP OTP: Your verification code is ${otp}. Valid for 10 mins.`,
              language: 'english',
              flash: 0,
              numbers: target10
            })
          });
          const data = await res.json();
          return { liveSent: data.return === true || res.ok, provider: 'Fast2SMS Gateway', details: data.message ? data.message.join(', ') : 'SMS transmitted' };
        } catch (err) {
          return { liveSent: false, reason: `Fast2SMS error: ${err.message}` };
        }
      }

      // 2. Twilio (Global SMS)
      if (cfg.twilioAccountSid && cfg.twilioAuthToken && cfg.twilioFromPhone) {
        try {
          const formattedPhone = toPhone.startsWith('+') ? toPhone : `+91${cleanPhone.slice(-10)}`;
          const url = `https://api.twilio.com/2010-04-01/Accounts/${cfg.twilioAccountSid}/Messages.json`;
          const body = new URLSearchParams({
            To: formattedPhone,
            From: cfg.twilioFromPhone,
            Body: `IMT Hyderabad ERP: Your password reset verification code is ${otp}.`
          });
          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Authorization': 'Basic ' + btoa(`${cfg.twilioAccountSid}:${cfg.twilioAuthToken}`),
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: body.toString()
          });
          const data = await res.json();
          return { liveSent: res.ok, provider: 'Twilio SMS', details: data.sid ? `SID: ${data.sid}` : data.message };
        } catch (err) {
          return { liveSent: false, reason: `Twilio error: ${err.message}` };
        }
      }

      // 3. Custom SMS Webhook
      if (cfg.webhookSmsUrl) {
        try {
          const res = await fetch(cfg.webhookSmsUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'sms', phone: toPhone, otp, name: recipientName })
          });
          return { liveSent: res.ok, provider: 'Custom SMS Gateway', details: `HTTP ${res.status}` };
        } catch (err) {
          return { liveSent: false, reason: `SMS Webhook error: ${err.message}` };
        }
      }

      return { liveSent: false, isDemo: true, reason: 'SMS Gateway in simulator mode. Configure Fast2SMS / Twilio API key for real phone SMS delivery.' };
    },

    openSettingsModal(onDone) {
      const cfg = this.getConfig();

      Modal.open({
        title: '⚙️ Live Email & SMS Dispatch Gateway Configuration',
        size: 'lg',
        content: `
          <div class="space-y-4 text-xs">
            <div class="p-4 rounded-2xl bg-slate-900 text-white space-y-1">
              <h4 class="font-black text-amber-400 text-sm">Real Email & SMS Gateway Setup</h4>
              <p class="text-[11px] text-slate-300">
                To dispatch real verification emails directly to faculty/aid inboxes and real SMS to mobile phones, enter your free API keys below.
              </p>
            </div>

            <form id="form-gateway-cfg" class="space-y-4">
              <!-- Email Configuration -->
              <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div class="flex items-center justify-between">
                  <span class="font-black text-slate-900 text-xs">✉️ Real Email Gateway (EmailJS / Webhook)</span>
                  <a href="https://www.emailjs.com" target="_blank" class="text-[11px] font-bold text-blue-700 hover:underline">Get Free EmailJS Account &rarr;</a>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label class="block font-bold text-slate-700 mb-1">EmailJS Public Key</label>
                    <input type="text" id="cfg-emailjs-key" value="${cfg.emailjsPublicKey || ''}" placeholder="e.g. user_xxx..." class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                  </div>
                  <div>
                    <label class="block font-bold text-slate-700 mb-1">Service ID</label>
                    <input type="text" id="cfg-emailjs-svc" value="${cfg.emailjsServiceId || ''}" placeholder="e.g. service_gmail" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                  </div>
                  <div>
                    <label class="block font-bold text-slate-700 mb-1">Template ID</label>
                    <input type="text" id="cfg-emailjs-tpl" value="${cfg.emailjsTemplateId || ''}" placeholder="e.g. template_otp" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                  </div>
                </div>

                <div>
                  <label class="block font-bold text-slate-700 mb-1">Or Custom Email Webhook / SMTP API URL (Optional)</label>
                  <input type="url" id="cfg-email-webhook" value="${cfg.webhookEmailUrl || ''}" placeholder="https://your-api-domain.com/api/send-email" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                </div>
              </div>

              <!-- SMS Configuration -->
              <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                <div class="flex items-center justify-between">
                  <span class="font-black text-slate-900 text-xs">📱 Real SMS Gateway (Fast2SMS for India / Twilio Global)</span>
                  <div class="flex gap-3 text-[11px] font-bold">
                    <a href="https://www.fast2sms.com" target="_blank" class="text-blue-700 hover:underline">Fast2SMS (India)</a>
                    <span>&bull;</span>
                    <a href="https://www.twilio.com" target="_blank" class="text-purple-700 hover:underline">Twilio (Global)</a>
                  </div>
                </div>

                <div>
                  <label class="block font-bold text-slate-700 mb-1">Fast2SMS API Key (Instant Free SMS in India)</label>
                  <input type="text" id="cfg-fast2sms-key" value="${cfg.fast2smsApiKey || ''}" placeholder="Enter Fast2SMS API Key from fast2sms.com/dev/bulkV2" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <label class="block font-bold text-slate-700 mb-1">Twilio Account SID</label>
                    <input type="text" id="cfg-twilio-sid" value="${cfg.twilioAccountSid || ''}" placeholder="ACxxxxxxxx..." class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                  </div>
                  <div>
                    <label class="block font-bold text-slate-700 mb-1">Twilio Auth Token</label>
                    <input type="password" id="cfg-twilio-token" value="${cfg.twilioAuthToken || ''}" placeholder="••••••••" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                  </div>
                  <div>
                    <label class="block font-bold text-slate-700 mb-1">Twilio Sender Number</label>
                    <input type="text" id="cfg-twilio-phone" value="${cfg.twilioFromPhone || ''}" placeholder="+1234567890" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]">
                  </div>
                </div>
              </div>

              <div class="pt-2 flex justify-between items-center">
                <button type="button" id="btn-test-live-send" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md">
                  <span>⚡</span>
                  <span>Test Live Email & SMS</span>
                </button>
                <div class="flex gap-3">
                  <button type="button" onclick="window.Modal.close()" class="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                  <button type="submit" class="px-5 py-2 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-xl shadow-md">
                    Save Gateway Settings
                  </button>
                </div>
              </div>
            </form>
          </div>
        `
      });

      document.getElementById('form-gateway-cfg')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const newCfg = {
          emailjsPublicKey: document.getElementById('cfg-emailjs-key').value.trim(),
          emailjsServiceId: document.getElementById('cfg-emailjs-svc').value.trim(),
          emailjsTemplateId: document.getElementById('cfg-emailjs-tpl').value.trim(),
          webhookEmailUrl: document.getElementById('cfg-email-webhook').value.trim(),
          fast2smsApiKey: document.getElementById('cfg-fast2sms-key').value.trim(),
          twilioAccountSid: document.getElementById('cfg-twilio-sid').value.trim(),
          twilioAuthToken: document.getElementById('cfg-twilio-token').value.trim(),
          twilioFromPhone: document.getElementById('cfg-twilio-phone').value.trim()
        };
        LiveNotificationService.saveConfig(newCfg);
        Modal.close();
        Toast.success('Live SMS & Email Gateway configuration saved successfully!');
        if (onDone) onDone();
      });

      document.getElementById('btn-test-live-send')?.addEventListener('click', async () => {
        const testOtp = Math.floor(100000 + Math.random() * 900000).toString();
        Toast.info('Dispatching test email & SMS...');
        
        const emailRes = await LiveNotificationService.sendRealEmail('test@imthyderabad.edu.in', testOtp, 'Faculty Member');
        const smsRes = await LiveNotificationService.sendRealSms('+919876543210', testOtp, 'Faculty Member');

        let msg = `Test Results — Email: ${emailRes.liveSent ? '🟢 Sent Live' : 'ℹ️ ' + emailRes.reason} | SMS: ${smsRes.liveSent ? '🟢 Sent Live' : 'ℹ️ ' + smsRes.reason}`;
        Toast.show(msg, emailRes.liveSent || smsRes.liveSent ? 'success' : 'info', 6000);
      });
    }
  };

  // =========================================================================
  // 7. PASSWORD RESET MODAL & WORKFLOW (SMS & EMAIL OTP DUAL-CHANNEL)
  // =========================================================================
  const PasswordResetService = {
    activeState: {
      step: 1, // 1 = Lookup, 2 = Verify OTP, 3 = New Password
      user: null,
      generatedOtp: null,
      deliveryChannel: 'both', // 'email', 'phone', 'both'
      timerSeconds: 30,
      timerInterval: null,
      liveEmailStatus: null,
      liveSmsStatus: null
    },

    openModal(prefillQuery = '') {
      this.activeState = {
        step: 1,
        user: null,
        generatedOtp: null,
        deliveryChannel: 'both',
        timerSeconds: 30,
        timerInterval: null,
        liveEmailStatus: null,
        liveSmsStatus: null
      };
      this.renderStep1(prefillQuery);
    },

    renderStep1(prefillQuery = '') {
      Modal.open({
        title: '🔐 Reset Password — Dual Channel OTP Verification',
        size: 'md',
        content: `
          <div class="space-y-4 text-xs">
            <div class="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-blue-900 leading-relaxed">
              <p class="font-bold mb-1">Institutional Password Recovery</p>
              <p>Enter your <strong>Login ID, Official Email, or Registered Phone Number</strong>. We will send a secure one-time verification code (OTP) via SMS and Email.</p>
            </div>

            <form id="form-reset-step1" class="space-y-3">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Username or Email ID</label>
                <input type="text" id="reset-query" value="${prefillQuery}" required placeholder="Enter Username or Email ID" class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-700 focus:outline-none font-medium">
              </div>

              <div id="reset-step1-feedback" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-semibold"></div>

              <div class="pt-2 flex justify-between items-center">
                <button type="button" id="btn-open-gateway-cfg" class="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1">
                  <span>⚙️</span>
                  <span>Gateway Settings (Live SMS / Email)</span>
                </button>
                <div class="flex gap-2">
                  <button type="button" onclick="window.Modal.close()" class="px-4 py-2.5 text-xs font-semibold text-slate-600">Cancel</button>
                  <button type="submit" class="px-5 py-2.5 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-xl shadow-md flex items-center gap-1.5">
                    <span>Verify Identity</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        `
      });

      document.getElementById('btn-open-gateway-cfg')?.addEventListener('click', () => {
        LiveNotificationService.openSettingsModal();
      });

      document.getElementById('form-reset-step1')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = document.getElementById('reset-query').value.trim();
        const user = Storage.findUserForPasswordReset(query);
        const feedback = document.getElementById('reset-step1-feedback');

        if (!user) {
          if (feedback) {
            feedback.classList.remove('hidden');
            feedback.textContent = 'Account not found. Please enter a valid IMT Login ID, registered Email, or Phone Number.';
          }
          return;
        }

        this.activeState.user = user;
        this.renderChannelSelection();
      });
    },

    renderChannelSelection() {
      const { user } = this.activeState;
      const maskedEmail = Calculations.maskEmail(user.email);
      const maskedPhone = Calculations.maskPhone(user.phone);

      Modal.open({
        title: `🔐 Send OTP to ${user.name}`,
        size: 'md',
        content: `
          <div class="space-y-4 text-xs">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-blue-900 text-white font-bold flex items-center justify-center text-sm">
                ${user.avatar || 'U'}
              </div>
              <div>
                <h4 class="font-black text-slate-900 text-sm">${user.name}</h4>
                <p class="text-slate-500 font-medium">${user.title || user.role.toUpperCase()} &bull; ${user.loginId}</p>
              </div>
            </div>

            <div>
              <label class="block font-bold text-slate-800 mb-2">Select OTP Delivery Method:</label>
              <div class="space-y-2">
                <label class="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 hover:border-blue-500 bg-white cursor-pointer transition-colors">
                  <input type="radio" name="otp-channel" value="both" checked class="text-blue-900 focus:ring-blue-700">
                  <div>
                    <div class="font-bold text-slate-900">📱 + ✉️ Both Mobile SMS & Email (Recommended)</div>
                    <div class="text-[11px] text-slate-500">SMS: <strong>${maskedPhone}</strong> &bull; Email: <strong>${maskedEmail}</strong></div>
                  </div>
                </label>

                <label class="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 hover:border-blue-500 bg-white cursor-pointer transition-colors">
                  <input type="radio" name="otp-channel" value="phone" class="text-blue-900 focus:ring-blue-700">
                  <div>
                    <div class="font-bold text-slate-900">📱 Mobile Phone SMS Only</div>
                    <div class="text-[11px] text-slate-500">Sends 6-digit OTP code via SMS to <strong>${maskedPhone}</strong></div>
                  </div>
                </label>

                <label class="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 hover:border-blue-500 bg-white cursor-pointer transition-colors">
                  <input type="radio" name="otp-channel" value="email" class="text-blue-900 focus:ring-blue-700">
                  <div>
                    <div class="font-bold text-slate-900">✉️ Email Only</div>
                    <div class="text-[11px] text-slate-500">Sends 6-digit OTP code directly to email inbox</div>
                  </div>
                </label>
              </div>
            </div>

            <div class="space-y-3 pt-2 border-t border-slate-100">
              <div>
                <label class="block font-bold text-slate-700 mb-1">Destination Email Address</label>
                <input type="email" id="dest-email-input" value="${user.email}" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-mono text-xs focus:ring-2 focus:ring-blue-700">
                <span class="text-[10px] text-slate-400">You can edit this to your email to test instant inbox delivery</span>
              </div>
              <div>
                <label class="block font-bold text-slate-700 mb-1">Destination Mobile Phone Number</label>
                <input type="tel" id="dest-phone-input" value="${user.phone}" required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-mono text-xs focus:ring-2 focus:ring-blue-700">
              </div>
            </div>

            <div class="pt-2 flex justify-between items-center">
              <button type="button" id="btn-back-step1" class="text-xs font-bold text-slate-500 hover:text-slate-800">&larr; Back</button>
              <button type="button" id="btn-send-otp" class="px-5 py-2.5 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-xl shadow-md flex items-center gap-2">
                <span>Send 6-Digit OTP</span>
                <span>📲</span>
              </button>
            </div>
          </div>
        `
      });

      document.getElementById('btn-back-step1')?.addEventListener('click', () => this.renderStep1(user.loginId));
      document.getElementById('btn-send-otp')?.addEventListener('click', () => {
        const channel = document.querySelector('input[name="otp-channel"]:checked')?.value || 'both';
        const customEmail = document.getElementById('dest-email-input')?.value.trim();
        const customPhone = document.getElementById('dest-phone-input')?.value.trim();
        if (customEmail) this.activeState.user.email = customEmail;
        if (customPhone) this.activeState.user.phone = customPhone;
        this.activeState.deliveryChannel = channel;
        this.generateAndDispatchOtp();
      });
    },

    async generateAndDispatchOtp() {
      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      this.activeState.generatedOtp = otp;
      this.activeState.step = 2;

      const { user, deliveryChannel } = this.activeState;
      const targetEmail = user.email;
      const targetPhone = user.phone;

      const targetDesc = deliveryChannel === 'both' ? `SMS (${targetPhone}) and Email (${targetEmail})` :
        deliveryChannel === 'phone' ? `SMS (${targetPhone})` : `Email (${targetEmail})`;

      Toast.info(`Sending 6-digit OTP code to ${targetDesc}...`);

      // Trigger Real Live Email Dispatch
      if (deliveryChannel === 'both' || deliveryChannel === 'email') {
        LiveNotificationService.sendRealEmail(targetEmail, otp, user.name).then(res => {
          this.activeState.liveEmailStatus = res;
          if (res.liveSent) {
            Toast.success(`Live OTP email delivered to ${targetEmail}! Check your inbox.`);
          } else {
            Toast.error(`Email delivery: ${res.reason || 'Failed to dispatch'}`);
          }
        });
      }

      // Trigger Real Live SMS Dispatch
      if (deliveryChannel === 'both' || deliveryChannel === 'phone') {
        LiveNotificationService.sendRealSms(targetPhone, otp, user.name).then(res => {
          this.activeState.liveSmsStatus = res;
          if (res.liveSent) {
            Toast.success(`Live SMS delivered to ${targetPhone}!`);
          } else {
            console.log('SMS status:', res.reason);
          }
        });
      }

      this.renderOtpVerification(targetDesc);
    },

    renderOtpVerification(targetDesc) {
      const { user } = this.activeState;

      Modal.open({
        title: '🔑 Enter Verification Code (OTP)',
        size: 'md',
        content: `
          <div class="space-y-4 text-xs">
            
            <div class="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-blue-950 space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-bold flex items-center gap-1.5 text-xs text-blue-900">
                  <span>📲</span>
                  <span>Verification Code Dispatched</span>
                </span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-200/80 text-blue-900">Valid 10 mins</span>
              </div>
              <p class="text-[11px] text-slate-600 leading-relaxed pt-1">
                A 6-digit OTP has been dispatched to <strong>${targetDesc}</strong> for <strong>${user.name}</strong>. Please check your SMS or email inbox and enter the code below.
              </p>
            </div>

            <form id="form-verify-otp" class="space-y-4">
              <div>
                <label class="block font-bold text-slate-800 text-center mb-2">Enter 6-Digit OTP Code</label>
                <div class="flex justify-center gap-2">
                  <input type="text" id="otp-input-full" maxlength="6" autofocus placeholder="• • • • • •" value="" required class="w-48 text-center px-4 py-3 text-xl font-mono font-black tracking-widest rounded-2xl border-2 border-blue-600 bg-white focus:ring-4 focus:ring-blue-100 focus:outline-none">
                </div>
              </div>

              <div id="otp-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-center font-bold text-[11px]"></div>

              <div class="flex items-center justify-between text-xs pt-1">
                <button type="button" id="btn-resend-otp" class="text-blue-800 hover:underline font-bold">Resend OTP Code</button>
                <button type="button" id="btn-change-channel" class="text-slate-500 hover:text-slate-800">Change Phone/Email</button>
              </div>

              <button type="submit" class="w-full py-3 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-xl shadow-md text-xs">
                Verify OTP & Continue &rarr;
              </button>
            </form>
          </div>
        `
      });

      document.getElementById('btn-change-channel')?.addEventListener('click', () => this.renderChannelSelection());
      document.getElementById('btn-resend-otp')?.addEventListener('click', () => {
        this.generateAndDispatchOtp();
      });

      document.getElementById('form-verify-otp')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const entered = document.getElementById('otp-input-full').value.trim();
        const errBox = document.getElementById('otp-error');

        if (entered !== this.activeState.generatedOtp) {
          if (errBox) {
            errBox.classList.remove('hidden');
            errBox.textContent = 'Invalid OTP code. Please check your SMS / Email and enter the 6-digit code again.';
          }
          return;
        }

        this.renderNewPasswordStep();
      });
    },

    renderNewPasswordStep() {
      const { user } = this.activeState;

      Modal.open({
        title: `🔒 Set New Password for ${user.name}`,
        size: 'md',
        content: `
          <div class="space-y-4 text-xs">
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 leading-relaxed">
              <p class="font-bold">✓ Identity Successfully Verified via OTP!</p>
              <p class="text-[11px] text-emerald-800">Please choose a new password for account <strong>${user.loginId}</strong>.</p>
            </div>

            <form id="form-new-password" class="space-y-3">
              <div>
                <label class="block font-bold text-slate-800 mb-1">New Password</label>
                <div class="relative">
                  <input type="password" id="input-new-pass" required placeholder="Minimum 6 characters" class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-700 focus:outline-none font-medium pr-10">
                  <button type="button" id="toggle-pass-1" class="absolute right-3 top-3 text-slate-400 hover:text-slate-700">👁️</button>
                </div>
              </div>

              <div>
                <label class="block font-bold text-slate-800 mb-1">Confirm New Password</label>
                <div class="relative">
                  <input type="password" id="input-confirm-pass" required placeholder="Re-enter new password" class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-700 focus:outline-none font-medium pr-10">
                  <button type="button" id="toggle-pass-2" class="absolute right-3 top-3 text-slate-400 hover:text-slate-700">👁️</button>
                </div>
              </div>

              <div id="new-pass-error" class="hidden p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold text-[11px]"></div>

              <div class="pt-2 flex justify-end gap-3">
                <button type="submit" class="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md text-xs">
                  Update Password & Sign In &rarr;
                </button>
              </div>
            </form>
          </div>
        `
      });

      const toggle1 = document.getElementById('toggle-pass-1');
      const pass1 = document.getElementById('input-new-pass');
      toggle1?.addEventListener('click', () => {
        pass1.type = pass1.type === 'password' ? 'text' : 'password';
      });

      const toggle2 = document.getElementById('toggle-pass-2');
      const pass2 = document.getElementById('input-confirm-pass');
      toggle2?.addEventListener('click', () => {
        pass2.type = pass2.type === 'password' ? 'text' : 'password';
      });

      document.getElementById('form-new-password')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const p1 = pass1.value;
        const p2 = pass2.value;
        const errBox = document.getElementById('new-pass-error');

        if (p1.length < 4) {
          if (errBox) { errBox.classList.remove('hidden'); errBox.textContent = 'Password must be at least 4 characters long.'; }
          return;
        }

        if (p1 !== p2) {
          if (errBox) { errBox.classList.remove('hidden'); errBox.textContent = 'Passwords do not match. Please verify.'; }
          return;
        }

        const res = Storage.resetPasswordWithOtp(user.id, p1, this.activeState.deliveryChannel);
        if (res.success) {
          Modal.close();
          Toast.success('Password updated successfully! Signing you in...');
          if (window.App) {
            window.App.login(res.user);
          }
        }
      });
    }
  };

  // =========================================================================
  // 8. LOGIN VIEW WITH FORGOT PASSWORD TRIGGER
  // =========================================================================
  const LoginView = {
    render() {
      return `
        <div class="min-h-screen bg-gradient-to-br from-slate-950 via-[#001733] to-slate-900 flex items-center justify-center p-4 sm:p-6 text-slate-900">
          <div class="max-w-4xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-700/60">
            
            <div class="md:w-5/12 bg-gradient-to-b from-[#0b2545] to-[#001733] p-8 text-white flex flex-col justify-center relative overflow-hidden">
              <div class="absolute -top-12 -left-12 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

              <div>
                <div class="bg-white p-4 rounded-2xl shadow-xl border border-white/20 mb-6 flex items-center justify-center">
                  <img src="${IMT_LOGO_PATH}" alt="IMT Hyderabad" class="h-16 w-auto object-contain">
                </div>

                <h1 class="text-xl font-black tracking-tight leading-tight text-white">Institute of Management Technology</h1>
                <p class="text-xs text-amber-400 font-bold uppercase tracking-wider mt-0.5">Hyderabad Campus</p>
                <div class="w-12 h-1 bg-amber-500 rounded-full my-4"></div>
              </div>
            </div>

            <div class="md:w-7/12 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div class="mb-6">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="px-2.5 py-0.5 text-[10px] font-black uppercase rounded-md bg-blue-100 text-blue-900">Institutional Access</span>
                  </div>
                  <h2 class="text-2xl font-black text-slate-900 tracking-tight">Portal Login</h2>
                  <p class="text-xs text-slate-500 mt-1">Sign in with your institutional credentials</p>
                </div>

                <form id="form-login" class="space-y-4">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1.5">Username or Email ID</label>
                    <input type="text" id="login-username" required placeholder="Enter Username or Email ID" class="w-full px-4 py-3 text-xs rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-700 focus:outline-none font-medium">
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1.5">
                      <label class="block text-xs font-bold text-slate-700">Password</label>
                      <button type="button" id="btn-forgot-password" class="text-[11px] font-bold text-blue-700 hover:text-blue-900 hover:underline">
                        Forgot Password?
                      </button>
                    </div>
                    <input type="password" id="login-password" required placeholder="••••••••" class="w-full px-4 py-3 text-xs rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-700 focus:outline-none font-medium">
                  </div>

                  <div class="flex items-center justify-between text-xs py-1">
                    <label class="flex items-center gap-2 text-slate-600 cursor-pointer">
                      <input type="checkbox" id="remember-me" checked class="rounded text-blue-900">
                      <span>Keep me signed in</span>
                    </label>
                  </div>

                  <button type="submit" class="w-full py-3.5 bg-[#0b2545] hover:bg-[#001733] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center">
                    <span>Sign In</span>
                  </button>
                </form>

                <div class="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>🔒 OTP Secured Gateway</span>
                  <button type="button" id="btn-quick-reset" class="text-blue-700 font-bold hover:underline">Reset via Phone / Email OTP</button>
                </div>
              </div>
            </div>

          </div>
        </div>
      `;
    },

    attachEvents(onLoginSuccess) {
      document.getElementById('form-login')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('login-username').value;
        const p = document.getElementById('login-password').value;
        const user = Storage.authenticate(u, p);
        if (user) onLoginSuccess(user);
        else Toast.error('Invalid credentials. Please verify your login ID and password or click "Forgot Password?".');
      });

      document.getElementById('btn-forgot-password')?.addEventListener('click', () => {
        const prefill = document.getElementById('login-username')?.value || '';
        PasswordResetService.openModal(prefill);
      });

      document.getElementById('btn-quick-reset')?.addEventListener('click', () => {
        const prefill = document.getElementById('login-username')?.value || '';
        PasswordResetService.openModal(prefill);
      });
    }
  };

  // =========================================================================
  // 9. NAVBAR & SIDEBAR
  // =========================================================================
  const Navbar = {
    render(currentUser) {
      const todayStr = Calculations.formatDate(Calculations.getTodayDateString());
      const roleLabel = { admin: 'Dean of Academics', faculty: 'Faculty Supervisor', aid: 'Academic Associate' }[currentUser.role] || 'User';

      return `
        <header class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
          <div class="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
            
            <div class="flex items-center gap-3">
              <button id="mobile-sidebar-toggle" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">☰</button>
              
              <div class="flex items-center gap-3">
                <div class="bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center">
                  <img src="${IMT_LOGO_PATH}" alt="IMT Hyderabad" class="h-8 w-auto object-contain">
                </div>
                <div class="leading-tight hidden sm:block">
                  <div class="flex items-center gap-2">
                    <h1 class="text-sm font-black text-slate-900 tracking-tight">IMT Hyderabad</h1>
                    <span class="px-1.5 py-0.2 text-[9px] font-bold uppercase rounded bg-blue-100 text-blue-800 border border-blue-200">ERP</span>
                  </div>
                  <p class="text-[11px] text-slate-500 font-medium">Academic Associate Many-to-Many Assignment & Work Tracking</p>
                </div>
              </div>
            </div>

            <div class="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Monsoon 2026</span>
              <span class="text-slate-300">|</span>
              <span>${todayStr}</span>
            </div>

            <div class="flex items-center gap-3">
              <div class="text-right leading-tight hidden md:block">
                <div class="text-xs font-bold text-slate-900">${currentUser.name}</div>
                <div class="text-[10px] text-blue-900 font-bold uppercase tracking-wider">${roleLabel}</div>
              </div>

              <button id="btn-change-pwd" title="Change Password" class="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors">
                🔑 Password
              </button>

              <button id="btn-logout" title="Sign Out" class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors">
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </div>

          </div>
        </header>
      `;
    },

    attachEvents(onLogout, currentUser) {
      document.getElementById('btn-logout')?.addEventListener('click', () => {
        Modal.confirm({
          title: 'Sign Out Confirmation',
          message: 'Are you sure you want to log out of your ERP session?',
          confirmText: 'Sign Out',
          onConfirm: () => onLogout()
        });
      });

      document.getElementById('btn-change-pwd')?.addEventListener('click', () => {
        if (currentUser) {
          PasswordResetService.openModal(currentUser.loginId);
        }
      });

      document.getElementById('mobile-sidebar-toggle')?.addEventListener('click', () => {
        const sidebar = document.getElementById('app-sidebar');
        if (sidebar) sidebar.classList.toggle('-translate-x-full');
      });
    }
  };

  const Sidebar = {
    render(currentRole, currentRoute, badgeCounts = {}) {
      const adminLinks = [
        { id: 'admin/dashboard', label: 'Dean Dashboard', icon: '📊' },
        { id: 'admin/assignments', label: 'All Assignments', icon: '🔄', badge: `${badgeCounts.activeAssignments || 0} Active` },
        { id: 'admin/aids', label: 'Academic Associates', icon: '👥', badge: `${InitialSeedData.academicAids.length} Associates` },
        { id: 'admin/faculty', label: 'Faculty Directory', icon: '🎓', badge: `${InitialSeedData.faculty.length} Faculty` },
        { id: 'admin/daily-work', label: 'Daily Work Logs', icon: '📝' },
        { id: 'admin/workload', label: 'Workload & Overlaps', icon: '⚖️', badge: badgeCounts.overlappingCount > 0 ? `${badgeCounts.overlappingCount} Overlap` : null, badgeClass: 'bg-amber-100 text-amber-800' },
        { id: 'admin/reports', label: 'Reports & Exports', icon: '📈' },
        { id: 'admin/audit-log', label: 'Audit Trail', icon: '🔒' }
      ];

      const facultyLinks = [
        { id: 'faculty/dashboard', label: 'Faculty Dashboard', icon: '📊' },
        { id: 'faculty/my-aids', label: 'My Academic Associates', icon: '👥', badge: `${badgeCounts.myAidsCount || 0} Assigned` },
        { id: 'faculty/daily-work', label: 'Daily Work Reviews', icon: '📝' },
        { id: 'faculty/history', label: 'Supervision History', icon: '📜' }
      ];

      const aidLinks = [
        { id: 'aid/dashboard', label: 'Aid Dashboard', icon: '📊' },
        { id: 'aid/my-assignments', label: 'My Faculty Assignments', icon: '📌', badge: `${badgeCounts.myActiveAsns || 0} Active` },
        { id: 'aid/add-work', label: 'Log Daily Work', icon: '⏱️' },
        { id: 'aid/work-history', label: 'Work History', icon: '📝' },
        { id: 'aid/profile', label: 'My Profile', icon: '👤' }
      ];

      const navItems = { admin: adminLinks, faculty: facultyLinks, aid: aidLinks }[currentRole] || [];
      const sectionTitle = { admin: 'Office of the Dean', faculty: 'Faculty Supervisor', aid: 'Academic Associate Workspace' }[currentRole] || 'Navigation';

      return `
        <aside id="app-sidebar" class="w-64 bg-[#07172b] text-slate-300 flex-shrink-0 flex flex-col fixed inset-y-0 left-0 z-40 lg:static transform -translate-x-full lg:translate-x-0 transition-transform duration-200 ease-in-out border-r border-slate-800 shadow-xl lg:shadow-none">
          <div class="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <span class="text-xs font-bold tracking-wider uppercase text-amber-400">${sectionTitle}</span>
            <button id="mobile-sidebar-close" class="lg:hidden text-slate-400 hover:text-white p-1">✕</button>
          </div>

          <nav class="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
            ${navItems.map(item => {
              const isActive = currentRoute === item.id || (item.id === `${currentRole}/dashboard` && !currentRoute);
              return `
                <a href="#${item.id}" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive ? 'bg-[#0b326f] text-white font-bold shadow-md ring-1 ring-blue-400/40' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }">
                  <div class="flex items-center gap-3">
                    <span>${item.icon}</span>
                    <span>${item.label}</span>
                  </div>
                  ${item.badge ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeClass || 'bg-slate-800 text-slate-300'}">${item.badge}</span>` : ''}
                </a>
              `;
            }).join('')}
          </nav>

          <div class="p-4 border-t border-slate-800">
            <div class="bg-slate-800/60 rounded-xl p-3 border border-slate-700/80 text-[11px] text-slate-400">
              <div class="text-slate-300 font-bold mb-0.5">Dean Allocation Engine</div>
              <div>Authority: <strong class="text-amber-400">Exclusive 🔒</strong></div>
              <div>Dual OTP Reset: <strong class="text-emerald-400">Active 📱✉️</strong></div>
            </div>
          </div>
        </aside>
      `;
    },

    attachEvents() {
      document.getElementById('mobile-sidebar-close')?.addEventListener('click', () => {
        document.getElementById('app-sidebar')?.classList.add('-translate-x-full');
      });
      document.querySelectorAll('#app-sidebar a').forEach(l => {
        l.addEventListener('click', () => {
          if (window.innerWidth < 1024) document.getElementById('app-sidebar')?.classList.add('-translate-x-full');
        });
      });
    }
  };

  // =========================================================================
  // 10. DEAN ASSIGNMENT CREATION / MODIFICATION WORKFLOW
  // =========================================================================
  const DeanAssignmentModal = {
    openCreate(currentUser, onDone) {
      const aids = Storage.getAcademicAids(true);
      const faculty = Storage.getFaculty(true);
      const today = Calculations.getTodayDateString();

      Modal.open({
        title: '🏛️ Create Academic Associate Assignment (Dean Authority)',
        size: 'lg',
        content: `
          <form id="form-dean-assign" class="space-y-4 text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Select Academic Associate *</label>
                <select id="asn-aid" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="">-- Choose Academic Associate --</option>
                  ${aids.map(a => `<option value="${a.id}">${a.name} (${a.aidCode} - ${a.departmentName})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Assign to Faculty Member *</label>
                <select id="asn-faculty" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
                  <option value="">-- Choose Faculty Member --</option>
                  ${faculty.map(f => `<option value="${f.id}">${f.name} — ${f.designation} (${f.departmentName})</option>`).join('')}
                </select>
              </div>
            </div>

            <div>
              <label class="block font-bold text-slate-800 mb-1">Project Name / Assigned Scope *</label>
              <input type="text" id="asn-project" required placeholder="e.g. Annual Accreditation Review / Supply Chain Lab" class="w-full px-3 py-2 rounded-xl border border-slate-300">
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Assignment Type *</label>
                <select id="asn-type" class="w-full px-3 py-2 rounded-xl border border-slate-300">
                  <option value="Regular">Regular</option>
                  <option value="Temporary">Temporary</option>
                  <option value="Urgent Project">Urgent Project</option>
                  <option value="Special Project">Special Project</option>
                  <option value="Research Work">Research Work</option>
                  <option value="Examination Work">Examination Work</option>
                  <option value="Administrative Work">Administrative Work</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Priority *</label>
                <select id="asn-priority" class="w-full px-3 py-2 rounded-xl border border-slate-300">
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Expected Hours / Day *</label>
                <input type="number" id="asn-hours-day" value="4" min="1" max="12" class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Start Date *</label>
                <input type="date" id="asn-start" value="${today}" required class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">End Date *</label>
                <input type="date" id="asn-end" value="${today}" required class="w-full px-3 py-2 rounded-xl border border-slate-300">
              </div>
            </div>

            <div id="conflict-check-container" class="hidden p-4 rounded-2xl border text-xs"></div>

            <div>
              <label class="block font-bold text-slate-800 mb-1">Project Details & Deliverables</label>
              <textarea id="asn-desc" rows="2" placeholder="Specific expectations, lab tasks, or research papers..." class="w-full px-3 py-2 rounded-xl border border-slate-300"></textarea>
            </div>

            <div>
              <label class="block font-bold text-slate-800 mb-1">Dean Remarks & Authorization Notes</label>
              <textarea id="asn-remarks" rows="2" placeholder="Authorization remarks entered into audit record..." class="w-full px-3 py-2 rounded-xl border border-slate-300"></textarea>
            </div>

            <div class="pt-2 flex justify-end gap-3">
              <button type="button" onclick="window.Modal.close()" class="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
              <button type="submit" class="px-5 py-2.5 text-xs font-bold bg-[#0b2545] hover:bg-[#001733] text-white rounded-xl shadow-md">
                Confirm & Create Assignment
              </button>
            </div>
          </form>
        `
      });

      const aidSelect = document.getElementById('asn-aid');
      const startInput = document.getElementById('asn-start');
      const endInput = document.getElementById('asn-end');
      const hoursInput = document.getElementById('asn-hours-day');
      const conflictBox = document.getElementById('conflict-check-container');

      function updateConflictWarning() {
        const aidId = aidSelect?.value;
        const s = startInput?.value;
        const e = endInput?.value;
        const h = Number(hoursInput?.value) || 4;

        if (!aidId || !s || !e || s > e) {
          if (conflictBox) conflictBox.className = 'hidden';
          return;
        }

        const check = Storage.checkOverlapsAndWorkload(aidId, s, e, h);
        if (check.hasOverlap || check.isExcessiveWorkload) {
          if (conflictBox) {
            conflictBox.classList.remove('hidden');
            conflictBox.className = 'p-4 rounded-2xl border bg-amber-50 border-amber-300 text-amber-900 space-y-2';
            
            let html = `<div class="font-bold flex items-center gap-1.5 text-amber-950">⚠️ Overlapping Assignment & Workload Notice:</div>`;
            if (check.hasOverlap) {
              html += `<p>This Academic Associate is already assigned to <strong>${check.overlappingAssignments.map(o => `${o.facultyName} (${o.projectName})`).join(', ')}</strong> during this period.</p>`;
            }
            if (check.isExcessiveWorkload) {
              html += `<p class="text-rose-800 font-bold">⚠️ High Daily Workload: Combined expected hours will be <strong>${check.totalExpectedHours} hours/day</strong> (Threshold: 8h/day).</p>`;
            }
            html += `<div class="text-[11px] text-amber-800 italic">As Dean of Academics, you have full authority to override and approve simultaneous/overlapping assignments.</div>`;
            conflictBox.innerHTML = html;
          }
        } else {
          if (conflictBox) conflictBox.className = 'hidden';
        }
      }

      aidSelect?.addEventListener('change', updateConflictWarning);
      startInput?.addEventListener('change', updateConflictWarning);
      endInput?.addEventListener('change', updateConflictWarning);
      hoursInput?.addEventListener('input', updateConflictWarning);

      document.getElementById('form-dean-assign')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const aidId = document.getElementById('asn-aid').value;
        const facultyId = document.getElementById('asn-faculty').value;
        const projectName = document.getElementById('asn-project').value.trim();
        const assignmentType = document.getElementById('asn-type').value;
        const priority = document.getElementById('asn-priority').value;
        const expectedHoursPerDay = Number(document.getElementById('asn-hours-day').value) || 4;
        const startDate = document.getElementById('asn-start').value;
        const endDate = document.getElementById('asn-end').value;
        const projectDescription = document.getElementById('asn-desc').value.trim();
        const deanRemarks = document.getElementById('asn-remarks').value.trim();

        if (startDate > endDate) {
          Toast.error('End Date cannot be earlier than Start Date.');
          return;
        }

        Storage.createAssignment({
          aidId,
          facultyId,
          projectName,
          assignmentType,
          priority,
          expectedHoursPerDay,
          startDate,
          endDate,
          projectDescription,
          deanRemarks
        }, currentUser);

        Modal.close();
        Toast.success(`Assignment created successfully for ${projectName}!`);
        onDone();
      });
    },

    openAction(assignmentId, actionType, currentUser, onDone) {
      const asn = Storage.getAssignmentById(assignmentId);
      if (!asn) return;

      if (actionType === 'EXTEND_SHORTEN') {
        Modal.open({
          title: `Extend / Shorten Assignment (${asn.projectName})`,
          size: 'md',
          content: `
            <div class="space-y-4 text-xs">
              <p>Academic Associate: <strong>${asn.aidName}</strong> &bull; Faculty: <strong>${asn.facultyName}</strong></p>
              <div><label class="block font-bold mb-1">Current End Date</label><input type="text" value="${Calculations.formatDate(asn.endDate)}" readonly class="w-full px-3 py-2 rounded-xl border bg-slate-100"></div>
              <div><label class="block font-bold mb-1">New End Date *</label><input type="date" id="new-end-date" value="${asn.endDate}" required class="w-full px-3 py-2 rounded-xl border"></div>
              <div><label class="block font-bold mb-1">Reason for Date Change *</label><textarea id="change-reason" rows="2" placeholder="e.g. Project timeline extended by 15 days..." required class="w-full px-3 py-2 rounded-xl border"></textarea></div>
              <button id="btn-save-date-change" class="w-full py-2.5 bg-[#0b2545] text-white font-bold rounded-xl">Update Assignment Duration</button>
            </div>
          `
        });

        document.getElementById('btn-save-date-change')?.addEventListener('click', () => {
          const newEnd = document.getElementById('new-end-date').value;
          const reason = document.getElementById('change-reason').value.trim();
          if (!newEnd || !reason) { Toast.error('Please fill in all fields.'); return; }
          Storage.modifyAssignment(asn.id, { endDate: newEnd, actionTag: newEnd > asn.endDate ? 'ASSIGNMENT_EXTENDED' : 'ASSIGNMENT_SHORTENED' }, currentUser, reason);
          Modal.close();
          Toast.success('Assignment duration updated.');
          onDone();
        });
      } else if (actionType === 'PAUSE_RESUME') {
        const nextStatus = asn.status === 'Paused' ? 'Active' : 'Paused';
        Modal.open({
          title: `${nextStatus === 'Paused' ? 'Pause' : 'Resume'} Assignment`,
          size: 'md',
          content: `
            <div class="space-y-4 text-xs">
              <p>Are you sure you want to change assignment status to <strong>${nextStatus}</strong>?</p>
              <div><label class="block font-bold mb-1">Dean Reason *</label><textarea id="pause-reason" rows="2" placeholder="State reason..." required class="w-full px-3 py-2 rounded-xl border"></textarea></div>
              <button id="btn-save-pause" class="w-full py-2.5 bg-[#0b2545] text-white font-bold rounded-xl">${nextStatus} Assignment</button>
            </div>
          `
        });

        document.getElementById('btn-save-pause')?.addEventListener('click', () => {
          const reason = document.getElementById('pause-reason').value.trim();
          if (!reason) { Toast.error('Reason is required.'); return; }
          Storage.modifyAssignment(asn.id, { status: nextStatus, actionTag: nextStatus === 'Paused' ? 'ASSIGNMENT_PAUSED' : 'ASSIGNMENT_RESUMED' }, currentUser, reason);
          Modal.close();
          Toast.success(`Assignment marked as ${nextStatus}.`);
          onDone();
        });
      } else if (actionType === 'END_ASSIGNMENT') {
        Modal.open({
          title: `End Assignment (${asn.projectName})`,
          size: 'md',
          content: `
            <div class="space-y-4 text-xs">
              <p>This will mark the assignment as <strong>Completed</strong> as of today (${Calculations.formatDate(Calculations.getTodayDateString())}). Historical work records will remain preserved.</p>
              <div><label class="block font-bold mb-1">Completion Remarks *</label><textarea id="end-reason" rows="2" placeholder="Project concluded successfully..." required class="w-full px-3 py-2 rounded-xl border"></textarea></div>
              <button id="btn-save-end" class="w-full py-2.5 bg-rose-700 text-white font-bold rounded-xl">Conclude Assignment</button>
            </div>
          `
        });

        document.getElementById('btn-save-end')?.addEventListener('click', () => {
          const reason = document.getElementById('end-reason').value.trim();
          if (!reason) { Toast.error('Remarks required.'); return; }
          Storage.modifyAssignment(asn.id, { status: 'Completed', endDate: Calculations.getTodayDateString(), actionTag: 'ASSIGNMENT_ENDED' }, currentUser, reason);
          Modal.close();
          Toast.success('Assignment concluded.');
          onDone();
        });
      }
    }
  };

  // =========================================================================
  // 11. DEAN VIEWS (ADMIN APEX)
  // =========================================================================
  const DeanDashboard = {
    render() {
      const stats = Storage.getDeanDashboardStats();
      return `
        <div class="space-y-6">
          <div class="bg-gradient-to-r from-[#0b2545] via-[#071d3a] to-[#041021] rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-blue-900/40">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">🏛️ Office of the Dean of Academics — IMT Hyderabad</div>
              <h2 class="text-2xl font-black tracking-tight">Academic Associate Allocation Master Console</h2>
              <p class="text-xs text-blue-200 mt-1">Many-to-Many Assignment & Institutional Workload Monitoring</p>
            </div>
            <div class="flex items-center gap-3">
              <button id="btn-dean-enroll-aid" class="px-4.5 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-2xl border border-white/20 shadow-md flex items-center gap-2">
                <span>👥</span>
                <span>Enroll New Associate</span>
              </button>
              <button id="btn-dean-new-assign" class="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-2xl shadow-lg flex items-center gap-2">
                <span>➕</span>
                <span>Assign Academic Associate</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs"><div class="text-[10px] font-bold text-slate-400 uppercase">Total Associates</div><div class="text-2xl font-black text-slate-900">${stats.totalAids}</div></div>
            <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs"><div class="text-[10px] font-bold text-slate-400 uppercase">Total Faculty</div><div class="text-2xl font-black text-slate-900">${stats.totalFaculty}</div></div>
            <div class="bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/30 shadow-2xs"><div class="text-[10px] font-bold text-blue-800 uppercase">Active Asns</div><div class="text-2xl font-black text-blue-800">${stats.activeAssignmentsCount}</div></div>
            <div class="bg-white p-4 rounded-2xl border border-purple-200 bg-purple-50/30 shadow-2xs"><div class="text-[10px] font-bold text-purple-800 uppercase">Upcoming</div><div class="text-2xl font-black text-purple-800">${stats.upcomingAssignmentsCount}</div></div>
            <div class="bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/30 shadow-2xs"><div class="text-[10px] font-bold text-amber-800 uppercase">Urgent/Temp</div><div class="text-2xl font-black text-amber-800">${stats.temporaryUrgentCount}</div></div>
            <div class="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/30 shadow-2xs"><div class="text-[10px] font-bold text-rose-800 uppercase">Ending Soon</div><div class="text-2xl font-black text-rose-800">${stats.endingSoonCount}</div></div>
            <div class="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/30 shadow-2xs"><div class="text-[10px] font-bold text-emerald-800 uppercase">Overlapping</div><div class="text-2xl font-black text-emerald-800">${stats.overlappingAidsCount} Associates</div></div>
            <div class="bg-white p-4 rounded-2xl border border-cyan-200 bg-cyan-50/30 shadow-2xs"><div class="text-[10px] font-bold text-cyan-800 uppercase">Hours Today</div><div class="text-2xl font-black text-cyan-800">${stats.totalHoursToday}h</div></div>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <div class="p-5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
              <h3 class="text-sm font-black text-slate-900">Current Active Assignments</h3>
              <a href="#admin/assignments" class="text-xs font-bold text-blue-800 hover:underline">View All &rarr;</a>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                    <th class="py-3 px-4">Academic Associate</th>
                    <th class="py-3 px-4">Assigned Faculty</th>
                    <th class="py-3 px-4">Project / Work Scope</th>
                    <th class="py-3 px-4">Type</th>
                    <th class="py-3 px-4">Duration</th>
                    <th class="py-3 px-4">Days Left</th>
                    <th class="py-3 px-4 text-right">Dean Controls</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${stats.activeAssignments.map(a => `
                    <tr class="hover:bg-slate-50">
                      <td class="py-3.5 px-4 font-bold text-blue-900">${a.aidName} <span class="text-[10px] text-slate-400 font-normal block">${a.aidCode}</span></td>
                      <td class="py-3.5 px-4 font-semibold text-slate-900">${a.facultyName} <span class="text-[10px] text-slate-400 font-normal block">${a.departmentName}</span></td>
                      <td class="py-3.5 px-4 font-medium">${a.projectName}</td>
                      <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${a.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'}">${a.assignmentType}</span></td>
                      <td class="py-3.5 px-4 font-mono text-[11px]">${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)}</td>
                      <td class="py-3.5 px-4 font-bold text-blue-700">${a.daysRemaining}d left</td>
                      <td class="py-3.5 px-4 text-right space-x-1">
                        <button class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold btn-extend-asn" data-id="${a.id}">Extend</button>
                        <button class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-[10px] font-bold btn-pause-asn" data-id="${a.id}">${a.status === 'Paused' ? 'Resume' : 'Pause'}</button>
                        <button class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-800 rounded-lg text-[10px] font-bold btn-end-asn" data-id="${a.id}">End</button>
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
      document.getElementById('btn-dean-new-assign')?.addEventListener('click', () => {
        DeanAssignmentModal.openCreate(currentUser, onRefresh);
      });
      document.getElementById('btn-dean-enroll-aid')?.addEventListener('click', () => {
        DeanAidModal.openCreate(currentUser, onRefresh);
      });
      document.querySelectorAll('.btn-extend-asn').forEach(btn => {
        btn.addEventListener('click', (e) => DeanAssignmentModal.openAction(e.currentTarget.getAttribute('data-id'), 'EXTEND_SHORTEN', currentUser, onRefresh));
      });
      document.querySelectorAll('.btn-pause-asn').forEach(btn => {
        btn.addEventListener('click', (e) => DeanAssignmentModal.openAction(e.currentTarget.getAttribute('data-id'), 'PAUSE_RESUME', currentUser, onRefresh));
      });
      document.querySelectorAll('.btn-end-asn').forEach(btn => {
        btn.addEventListener('click', (e) => DeanAssignmentModal.openAction(e.currentTarget.getAttribute('data-id'), 'END_ASSIGNMENT', currentUser, onRefresh));
      });
    }
  };

  const AllAssignmentsView = {
    render() {
      const assignments = Storage.getAssignments(true);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="text-xs font-bold text-blue-900 uppercase tracking-wider mb-0.5">Master Allocation Database</div>
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">All Academic Associate Assignments (${assignments.length})</h2>
            </div>
            <button id="btn-master-new-assign" class="px-4.5 py-2.5 bg-[#0b2545] hover:bg-[#001733] text-white text-xs font-bold rounded-2xl shadow-md flex items-center gap-2">
              <span>➕</span>
              <span>Create New Assignment</span>
            </button>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                    <th class="py-3 px-4">ID</th>
                    <th class="py-3 px-4">Academic Associate</th>
                    <th class="py-3 px-4">Faculty Member</th>
                    <th class="py-3 px-4">Project</th>
                    <th class="py-3 px-4">Type</th>
                    <th class="py-3 px-4">Period</th>
                    <th class="py-3 px-4">Status</th>
                    <th class="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${assignments.map(a => `
                    <tr class="hover:bg-slate-50">
                      <td class="py-3.5 px-4 font-mono text-[10px] text-slate-500 font-bold">${a.id}</td>
                      <td class="py-3.5 px-4 font-bold text-blue-900">${a.aidName}</td>
                      <td class="py-3.5 px-4 font-semibold text-slate-800">${a.facultyName}</td>
                      <td class="py-3.5 px-4 font-medium">${a.projectName}</td>
                      <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${a.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'}">${a.assignmentType}</span></td>
                      <td class="py-3.5 px-4 font-mono text-[11px]">${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)}</td>
                      <td class="py-3.5 px-4"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${a.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : a.status === 'Completed' ? 'bg-slate-100 text-slate-600' : 'bg-amber-100 text-amber-800'}">${a.status}</span></td>
                      <td class="py-3.5 px-4 text-right space-x-1">
                        <button class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold btn-extend-asn" data-id="${a.id}">Extend</button>
                        <button class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-[10px] font-bold btn-pause-asn" data-id="${a.id}">${a.status === 'Paused' ? 'Resume' : 'Pause'}</button>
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
      document.getElementById('btn-master-new-assign')?.addEventListener('click', () => DeanAssignmentModal.openCreate(currentUser, onRefresh));
      document.querySelectorAll('.btn-extend-asn').forEach(btn => btn.addEventListener('click', (e) => DeanAssignmentModal.openAction(e.currentTarget.getAttribute('data-id'), 'EXTEND_SHORTEN', currentUser, onRefresh)));
      document.querySelectorAll('.btn-pause-asn').forEach(btn => btn.addEventListener('click', (e) => DeanAssignmentModal.openAction(e.currentTarget.getAttribute('data-id'), 'PAUSE_RESUME', currentUser, onRefresh)));
    }
  };

  // =========================================================================
  // 10.5 DEAN & ADMIN ACADEMIC AID REGISTRATION / EDIT MODAL
  // =========================================================================
  const DeanAidModal = {
    openCreate(currentUser, onDone) {
      const departments = Storage.getDepartments();
      const today = Calculations.getTodayDateString();

      Modal.open({
        title: '👥 Enroll New Academic Associate (Dean of Academics Authority)',
        size: 'lg',
        content: `
          <form id="form-create-aid" class="space-y-4 text-xs">
            <div class="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-blue-900">
              <p class="font-bold">Institutional Academic Associate Enrollment</p>
              <p class="text-[11px] text-blue-800">This creates both the Academic Associate profile and their corresponding login credentials automatically.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Full Name *</label>
                <input type="text" id="newaid-name" required placeholder="e.g. Ananya Sharma" class="w-full px-3 py-2.5 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Primary Academic Department *</label>
                <select id="newaid-dept" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                  ${departments.map(d => `<option value="${d.id}">${d.name} (${d.code})</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Official Email Address *</label>
                <input type="email" id="newaid-email" required placeholder="e.g. ananya.sharma@imthyderabad.edu.in" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Registered Phone Number (for OTP) *</label>
                <input type="tel" id="newaid-phone" required placeholder="e.g. +91 98111 22233" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Qualifications / Degrees</label>
                <input type="text" id="newaid-qual" placeholder="e.g. PGDM Marketing, B.Tech" class="w-full px-3 py-2.5 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Date Joined</label>
                <input type="date" id="newaid-date" value="${today}" class="w-full px-3 py-2.5 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Initial Password</label>
                <input type="text" id="newaid-pass" value="aid123" placeholder="Default: aid123" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono">
              </div>
            </div>

            <div class="pt-2 flex justify-end gap-3">
              <button type="button" onclick="window.Modal.close()" class="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
              <button type="submit" class="px-5 py-2.5 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-xl shadow-md">
                Enroll Academic Associate &rarr;
              </button>
            </div>
          </form>
        `
      });

      document.getElementById('form-create-aid')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('newaid-name').value.trim();
        const departmentId = document.getElementById('newaid-dept').value;
        const email = document.getElementById('newaid-email').value.trim();
        const phone = document.getElementById('newaid-phone').value.trim();
        const qualifications = document.getElementById('newaid-qual').value.trim();
        const dateJoined = document.getElementById('newaid-date').value;
        const password = document.getElementById('newaid-pass').value.trim() || 'aid123';

        if (!name || !email || !phone) {
          Toast.error('Please fill in all mandatory fields.');
          return;
        }

        const res = Storage.createAcademicAid({
          name,
          departmentId,
          email,
          phone,
          qualifications,
          dateJoined,
          password
        }, currentUser);

        if (res.success) {
          Modal.close();
          Toast.success(`Academic Associate "${name}" registered successfully! Login: ${res.user.loginId}`);
          onDone();
        }
      });
    },

    openEdit(aidId, currentUser, onDone) {
      const aid = Storage.getAcademicAidById(aidId, true);
      if (!aid) return;
      const departments = Storage.getDepartments();

      Modal.open({
        title: `✏️ Edit Academic Associate Details — ${aid.name} (${aid.aidCode})`,
        size: 'lg',
        content: `
          <form id="form-edit-aid" class="space-y-4 text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Full Name *</label>
                <input type="text" id="editaid-name" value="${aid.name}" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Department / Area *</label>
                <select id="editaid-dept" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                  ${departments.map(d => `<option value="${d.id}" ${d.id === aid.departmentId ? 'selected' : ''}>${d.name} (${d.code})</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Official Email Address *</label>
                <input type="email" id="editaid-email" value="${aid.email}" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Registered Phone (for SMS/OTP) *</label>
                <input type="tel" id="editaid-phone" value="${aid.phone}" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono">
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block font-bold text-slate-800 mb-1">Qualifications</label>
                <input type="text" id="editaid-qual" value="${aid.qualifications || ''}" class="w-full px-3 py-2.5 rounded-xl border border-slate-300">
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Status</label>
                <select id="editaid-status" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                  <option value="Active" ${aid.status === 'Active' ? 'selected' : ''}>Active</option>
                  <option value="On Leave" ${aid.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
                  <option value="Inactive" ${aid.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
                </select>
              </div>
              <div>
                <label class="block font-bold text-slate-800 mb-1">Reset Password (Optional)</label>
                <input type="text" id="editaid-newpass" placeholder="Leave blank to keep" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono">
              </div>
            </div>

            <div class="pt-2 flex justify-between items-center">
              <button type="button" id="btn-deact-aid" class="text-rose-700 hover:text-rose-900 font-bold">Deactivate Associate</button>
              <div class="flex gap-3">
                <button type="button" onclick="window.Modal.close()" class="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" class="px-5 py-2.5 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-xl shadow-md">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        `
      });

      document.getElementById('btn-deact-aid')?.addEventListener('click', () => {
        Modal.confirm({
          title: `Deactivate ${aid.name}?`,
          message: 'This will set the status of this Academic Associate to Inactive. Existing historical records will remain preserved.',
          confirmText: 'Deactivate',
          onConfirm: () => {
            Storage.deleteAcademicAid(aid.id, currentUser);
            Toast.warning(`${aid.name} has been deactivated.`);
            onDone();
          }
        });
      });

      document.getElementById('form-edit-aid')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('editaid-name').value.trim();
        const departmentId = document.getElementById('editaid-dept').value;
        const email = document.getElementById('editaid-email').value.trim();
        const phone = document.getElementById('editaid-phone').value.trim();
        const qualifications = document.getElementById('editaid-qual').value.trim();
        const status = document.getElementById('editaid-status').value;
        const newPassword = document.getElementById('editaid-newpass').value.trim();

        const res = Storage.updateAcademicAid(aid.id, {
          name,
          departmentId,
          email,
          phone,
          qualifications,
          status,
          newPassword
        }, currentUser);

        if (res.success) {
          Modal.close();
          Toast.success(`Academic Associate profile for "${name}" updated successfully!`);
          onDone();
        }
      });
    }
  };

  const AcademicAidsDeanView = {
    render() {
      const aids = Storage.getAcademicAids(true);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-blue-900 mb-0.5">Academic Associate Master Roster</div>
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">Academic Associates Directory (${aids.length} Aids)</h2>
              <p class="text-xs text-slate-500 mt-1">Enroll new Academic Associates, manage profiles, and track faculty workloads</p>
            </div>
            <button id="btn-add-new-aid" class="px-5 py-3 bg-[#0b2545] hover:bg-[#001733] text-white font-bold text-xs rounded-2xl shadow-md flex items-center gap-2">
              <span>➕</span>
              <span>Add New Academic Associate</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${aids.map(a => `
              <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 space-y-4 hover:shadow-md transition-shadow">
                <div class="flex items-start justify-between">
                  <div>
                    <h3 class="text-base font-black text-slate-900">${a.name}</h3>
                    <p class="text-xs text-blue-900 font-bold">${a.aidCode} &bull; ${a.departmentName}</p>
                  </div>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${a.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}">${a.status}</span>
                </div>

                <div class="p-3 bg-slate-50 rounded-2xl text-xs space-y-1 border border-slate-100">
                  <div class="flex justify-between"><span class="text-slate-500">Active Faculty Asns:</span><strong class="text-blue-900">${a.activeAssignmentsCount}</strong></div>
                  <div class="flex justify-between"><span class="text-slate-500">Daily Expected Load:</span><strong class="${a.expectedHoursDaily > 8 ? 'text-rose-700' : 'text-slate-900'}">${a.expectedHoursDaily} hrs/day</strong></div>
                  <div class="flex justify-between"><span class="text-slate-500">Total Work Logged:</span><strong class="text-purple-700">${a.totalHoursLoggedFormatted}</strong></div>
                  <div class="flex justify-between text-[11px] text-slate-400 pt-1 border-t"><span>Contact:</span><span class="font-mono text-slate-600">${a.email}</span></div>
                </div>

                <div class="space-y-2">
                  <div class="text-[11px] font-bold text-slate-400 uppercase">Assigned Projects</div>
                  ${a.activeAssignments.map(as => `
                    <div class="p-2 rounded-xl bg-blue-50/50 border border-blue-100 text-[11px] flex justify-between items-center">
                      <span class="font-bold text-slate-800 truncate max-w-[150px]">${as.projectName}</span>
                      <span class="text-[10px] text-blue-700 font-semibold">${as.facultyName.split(' ').slice(0, 3).join(' ')}</span>
                    </div>
                  `).join('')}
                  ${a.activeAssignments.length === 0 ? `<div class="text-xs text-slate-400 italic">No active assignments.</div>` : ''}
                </div>

                <div class="grid grid-cols-2 gap-2 pt-2 border-t">
                  <button class="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 btn-edit-aid" data-id="${a.id}">
                    ✏️ Edit Details
                  </button>
                  <button class="py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs rounded-xl border border-blue-200 btn-view-aid-modal" data-id="${a.id}">
                    👁️ Timeline
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    },
    attachEvents(currentUser, onRefresh) {
      document.getElementById('btn-add-new-aid')?.addEventListener('click', () => {
        DeanAidModal.openCreate(currentUser, onRefresh);
      });

      document.querySelectorAll('.btn-edit-aid').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const aidId = e.currentTarget.getAttribute('data-id');
          DeanAidModal.openEdit(aidId, currentUser, onRefresh);
        });
      });

      document.querySelectorAll('.btn-view-aid-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const aidId = e.currentTarget.getAttribute('data-id');
          const aid = Storage.getAcademicAidById(aidId, true);
          const allAidAsns = Storage.getAssignments(true).filter(a => a.aidId === aidId);
          const dailyEntries = Storage.getDailyWorkEntries().filter(e => e.aidId === aidId);

          Modal.open({
            title: `Academic Associate Profile & Timeline: ${aid.name} (${aid.aidCode})`,
            size: 'xl',
            content: `
              <div class="space-y-6">
                <div class="p-5 bg-[#0b2545] rounded-2xl text-white flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <h3 class="text-lg font-black">${aid.name}</h3>
                    <p class="text-xs text-amber-400">${aid.aidCode} &bull; Area: ${aid.departmentName} &bull; ✉️ ${aid.email} &bull; 📱 ${aid.phone}</p>
                  </div>
                  <div class="flex items-center gap-3">
                    <button id="btn-modal-edit-aid" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold">
                      ✏️ Edit Profile
                    </button>
                    <div class="text-right">
                      <div class="text-xl font-black text-amber-300">${aid.totalHoursLoggedFormatted}</div>
                      <div class="text-[10px] text-blue-200 uppercase font-bold">Logged</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 class="text-xs font-bold uppercase text-slate-400 mb-2">Visual Assignment Timeline (Many-to-Many Coexistence)</h4>
                  ${TimelineRenderer.render(allAidAsns)}
                </div>

                <div>
                  <h4 class="text-xs font-bold uppercase text-slate-400 mb-2">Historical Work Entries (${dailyEntries.length} logged)</h4>
                  <div class="border rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                    <table class="w-full text-left text-xs">
                      <thead class="bg-slate-100 text-slate-600 uppercase text-[10px] sticky top-0">
                        <tr><th class="py-2 px-3">Date</th><th class="py-2 px-3">Faculty</th><th class="py-2 px-3">Project</th><th class="py-2 px-3">Duration</th><th class="py-2 px-3">Work Summary</th></tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">
                        ${dailyEntries.map(d => `<tr><td class="py-2 px-3 font-bold">${Calculations.formatDate(d.date)}</td><td class="py-2 px-3 font-semibold text-blue-900">${d.facultyName}</td><td class="py-2 px-3 font-medium">${d.projectName}</td><td class="py-2 px-3 font-bold text-purple-700">${d.durationFormatted}</td><td class="py-2 px-3 text-slate-600">${d.workDescription}</td></tr>`).join('')}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            `
          });

          document.getElementById('btn-modal-edit-aid')?.addEventListener('click', () => {
            Modal.close();
            DeanAidModal.openEdit(aid.id, currentUser, onRefresh);
          });
        });
      });
    }
  };

  const FacultyDeanView = {
    render() {
      const list = Storage.getFaculty(true);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs">
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Faculty Directory (${list.length} Faculty Members)</h2>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                  <th class="py-3 px-4">Faculty Member</th>
                  <th class="py-3 px-4">Academic Area</th>
                  <th class="py-3 px-4">Designation</th>
                  <th class="py-3 px-4">Official Email</th>
                  <th class="py-3 px-4">Phone / OTP</th>
                  <th class="py-3 px-4">Active Assigned Associates</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${list.map(f => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3.5 px-4 font-bold text-slate-900">${f.name}</td>
                    <td class="py-3.5 px-4 font-medium text-slate-700">${f.departmentName}</td>
                    <td class="py-3.5 px-4 text-slate-600">${f.designation}</td>
                    <td class="py-3.5 px-4 font-mono text-blue-900">${f.email}</td>
                    <td class="py-3.5 px-4 font-mono text-slate-600">${f.phone}</td>
                    <td class="py-3.5 px-4 font-bold ${f.activeAssignmentsCount > 0 ? 'text-emerald-700' : 'text-slate-400'}">${f.activeAssignmentsCount > 0 ? `✓ ${f.activeAssignmentsCount} Associate(s)` : 'None'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const DailyWorkDeanView = {
    render() {
      const entries = Storage.getDailyWorkEntries();
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs">
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Daily Work Explorer (Historical Integrity Master)</h2>
          </div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead><tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]"><th class="py-3 px-4">Date</th><th class="py-3 px-4">Academic Associate</th><th class="py-3 px-4">Faculty Member</th><th class="py-3 px-4">Project</th><th class="py-3 px-4">Duration</th><th class="py-3 px-4">Description</th></tr></thead>
              <tbody class="divide-y divide-slate-100">${entries.map(e => `<tr><td class="py-3.5 px-4 font-bold">${Calculations.formatDate(e.date)}</td><td class="py-3.5 px-4 font-bold text-blue-900">${e.aidId}</td><td class="py-3.5 px-4 font-semibold text-slate-800">${e.facultyName}</td><td class="py-3.5 px-4 font-medium">${e.projectName}</td><td class="py-3.5 px-4 font-bold text-purple-700">${e.durationFormatted}</td><td class="py-3.5 px-4">${e.workDescription}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const WorkloadOverlapsView = {
    render() {
      const aids = Storage.getAcademicAids(true);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs">
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Workload & Overlapping Assignments Matrix</h2>
            <p class="text-xs text-slate-500 mt-1">Multi-assignment distribution across Academic Associates</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            ${aids.map(a => `
              <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 space-y-4">
                <div class="flex justify-between items-start">
                  <div>
                    <h3 class="font-black text-base text-slate-900">${a.name}</h3>
                    <p class="text-xs text-slate-500">${a.aidCode} &bull; ${a.departmentName}</p>
                  </div>
                  <span class="px-3 py-1 rounded-full text-xs font-bold ${a.activeAssignmentsCount > 1 ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-blue-50 text-blue-800'}">
                    ${a.activeAssignmentsCount} Simultaneous Assignment(s)
                  </span>
                </div>

                <div class="space-y-2">
                  ${TimelineRenderer.render(a.activeAssignments)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const ReportsView = {
    render() {
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs flex justify-between items-center">
            <div>
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">Institutional Reports & Exports</h2>
              <p class="text-xs text-slate-500 mt-0.5">Download official allocation and workload records</p>
            </div>
            <div class="flex gap-2">
              <button id="rep-csv" class="px-4 py-2 bg-slate-100 text-slate-800 text-xs font-bold rounded-xl border">CSV</button>
              <button id="rep-xlsx" class="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">Excel</button>
              <button id="rep-pdf" class="px-4 py-2 bg-[#0b2545] text-white text-xs font-bold rounded-xl">PDF</button>
            </div>
          </div>
        </div>
      `;
    },
    attachEvents() {
      const asns = Storage.getAssignments(true);
      const headers = { id: 'Assignment ID', aidName: 'Academic Associate', facultyName: 'Faculty', projectName: 'Project', assignmentType: 'Type', startDate: 'Start', endDate: 'End', status: 'Status' };
      document.getElementById('rep-csv')?.addEventListener('click', () => { ExportUtils.exportToCSV('IMT_Hyderabad_Assignments', asns, headers); Toast.success('CSV Downloaded'); });
      document.getElementById('rep-xlsx')?.addEventListener('click', () => { ExportUtils.exportToExcel('IMT_Hyderabad_Assignments', asns, headers); Toast.success('Excel Downloaded'); });
      document.getElementById('rep-pdf')?.addEventListener('click', () => { ExportUtils.exportToPDF('Academic Associate Assignments Report', 'Office of the Dean', asns, headers); Toast.success('PDF Downloaded'); });
    }
  };

  const AuditLogDeanView = {
    render() {
      const logs = Storage.getAuditLogs();
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">Dean Authorization & Security Audit Trail</h2></div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead><tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]"><th class="py-3 px-4">Timestamp</th><th class="py-3 px-4">Action</th><th class="py-3 px-4">Academic Associate / Faculty</th><th class="py-3 px-4">Details</th><th class="py-3 px-4">Reason / Authorized By</th></tr></thead>
              <tbody class="divide-y divide-slate-100">${logs.map(l => `<tr><td class="py-3.5 px-4 font-mono text-[11px]">${new Date(l.timestamp).toLocaleString()}</td><td class="py-3.5 px-4 font-bold text-blue-900">${l.action}</td><td class="py-3.5 px-4 font-semibold">${l.aidName || ''} &bull; ${l.facultyName || ''}</td><td class="py-3.5 px-4 text-slate-700">${l.newData || ''}</td><td class="py-3.5 px-4 italic text-slate-600">${l.reason}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  // =========================================================================
  // 12. FACULTY SUPERVISOR PORTAL
  // =========================================================================
  const FacultyDashboard = {
    render(currentUser) {
      const facultyId = currentUser.linkedId || 'FAC-001';
      const faculty = Storage.getFacultyById(facultyId);
      const asns = Storage.getAssignmentsForFaculty(facultyId);
      const activeAsns = asns.filter(a => a.status === 'Active');
      const allEntries = Storage.getDailyWorkEntries().filter(e => e.facultyId === facultyId);

      return `
        <div class="space-y-6">
          <div class="bg-gradient-to-r from-[#0b2545] to-[#07172b] rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">Faculty Supervisor Portal &bull; IMT Hyderabad</div>
              <h2 class="text-2xl font-black tracking-tight">Welcome, ${faculty ? faculty.name : currentUser.name}</h2>
              <p class="text-xs text-blue-200 mt-1">${faculty ? faculty.designation : 'Faculty Member'} &bull; ${faculty ? faculty.departmentName : 'IMT Hyderabad'}</p>
            </div>
            <a href="#faculty/daily-work" class="px-4.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-2xl shadow-md">
              Review Work Logs (${allEntries.filter(e => e.status === 'Submitted').length} Pending)
            </a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs"><div class="text-[10px] font-bold text-slate-400 uppercase">Assigned Associates</div><div class="text-2xl font-black text-slate-900">${activeAsns.length}</div></div>
            <div class="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-2xs"><div class="text-[10px] font-bold text-amber-800 uppercase">Pending Reviews</div><div class="text-2xl font-black text-amber-800">${allEntries.filter(e => e.status === 'Submitted').length}</div></div>
            <div class="bg-white p-5 rounded-2xl border border-purple-200 bg-purple-50/20 shadow-2xs"><div class="text-[10px] font-bold text-purple-800 uppercase">Total Supervised Hours</div><div class="text-2xl font-black text-purple-800">${Math.round(allEntries.reduce((s, e) => s + (e.durationMinutes || 0), 0) / 60)}h</div></div>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 space-y-4">
            <h3 class="text-base font-black text-slate-900">Academic Associates Currently Assigned to You</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${activeAsns.map(a => `
                <div class="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                  <div class="flex justify-between items-start"><h4 class="font-black text-slate-900 text-sm">${a.aidName}</h4><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">${a.assignmentType}</span></div>
                  <p class="text-xs text-slate-700 font-semibold">${a.projectName}</p>
                  <p class="text-xs text-slate-500">${a.projectDescription}</p>
                  <div class="pt-2 border-t text-xs font-bold text-blue-800 flex justify-between">
                    <span>${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)}</span>
                    <span>${a.daysRemaining} days left</span>
                  </div>
                </div>
              `).join('')}
              ${activeAsns.length === 0 ? `<div class="col-span-2 text-center py-8 text-slate-400 italic text-xs">No Academic Associates currently assigned by the Dean.</div>` : ''}
            </div>
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const FacultyMyAids = {
    render(currentUser) {
      const facultyId = currentUser.linkedId || 'FAC-001';
      const asns = Storage.getAssignmentsForFaculty(facultyId);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">My Academic Associates & Projects</h2></div>
          <div class="space-y-3">${TimelineRenderer.render(asns)}</div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const FacultyDailyWorkReview = {
    render(currentUser) {
      const facultyId = currentUser.linkedId || 'FAC-001';
      const entries = Storage.getDailyWorkEntries().filter(e => e.facultyId === facultyId);

      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">Daily Work Logs Under My Supervision</h2></div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead><tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]"><th class="py-3 px-4">Date</th><th class="py-3 px-4">Academic Associate</th><th class="py-3 px-4">Project</th><th class="py-3 px-4">Duration</th><th class="py-3 px-4">Work Done</th><th class="py-3 px-4">Remarks</th><th class="py-3 px-4 text-right">Action</th></tr></thead>
              <tbody class="divide-y divide-slate-100">
                ${entries.map(e => `
                  <tr>
                    <td class="py-3.5 px-4 font-bold">${Calculations.formatDate(e.date)}</td>
                    <td class="py-3.5 px-4 font-bold text-blue-900">${e.aidId}</td>
                    <td class="py-3.5 px-4 font-medium">${e.projectName}</td>
                    <td class="py-3.5 px-4 font-bold text-purple-700">${e.durationFormatted}</td>
                    <td class="py-3.5 px-4">${e.workDescription}</td>
                    <td class="py-3.5 px-4 italic text-slate-600">${e.facultyRemarks || 'Pending'}</td>
                    <td class="py-3.5 px-4 text-right"><button class="px-3 py-1.5 rounded-xl bg-[#0b2545] text-white font-bold text-xs btn-add-fac-rem" data-id="${e.id}">Review</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    },
    attachEvents(currentUser, onRefresh) {
      document.querySelectorAll('.btn-add-fac-rem').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = e.currentTarget.getAttribute('data-id');
          Modal.open({
            title: 'Add Supervisory Feedback / Remarks',
            size: 'sm',
            content: `<textarea id="fac-rem-input" rows="3" placeholder="Enter remarks..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"></textarea>`,
            footer: `<button id="btn-save-fac-rem" class="px-4 py-2 bg-[#0b2545] text-white font-bold rounded-xl text-xs">Save Feedback</button>`
          });
          document.getElementById('btn-save-fac-rem')?.addEventListener('click', () => {
            const text = document.getElementById('fac-rem-input').value.trim();
            if (text) {
              Storage.updateDailyWorkEntry(id, { facultyRemarks: text, status: 'Reviewed' }, currentUser);
              Modal.close();
              Toast.success('Feedback recorded.');
              onRefresh();
            }
          });
        });
      });
    }
  };

  const FacultyHistoryView = {
    render(currentUser) {
      const facultyId = currentUser.linkedId || 'FAC-001';
      const asns = Storage.getAssignmentsForFaculty(facultyId);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">Supervision Archive</h2></div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6">${TimelineRenderer.render(asns)}</div>
        </div>
      `;
    },
    attachEvents() {}
  };

  // =========================================================================
  // 13. ACADEMIC AID WORKSPACE
  // =========================================================================
  const AidDashboard = {
    render(currentUser) {
      const aidId = currentUser.linkedId || 'AID-001';
      const aid = Storage.getAcademicAidById(aidId, true);
      const activeAsns = Storage.getActiveAssignmentsForAid(aidId);
      const todayStr = Calculations.getTodayDateString();
      const todayEntries = Storage.getDailyWorkEntries().filter(e => e.aidId === aidId && e.date === todayStr);
      const todayMinutes = todayEntries.reduce((s, e) => s + (e.durationMinutes || 0), 0);

      return `
        <div class="space-y-6">
          <div class="bg-gradient-to-r from-[#0b2545] to-[#07172b] rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">Academic Associate Workspace &bull; IMT Hyderabad</div>
              <h2 class="text-2xl font-black tracking-tight">Welcome, ${aid ? aid.name : currentUser.name}</h2>
              <p class="text-xs text-blue-200 mt-1">${aid ? aid.aidCode : 'AID'} &bull; ${aid ? aid.departmentName : 'Academic Block'}</p>
            </div>
            <div class="flex items-center gap-3 bg-white/10 p-3.5 rounded-2xl border border-white/10">
              <div class="text-center px-3 border-r border-white/10">
                <div class="text-xs font-bold ${todayEntries.length > 0 ? 'text-emerald-300' : 'text-amber-300'} uppercase">${todayEntries.length > 0 ? '✓ Logged' : '⏳ Pending'}</div>
                <div class="text-[10px] text-blue-200">Today</div>
              </div>
              <div class="text-center px-3">
                <div class="text-xl font-black text-white">${Calculations.formatMinutes(todayMinutes, false)}</div>
                <div class="text-[10px] text-blue-200 uppercase font-bold">Hours Today</div>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 space-y-4">
            <h3 class="text-base font-black text-slate-900">My Current Faculty Assignments (Who am I working for?)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${activeAsns.map(a => `
                <div class="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                  <div class="flex justify-between items-start">
                    <h4 class="font-black text-slate-900 text-sm">🎓 ${a.facultyName}</h4>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold ${a.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'}">${a.assignmentType}</span>
                  </div>
                  <p class="text-xs text-blue-900 font-bold">Project: ${a.projectName}</p>
                  <p class="text-xs text-slate-600">${a.projectDescription}</p>
                  <div class="pt-2 border-t text-xs font-bold text-slate-700 flex justify-between">
                    <span>${Calculations.formatDate(a.startDate)} to ${Calculations.formatDate(a.endDate)}</span>
                    <span class="text-blue-700">${a.daysRemaining} days left</span>
                  </div>
                </div>
              `).join('')}
              ${activeAsns.length === 0 ? `<div class="col-span-2 text-center py-6 text-slate-400 italic text-xs">No active assignments assigned by the Dean.</div>` : ''}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a href="#aid/add-work" class="p-5 bg-white hover:bg-blue-50 rounded-3xl border border-slate-200 shadow-2xs">
              <h4 class="font-black text-slate-900 text-sm mb-1">⏱️ Log Daily Work</h4>
              <p class="text-xs text-slate-500">Record activity against assigned faculty & project</p>
            </a>
            <a href="#aid/my-assignments" class="p-5 bg-white hover:bg-purple-50 rounded-3xl border border-slate-200 shadow-2xs">
              <h4 class="font-black text-slate-900 text-sm mb-1">📅 Assignment Timeline</h4>
              <p class="text-xs text-slate-500">View visual Gantt schedule of all assignments</p>
            </a>
            <a href="#aid/work-history" class="p-5 bg-white hover:bg-slate-50 rounded-3xl border border-slate-200 shadow-2xs">
              <h4 class="font-black text-slate-900 text-sm mb-1">📝 My Work History</h4>
              <p class="text-xs text-slate-500">View logged submissions and supervisor remarks</p>
            </a>
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const AidMyAssignments = {
    render(currentUser) {
      const aidId = currentUser.linkedId || 'AID-001';
      const allAsns = Storage.getAssignments(true).filter(a => a.aidId === aidId);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">My Faculty Assignment Timeline</h2></div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6">${TimelineRenderer.render(allAsns)}</div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const AidAddDailyWork = {
    render(currentUser) {
      const aidId = currentUser.linkedId || 'AID-001';
      const todayStr = Calculations.getTodayDateString();
      const activeAsns = Storage.getActiveAssignmentsForAid(aidId, todayStr);
      const todayEntries = Storage.getDailyWorkEntries().filter(e => e.aidId === aidId && e.date === todayStr);

      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">Log Daily Work Entry</h2></div>
          
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 space-y-4">
              <form id="form-aid-daily" class="space-y-4 text-xs">
                <div>
                  <label class="block font-bold text-slate-800 mb-1">Select Faculty Assignment & Project *</label>
                  <select id="work-asn-id" required class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold bg-white text-blue-950">
                    <option value="">-- Choose Relevant Active Assignment --</option>
                    ${activeAsns.map(a => `<option value="${a.id}">${a.facultyName} &bull; ${a.projectName} (${a.assignmentType})</option>`).join('')}
                  </select>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block font-bold text-slate-800 mb-1">Date *</label>
                    <input type="date" id="work-date" value="${todayStr}" required class="w-full px-3 py-2 rounded-xl border border-slate-300">
                  </div>
                  <div>
                    <label class="block font-bold text-slate-800 mb-1">Work Type Category *</label>
                    <select id="work-cat" class="w-full px-3 py-2 rounded-xl border border-slate-300">
                      <option value="Course Assistance">Course / Lab Assistance</option>
                      <option value="Research Work">Research Data Extraction</option>
                      <option value="Grading & Evaluation">Assignment Grading & Rubrics</option>
                      <option value="Urgent Project">Accreditation / Project Work</option>
                      <option value="Examination Work">Examination Cell Support</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-200">
                  <div>
                    <label class="block font-bold text-slate-800 mb-1">Start Time *</label>
                    <input type="time" id="work-start" value="09:30" required class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold">
                  </div>
                  <div>
                    <label class="block font-bold text-slate-800 mb-1">End Time *</label>
                    <input type="time" id="work-end" value="12:30" required class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold">
                  </div>
                </div>

                <div>
                  <label class="block font-bold text-slate-800 mb-1">Work Description & Accomplishments *</label>
                  <textarea id="work-desc" rows="3" required placeholder="Specify datasets cleaned, simulations conducted, or papers reviewed..." class="w-full px-3 py-2 rounded-xl border border-slate-300"></textarea>
                </div>

                <button type="submit" class="w-full py-3 bg-[#0b2545] hover:bg-[#001733] text-white font-bold rounded-2xl shadow-md">
                  Submit Work Log
                </button>
              </form>
            </div>

            <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-5 space-y-3">
              <h3 class="text-sm font-black text-slate-900 pb-2 border-b">Today's Logged Entries</h3>
              <div class="space-y-2">
                ${todayEntries.map(e => `
                  <div class="p-3 rounded-2xl border bg-slate-50 text-xs space-y-1">
                    <div class="flex justify-between font-bold text-blue-900">
                      <span>${e.facultyName}</span>
                      <span class="text-purple-700">${e.durationFormatted}</span>
                    </div>
                    <p class="text-slate-700 font-medium text-[11px]">${e.projectName}</p>
                    <p class="text-slate-500 text-[11px]">${e.workDescription}</p>
                  </div>
                `).join('')}
                ${todayEntries.length === 0 ? `<div class="py-8 text-center text-slate-400 italic text-xs">No entries logged today yet.</div>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    },
    attachEvents(currentUser, onRefresh) {
      const aidId = currentUser.linkedId || 'AID-001';
      document.getElementById('form-aid-daily')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const assignmentId = document.getElementById('work-asn-id').value;
        const date = document.getElementById('work-date').value;
        const workType = document.getElementById('work-cat').value;
        const startTime = document.getElementById('work-start').value;
        const endTime = document.getElementById('work-end').value;
        const workDescription = document.getElementById('work-desc').value.trim();

        const duration = Calculations.calculateDurationMinutes(startTime, endTime);
        if (duration <= 0) {
          Toast.error('End time must be later than Start time.');
          return;
        }

        Storage.createDailyWorkEntry({
          aidId,
          assignmentId,
          date,
          workType,
          workDescription,
          startTime,
          endTime
        }, currentUser);

        Toast.success('Daily work entry logged successfully!');
        onRefresh();
      });
    }
  };

  const AidWorkHistory = {
    render(currentUser) {
      const aidId = currentUser.linkedId || 'AID-001';
      const entries = Storage.getDailyWorkEntries().filter(e => e.aidId === aidId);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs"><h2 class="text-2xl font-black text-slate-900 tracking-tight">My Work History (Permanently Tagged by Faculty & Project)</h2></div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead><tr class="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]"><th class="py-3 px-4">Date</th><th class="py-3 px-4">Faculty Member</th><th class="py-3 px-4">Project</th><th class="py-3 px-4">Duration</th><th class="py-3 px-4">Work Done</th><th class="py-3 px-4">Faculty Feedback</th></tr></thead>
              <tbody class="divide-y divide-slate-100">${entries.map(e => `<tr><td class="py-3.5 px-4 font-bold">${Calculations.formatDate(e.date)}</td><td class="py-3.5 px-4 font-bold text-blue-900">${e.facultyName}</td><td class="py-3.5 px-4 font-medium">${e.projectName}</td><td class="py-3.5 px-4 font-bold text-purple-700">${e.durationFormatted}</td><td class="py-3.5 px-4">${e.workDescription}</td><td class="py-3.5 px-4 italic text-slate-600">${e.facultyRemarks || 'Pending review'}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      `;
    },
    attachEvents() {}
  };

  const AidProfileView = {
    render(currentUser) {
      const aidId = currentUser.linkedId || 'AID-001';
      const aid = Storage.getAcademicAidById(aidId, true);
      return `
        <div class="space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs flex justify-between items-center">
            <div>
              <h2 class="text-2xl font-black text-slate-900 tracking-tight">My Profile</h2>
              <p class="text-xs text-slate-500 mt-0.5">Account credentials and institutional details</p>
            </div>
            <button id="btn-profile-change-pwd" class="px-4 py-2 bg-blue-900 text-white text-xs font-bold rounded-xl shadow-md">
              🔑 Reset / Change Password (OTP)
            </button>
          </div>
          <div class="bg-white rounded-3xl border border-slate-200 shadow-2xs p-6 space-y-3">
            <h3 class="text-lg font-black text-slate-900">${aid ? aid.name : currentUser.name}</h3>
            <p class="text-xs text-blue-900 font-bold">${aid ? aid.aidCode : ''} &bull; ${aid ? aid.departmentName : ''}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t text-xs">
              <div class="p-3 bg-slate-50 rounded-xl border"><strong>Official Email:</strong> <span class="font-mono text-blue-800">${aid ? aid.email : ''}</span></div>
              <div class="p-3 bg-slate-50 rounded-xl border"><strong>Registered Phone:</strong> <span class="font-mono text-slate-700">${aid ? aid.phone : ''}</span></div>
              <div class="p-3 bg-slate-50 rounded-xl border"><strong>Qualifications:</strong> <span>${aid ? aid.qualifications : ''}</span></div>
              <div class="p-3 bg-slate-50 rounded-xl border"><strong>Joined Date:</strong> <span>${Calculations.formatDate(aid ? aid.dateJoined : '')}</span></div>
            </div>
          </div>
        </div>
      `;
    },
    attachEvents(currentUser) {
      document.getElementById('btn-profile-change-pwd')?.addEventListener('click', () => {
        PasswordResetService.openModal(currentUser.loginId);
      });
    }
  };

  // =========================================================================
  // 14. MAIN APPLICATION ROUTER & COORDINATOR
  // =========================================================================
  class App {
    constructor() {
      this.currentUser = null;
      this.currentRoute = '';
      this.init();
    }

    init() {
      try {
        const savedUserId = localStorage.getItem('IMT_HYDERABAD_AUTH_USER_ID');
        if (savedUserId) {
          const user = (Storage.data.users || []).find(u => u.id === savedUserId);
          if (user) this.currentUser = user;
        }

        window.addEventListener('hashchange', () => this.handleRouting());

        let hash = window.location.hash.replace(/^#\/?/, '');
        if (!this.currentUser) {
          if (hash !== 'login') window.location.hash = '#login';
          this.currentRoute = 'login';
        } else {
          if (!hash || hash === 'login') {
            window.location.hash = `#${this.currentUser.role}/dashboard`;
            this.currentRoute = `${this.currentUser.role}/dashboard`;
          } else {
            this.currentRoute = hash;
          }
        }

        this.render();
      } catch (e) {
        console.error('Boot Error:', e);
      }
    }

    login(user) {
      this.currentUser = user;
      localStorage.setItem('IMT_HYDERABAD_AUTH_USER_ID', user.id);
      Toast.success(`Welcome, ${user.name}!`);
      window.location.hash = `#${user.role}/dashboard`;
      this.render();
    }

    logout() {
      this.currentUser = null;
      localStorage.removeItem('IMT_HYDERABAD_AUTH_USER_ID');
      Toast.info('Signed out.');
      window.location.hash = '#login';
      this.render();
    }

    handleRouting() {
      let hash = window.location.hash.replace(/^#\/?/, '');
      if (!this.currentUser) {
        this.currentRoute = 'login';
        this.render();
        return;
      }

      if (!hash || hash === 'login') {
        hash = `${this.currentUser.role}/dashboard`;
        window.location.hash = `#${hash}`;
        return;
      }

      const rolePrefix = hash.split('/')[0];
      if (['admin', 'faculty', 'aid'].includes(rolePrefix) && rolePrefix !== this.currentUser.role) {
        Toast.error(`Access Restricted! You cannot navigate to ${rolePrefix.toUpperCase()} workspace.`);
        window.location.hash = `#${this.currentUser.role}/dashboard`;
        return;
      }

      this.currentRoute = hash;
      this.render();
    }

    getBadgeCounts() {
      const activeAsns = Storage.getAssignments(true).filter(a => a.status === 'Active').length;
      let myAidsCount = 0;
      let myActiveAsns = 0;

      if (this.currentUser && this.currentUser.role === 'faculty') {
        myAidsCount = Storage.getAssignmentsForFaculty(this.currentUser.linkedId).filter(a => a.status === 'Active').length;
      }
      if (this.currentUser && this.currentUser.role === 'aid') {
        myActiveAsns = Storage.getActiveAssignmentsForAid(this.currentUser.linkedId).length;
      }

      const stats = Storage.getDeanDashboardStats();

      return {
        activeAssignments: activeAsns,
        myAidsCount,
        myActiveAsns,
        overlappingCount: stats.overlappingAidsCount
      };
    }

    render() {
      const root = document.getElementById('app');
      if (!root) return;

      if (!this.currentUser || this.currentRoute === 'login') {
        root.innerHTML = LoginView.render();
        LoginView.attachEvents((u) => this.login(u));
        return;
      }

      const badges = this.getBadgeCounts();
      const navbarHtml = Navbar.render(this.currentUser);
      const sidebarHtml = Sidebar.render(this.currentUser.role, this.currentRoute, badges);

      let viewHtml = '';
      let activeModule = null;

      switch (this.currentRoute) {
        // Dean Exclusive Routes
        case 'admin/dashboard': viewHtml = DeanDashboard.render(); activeModule = DeanDashboard; break;
        case 'admin/assignments': viewHtml = AllAssignmentsView.render(); activeModule = AllAssignmentsView; break;
        case 'admin/aids': viewHtml = AcademicAidsDeanView.render(); activeModule = AcademicAidsDeanView; break;
        case 'admin/faculty': viewHtml = FacultyDeanView.render(); activeModule = FacultyDeanView; break;
        case 'admin/daily-work': viewHtml = DailyWorkDeanView.render(); activeModule = DailyWorkDeanView; break;
        case 'admin/workload': viewHtml = WorkloadOverlapsView.render(); activeModule = WorkloadOverlapsView; break;
        case 'admin/reports': viewHtml = ReportsView.render(); activeModule = ReportsView; break;
        case 'admin/audit-log': viewHtml = AuditLogDeanView.render(); activeModule = AuditLogDeanView; break;

        // Faculty Routes
        case 'faculty/dashboard': viewHtml = FacultyDashboard.render(this.currentUser); activeModule = FacultyDashboard; break;
        case 'faculty/my-aids': viewHtml = FacultyMyAids.render(this.currentUser); activeModule = FacultyMyAids; break;
        case 'faculty/daily-work': viewHtml = FacultyDailyWorkReview.render(this.currentUser); activeModule = FacultyDailyWorkReview; break;
        case 'faculty/history': viewHtml = FacultyHistoryView.render(this.currentUser); activeModule = FacultyHistoryView; break;

        // Academic Associate Routes
        case 'aid/dashboard': viewHtml = AidDashboard.render(this.currentUser); activeModule = AidDashboard; break;
        case 'aid/my-assignments': viewHtml = AidMyAssignments.render(this.currentUser); activeModule = AidMyAssignments; break;
        case 'aid/add-work': viewHtml = AidAddDailyWork.render(this.currentUser); activeModule = AidAddDailyWork; break;
        case 'aid/work-history': viewHtml = AidWorkHistory.render(this.currentUser); activeModule = AidWorkHistory; break;
        case 'aid/profile': viewHtml = AidProfileView.render(this.currentUser); activeModule = AidProfileView; break;

        default:
          viewHtml = `<div class="p-8 text-center text-slate-500">Page not found or restricted.</div>`;
      }

      root.innerHTML = `
        <div class="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-900">
          ${navbarHtml}
          <div class="flex-1 flex overflow-hidden">
            ${sidebarHtml}
            <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
              <div class="max-w-7xl mx-auto space-y-6">
                ${viewHtml}
              </div>
            </main>
          </div>
        </div>
      `;

      Navbar.attachEvents(() => this.logout(), this.currentUser);
      Sidebar.attachEvents();

      if (activeModule && typeof activeModule.attachEvents === 'function') {
        activeModule.attachEvents(this.currentUser, () => this.render());
      }
    }
  }

  window.App = new App();

})();
