export interface Student {
  id: string;
  rollNo: string;
  name: string;
  year: 1 | 2 | 3;
  section: string;
}

export interface Subject {
  code: string;
  name: string;
  year: 1 | 2 | 3;
}

export interface TimeSlot {
  id: string;
  day: string;
  date: string;
  time: string;
  subjects: {
    year1: Subject;
    year2: Subject;
    year3: Subject;
  };
}

export interface SeatAssignment {
  seatLabel: string;
  row: number;
  col: number;
  student: Student;
  subject: Subject;
}

export interface ClassroomArrangement {
  classroomName: string;
  rows: number;
  cols: number;
  assignments: SeatAssignment[];
}

export interface FullArrangement {
  timeSlot: TimeSlot;
  classrooms: ClassroomArrangement[];
}

export const YEAR_COLORS: Record<number, {
  bg: string; text: string; border: string; dot: string; light: string; badge: string; avatarBg: string;
}> = {
  1: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-400',
    dot: 'bg-blue-500',
    light: 'bg-blue-50',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
    avatarBg: 'bg-blue-500',
  },
  2: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-800',
    border: 'border-emerald-400',
    dot: 'bg-emerald-500',
    light: 'bg-emerald-50',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    avatarBg: 'bg-emerald-500',
  },
  3: {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    border: 'border-amber-400',
    dot: 'bg-amber-500',
    light: 'bg-amber-50',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
    avatarBg: 'bg-amber-500',
  },
};

export const DEFAULT_SUBJECTS: Record<number, Subject[]> = {
  1: [
    { code: 'CS101', name: 'C Programming', year: 1 },
    { code: 'CS102', name: 'Mathematics-I', year: 1 },
    { code: 'CS103', name: 'Digital Logic Design', year: 1 },
    { code: 'CS104', name: 'Engineering Physics', year: 1 },
    { code: 'CS105', name: 'Technical English', year: 1 },
    { code: 'CS106', name: 'Engineering Drawing', year: 1 },
  ],
  2: [
    { code: 'CS201', name: 'Data Structures', year: 2 },
    { code: 'CS202', name: 'OOP with Java', year: 2 },
    { code: 'CS203', name: 'Computer Architecture', year: 2 },
    { code: 'CS204', name: 'Discrete Mathematics', year: 2 },
    { code: 'CS205', name: 'Database Systems', year: 2 },
    { code: 'CS206', name: 'Operating Systems', year: 2 },
  ],
  3: [
    { code: 'CS301', name: 'Machine Learning', year: 3 },
    { code: 'CS302', name: 'Computer Networks', year: 3 },
    { code: 'CS303', name: 'Software Engineering', year: 3 },
    { code: 'CS304', name: 'Web Development', year: 3 },
    { code: 'CS305', name: 'Theory of Computation', year: 3 },
    { code: 'CS306', name: 'Compiler Design', year: 3 },
  ],
};

export const DEFAULT_TIMETABLE: TimeSlot[] = [
  {
    id: 'slot-1',
    day: 'Monday',
    date: '2025-01-06',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS101', name: 'C Programming', year: 1 },
      year2: { code: 'CS201', name: 'Data Structures', year: 2 },
      year3: { code: 'CS301', name: 'Machine Learning', year: 3 },
    },
  },
  {
    id: 'slot-2',
    day: 'Tuesday',
    date: '2025-01-07',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS102', name: 'Mathematics-I', year: 1 },
      year2: { code: 'CS202', name: 'OOP with Java', year: 2 },
      year3: { code: 'CS302', name: 'Computer Networks', year: 3 },
    },
  },
  {
    id: 'slot-3',
    day: 'Wednesday',
    date: '2025-01-08',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS103', name: 'Digital Logic Design', year: 1 },
      year2: { code: 'CS203', name: 'Computer Architecture', year: 2 },
      year3: { code: 'CS303', name: 'Software Engineering', year: 3 },
    },
  },
  {
    id: 'slot-4',
    day: 'Thursday',
    date: '2025-01-09',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS104', name: 'Engineering Physics', year: 1 },
      year2: { code: 'CS204', name: 'Discrete Mathematics', year: 2 },
      year3: { code: 'CS304', name: 'Web Development', year: 3 },
    },
  },
  {
    id: 'slot-5',
    day: 'Friday',
    date: '2025-01-10',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS105', name: 'Technical English', year: 1 },
      year2: { code: 'CS205', name: 'Database Systems', year: 2 },
      year3: { code: 'CS305', name: 'Theory of Computation', year: 3 },
    },
  },
  {
    id: 'slot-6',
    day: 'Saturday',
    date: '2025-01-11',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS106', name: 'Engineering Drawing', year: 1 },
      year2: { code: 'CS206', name: 'Operating Systems', year: 2 },
      year3: { code: 'CS306', name: 'Compiler Design', year: 3 },
    },
  },
];
