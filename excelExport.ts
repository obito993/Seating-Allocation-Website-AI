import * as XLSX from 'xlsx';
import type { FullArrangement, Student, TimeSlot } from '../types';

export function exportToExcel(
  arrangements: FullArrangement[],
  students: Student[],
  timetable: TimeSlot[]
) {
  const wb = XLSX.utils.book_new();

  // ===== Sheet 1: Overview =====
  const summaryData: (string | number)[][] = [
    ['COMPUTER SCIENCE DEPARTMENT — EXAM SEATING ARRANGEMENT'],
    [''],
    ['Generated on:', new Date().toLocaleString('en-IN')],
    ['Total Students:', students.length],
    ['1st Year Students:', students.filter(s => s.year === 1).length],
    ['2nd Year Students:', students.filter(s => s.year === 2).length],
    ['3rd Year Students:', students.filter(s => s.year === 3).length],
    ['Total Classrooms:', 3],
    ['Total Exam Slots:', timetable.length],
    ['Seating Rule:', 'No same-year students sit adjacent (left/right/front/back)'],
    [''],
    ['EXAM TIMETABLE'],
    ['#', 'Day', 'Date', 'Time', '1st Year Subject', '1st Year Code', '2nd Year Subject', '2nd Year Code', '3rd Year Subject', '3rd Year Code'],
  ];

  timetable.forEach((slot, i) => {
    summaryData.push([
      i + 1,
      slot.day,
      slot.date || '',
      slot.time,
      slot.subjects.year1.name,
      slot.subjects.year1.code,
      slot.subjects.year2.name,
      slot.subjects.year2.code,
      slot.subjects.year3.name,
      slot.subjects.year3.code,
    ]);
  });

  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
  summaryWs['!cols'] = [
    { wch: 5 }, { wch: 12 }, { wch: 14 }, { wch: 26 },
    { wch: 28 }, { wch: 12 }, { wch: 28 }, { wch: 12 },
    { wch: 28 }, { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Overview');

  // ===== Sheet 2: Student List =====
  const studentData: (string | number)[][] = [
    ['STUDENT LIST — COMPUTER SCIENCE DEPARTMENT'],
    [''],
    ['#', 'Roll No', 'Name', 'Year', 'Section'],
  ];
  const sortedStudents = [...students].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return a.rollNo.localeCompare(b.rollNo);
  });
  sortedStudents.forEach((s, i) => {
    studentData.push([
      i + 1,
      s.rollNo,
      s.name,
      `${s.year}${s.year === 1 ? 'st' : s.year === 2 ? 'nd' : 'rd'} Year`,
      s.section,
    ]);
  });
  const studentWs = XLSX.utils.aoa_to_sheet(studentData);
  studentWs['!cols'] = [{ wch: 5 }, { wch: 15 }, { wch: 28 }, { wch: 12 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, studentWs, 'Student List');

  // ===== Per Exam Slot Sheets =====
  for (const arrangement of arrangements) {
    const slot = arrangement.timeSlot;
    const sheetLabel = `${slot.day.slice(0, 3)}-${slot.time.replace(/[^0-9:]/g, '').slice(0, 4)}`.slice(0, 31);

    const sheetData: (string | number)[][] = [
      [`SEATING ARRANGEMENT — ${slot.day}${slot.date ? ' (' + slot.date + ')' : ''} | ${slot.time}`],
      [''],
      ['Subjects Appearing:'],
      [`  1st Year: ${slot.subjects.year1.code} — ${slot.subjects.year1.name}`],
      [`  2nd Year: ${slot.subjects.year2.code} — ${slot.subjects.year2.name}`],
      [`  3rd Year: ${slot.subjects.year3.code} — ${slot.subjects.year3.name}`],
      [''],
    ];

    for (const classroom of arrangement.classrooms) {
      sheetData.push([`CLASSROOM: ${classroom.classroomName}`]);
      sheetData.push(['']);

      // Visual grid header
      const headerRow: (string | number)[] = [''];
      for (let c = 0; c < classroom.cols; c++) {
        headerRow.push(`Col ${c + 1}`);
      }
      sheetData.push(headerRow);

      for (let r = 0; r < classroom.rows; r++) {
        const rowLabel = String.fromCharCode(65 + r);
        const gridRow: (string | number)[] = [`Row ${rowLabel}`];
        for (let c = 0; c < classroom.cols; c++) {
          const a = classroom.assignments.find(x => x.row === r && x.col === c);
          gridRow.push(a ? `${a.student.rollNo}\n${a.student.name}\n[Y${a.student.year}]` : '—');
        }
        sheetData.push(gridRow);
      }

      sheetData.push(['']);
      sheetData.push(['DETAILED ASSIGNMENT TABLE']);
      sheetData.push(['Seat', 'Roll No', 'Student Name', 'Year', 'Section', 'Subject Code', 'Subject Name']);

      const sorted = [...classroom.assignments].sort((a, b) =>
        a.row !== b.row ? a.row - b.row : a.col - b.col
      );
      for (const a of sorted) {
        sheetData.push([
          a.seatLabel,
          a.student.rollNo,
          a.student.name,
          `${a.student.year}${a.student.year === 1 ? 'st' : a.student.year === 2 ? 'nd' : 'rd'} Year`,
          a.student.section,
          a.subject.code,
          a.subject.name,
        ]);
      }
      sheetData.push(['']);
      sheetData.push(['']);
    }

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws['!cols'] = [
      { wch: 10 }, { wch: 18 }, { wch: 26 }, { wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 26 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, sheetLabel);
  }

  // ===== Master Sheet =====
  const masterData: (string | number)[][] = [
    ['MASTER SEATING LIST — ALL EXAM SLOTS'],
    [''],
    ['#', 'Day', 'Date', 'Time', 'Classroom', 'Seat', 'Roll No', 'Student Name', 'Year', 'Subject Code', 'Subject Name'],
  ];

  let rowNum = 1;
  for (const arrangement of arrangements) {
    for (const classroom of arrangement.classrooms) {
      const sorted = [...classroom.assignments].sort((a, b) =>
        a.row !== b.row ? a.row - b.row : a.col - b.col
      );
      for (const a of sorted) {
        masterData.push([
          rowNum++,
          arrangement.timeSlot.day,
          arrangement.timeSlot.date || '',
          arrangement.timeSlot.time,
          classroom.classroomName,
          a.seatLabel,
          a.student.rollNo,
          a.student.name,
          `${a.student.year}${a.student.year === 1 ? 'st' : a.student.year === 2 ? 'nd' : 'rd'} Year`,
          a.subject.code,
          a.subject.name,
        ]);
      }
    }
  }

  const masterWs = XLSX.utils.aoa_to_sheet(masterData);
  masterWs['!cols'] = [
    { wch: 5 }, { wch: 12 }, { wch: 14 }, { wch: 24 }, { wch: 22 },
    { wch: 7 }, { wch: 14 }, { wch: 26 }, { wch: 10 }, { wch: 12 }, { wch: 26 },
  ];
  XLSX.utils.book_append_sheet(wb, masterWs, 'Master List');

  XLSX.writeFile(wb, 'CS_Dept_Seating_Arrangement.xlsx');
}
