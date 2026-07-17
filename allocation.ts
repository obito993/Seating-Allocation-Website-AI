import type { Student, TimeSlot, ClassroomArrangement, FullArrangement, SeatAssignment } from '../types';

export const CLASSROOMS = [
  { name: 'Room 101 (CS Block)', rows: 6, cols: 5 },
  { name: 'Room 102 (CS Block)', rows: 6, cols: 5 },
  { name: 'Room 103 (CS Block)', rows: 6, cols: 5 },
];

function isAdjacentSameYear(
  grid: (Student | null)[][],
  row: number,
  col: number,
  student: Student,
  cols: number
): boolean {
  const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (const [dr, dc] of directions) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < grid.length && nc >= 0 && nc < cols) {
      const neighbor = grid[nr][nc];
      if (neighbor && neighbor.year === student.year) return true;
    }
  }
  return false;
}

function allocateClassroom(
  students: Student[],
  rows: number,
  cols: number,
  classroomName: string,
  timeSlot: TimeSlot
): ClassroomArrangement {
  const y1 = students.filter(s => s.year === 1);
  const y2 = students.filter(s => s.year === 2);
  const y3 = students.filter(s => s.year === 3);

  const grid: (Student | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  );

  const queues: Student[][] = [y1, y2, y3];

  // Checkerboard pattern: offset by (row + col) % 3
  // Ensures no horizontal or vertical neighbor has the same year
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const yearIndex = (r + c) % 3;
      const queue = queues[yearIndex];
      if (queue.length > 0) {
        grid[r][c] = queue.shift()!;
      }
    }
  }

  // Fallback: place remaining students where they won't violate constraint
  const remaining = [...queues[0], ...queues[1], ...queues[2]];
  for (const student of remaining) {
    let placed = false;
    for (let r = 0; r < rows && !placed; r++) {
      for (let c = 0; c < cols && !placed; c++) {
        if (!grid[r][c] && !isAdjacentSameYear(grid, r, c, student, cols)) {
          grid[r][c] = student;
          placed = true;
        }
      }
    }
    // Last resort: fill any empty seat
    if (!placed) {
      outer: for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!grid[r][c]) {
            grid[r][c] = student;
            break outer;
          }
        }
      }
    }
  }

  const assignments: SeatAssignment[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const student = grid[r][c];
      if (student) {
        const seatLabel = `${String.fromCharCode(65 + r)}${c + 1}`;
        const subjectKey = `year${student.year}` as 'year1' | 'year2' | 'year3';
        assignments.push({
          seatLabel,
          row: r,
          col: c,
          student,
          subject: timeSlot.subjects[subjectKey],
        });
      }
    }
  }

  return { classroomName, rows, cols, assignments };
}

export function generateFullArrangement(
  students: Student[],
  timeSlot: TimeSlot
): FullArrangement {
  const y1 = students.filter(s => s.year === 1);
  const y2 = students.filter(s => s.year === 2);
  const y3 = students.filter(s => s.year === 3);

  const totalSeats = CLASSROOMS.reduce((sum, c) => sum + c.rows * c.cols, 0);
  const totalStudents = students.length;

  if (totalStudents > totalSeats) {
    console.warn(`Not enough seats: ${totalStudents} students, ${totalSeats} seats`);
  }

  const classrooms: ClassroomArrangement[] = [];

  // Distribute students across classrooms in a balanced way
  // Fill each classroom sequentially using interleaved year order
  let y1Idx = 0, y2Idx = 0, y3Idx = 0;

  for (let i = 0; i < CLASSROOMS.length; i++) {
    const { rows, cols, name } = CLASSROOMS[i];
    const seats = rows * cols;

    // How many of each year go into this room?
    const chunkY1: Student[] = [];
    const chunkY2: Student[] = [];
    const chunkY3: Student[] = [];

    // Fill using interleaved pattern seats
    for (let seat = 0; seat < seats; seat++) {
      const yearIdx = seat % 3;
      if (yearIdx === 0 && y1Idx < y1.length) {
        chunkY1.push(y1[y1Idx++]);
      } else if (yearIdx === 1 && y2Idx < y2.length) {
        chunkY2.push(y2[y2Idx++]);
      } else if (yearIdx === 2 && y3Idx < y3.length) {
        chunkY3.push(y3[y3Idx++]);
      }
    }

    const classStudents = [...chunkY1, ...chunkY2, ...chunkY3];
    classrooms.push(allocateClassroom(classStudents, rows, cols, name, timeSlot));
  }

  return { timeSlot, classrooms };
}

export function getClassroomConfigs() {
  return CLASSROOMS;
}
