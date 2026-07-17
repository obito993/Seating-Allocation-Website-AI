import { useState, useRef, useCallback } from 'react';
import {
  GraduationCap, Users, CalendarDays, LayoutGrid, Download,
  ChevronRight, Eye, FileSpreadsheet, BookOpen,
  Clock, MapPin, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp,
  Plus, Trash2, Edit2, Save, X, Upload, FileImage, FileScan,
  RefreshCw, Table, Search, AlertCircle, Info
} from 'lucide-react';
import type { Student, TimeSlot, FullArrangement, Subject } from './types';
import { YEAR_COLORS, DEFAULT_TIMETABLE } from './types';
import { generateFullArrangement, getClassroomConfigs } from './utils/allocation';
import { exportToExcel } from './utils/excelExport';

type TabType = 'dashboard' | 'students' | 'timetable' | 'seating' | 'export';

const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
  { id: 'timetable', label: 'Timetable', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'seating', label: 'Seating Plan', icon: <Eye className="w-4 h-4" /> },
  { id: 'export', label: 'Export Excel', icon: <FileSpreadsheet className="w-4 h-4" /> },
];

let studentIdCounter = 1000;
function newId() { return `s-${++studentIdCounter}`; }

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [students, setStudents] = useState<Student[]>([]);
  const [timetable, setTimetable] = useState<TimeSlot[]>(DEFAULT_TIMETABLE);
  const classrooms = getClassroomConfigs();

  const [arrangements, setArrangements] = useState<FullArrangement[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>(DEFAULT_TIMETABLE[0]?.id || '');
  const [isGenerated, setIsGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  function handleGenerate() {
    if (students.length === 0) {
      alert('Please add students first before generating the seating arrangement.');
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      const all = timetable.map(slot => generateFullArrangement(students, slot));
      setArrangements(all);
      setIsGenerated(true);
      setIsGenerating(false);
      setActiveTab('seating');
    }, 600);
  }

  function handleRegenerate() {
    setIsGenerating(true);
    setTimeout(() => {
      const all = timetable.map(slot => generateFullArrangement(students, slot));
      setArrangements(all);
      setIsGenerating(false);
    }, 600);
  }

  function handleExport() {
    if (arrangements.length > 0) {
      exportToExcel(arrangements, students, timetable);
    }
  }

  const currentArrangement = arrangements.find((a: FullArrangement) => a.timeSlot.id === selectedSlot);

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">CS Department</h1>
              <p className="text-[10px] text-slate-400">Exam Seating System</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-600/20 text-indigo-300 shadow-inner'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <span className="shrink-0">{tab.icon}</span>
              <span className="whitespace-nowrap">{tab.label}</span>
              {activeTab === tab.id && <ChevronRight className="w-3 h-3 ml-auto text-indigo-400" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700/50 space-y-2">
          {[1, 2, 3].map(y => (
            <div key={y} className="flex justify-between text-xs">
              <span className="text-slate-500">{y === 1 ? '1st' : y === 2 ? '2nd' : '3rd'} Year</span>
              <span className={`font-medium ${y === 1 ? 'text-blue-400' : y === 2 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {students.filter(s => s.year === y).length}
              </span>
            </div>
          ))}
          <div className="flex justify-between text-xs pt-2 border-t border-slate-700/40">
            <span className="text-slate-500">Total</span>
            <span className="text-white font-bold">{students.length}</span>
          </div>
          {isGenerated && (
            <div className="flex items-center gap-2 mt-2 text-xs text-green-400">
              <CheckCircle2 className="w-3 h-3" />
              Arrangement Ready
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {tabs.find(t => t.id === activeTab)?.icon}
              <h2 className="text-lg font-semibold text-slate-800">
                {tabs.find(t => t.id === activeTab)?.label}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {isGenerated && (
                <button
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium"
                >
                  <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  Reshuffle
                </button>
              )}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || students.length === 0}
                className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all text-sm font-semibold shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <LayoutGrid className="w-4 h-4" />
                )}
                {isGenerated ? 'Re-Generate' : 'Generate Seating'}
              </button>
              {isGenerated && (
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all text-sm font-semibold shadow-lg shadow-green-200"
                >
                  <Download className="w-4 h-4" />
                  Export Excel
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="p-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              students={students}
              timetable={timetable}
              isGenerated={isGenerated}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              classrooms={classrooms}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'students' && (
            <StudentsView students={students} setStudents={setStudents} />
          )}
          {activeTab === 'timetable' && (
            <TimetableView timetable={timetable} setTimetable={setTimetable} />
          )}
          {activeTab === 'seating' && (
            <SeatingView
              arrangements={arrangements}
              selectedSlot={selectedSlot}
              setSelectedSlot={setSelectedSlot}
              timetable={timetable}
              currentArrangement={currentArrangement}
              isGenerated={isGenerated}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          )}
          {activeTab === 'export' && (
            <ExportView
              isGenerated={isGenerated}
              onGenerate={handleGenerate}
              onExport={handleExport}
              arrangements={arrangements}
              students={students}
              isGenerating={isGenerating}
            />
          )}
        </div>
      </main>
    </div>
  );
}

/* ======================== DASHBOARD ======================== */
function DashboardView({
  students, timetable, isGenerated, onGenerate, isGenerating, classrooms, onNavigate,
}: {
  students: Student[];
  timetable: TimeSlot[];
  isGenerated: boolean;
  onGenerate: () => void;
  isGenerating: boolean;
  classrooms: { name: string; rows: number; cols: number }[];
  onNavigate: (tab: TabType) => void;
}) {
  const y1 = students.filter(s => s.year === 1).length;
  const y2 = students.filter(s => s.year === 2).length;
  const y3 = students.filter(s => s.year === 3).length;
  const totalSeats = classrooms.reduce((sum, c) => sum + c.rows * c.cols, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
        <p className="text-slate-500 mt-1">Computer Science Department — Exam Seating Arrangement System</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Total Students', value: students.length, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { title: 'Exam Slots', value: timetable.length, icon: CalendarDays, color: 'text-purple-600', bg: 'bg-purple-50' },
          { title: 'Classrooms', value: 3, icon: MapPin, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { title: 'Total Seats', value: totalSeats, icon: LayoutGrid, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map(card => (
          <div key={card.title} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 font-medium">{card.title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{card.value}</p>
              </div>
              <div className={`${card.bg} p-3 rounded-xl`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Start Guide */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-indigo-500" /> Quick Start Guide
          </h3>
          <div className="space-y-3">
            {[
              { step: '1', label: 'Add Students', desc: 'Manually enter names or upload a PDF/image', tab: 'students' as TabType, done: students.length > 0 },
              { step: '2', label: 'Set Timetable', desc: 'Edit exam dates, times & subjects (or upload timetable image/PDF)', tab: 'timetable' as TabType, done: timetable.length > 0 },
              { step: '3', label: 'Generate Seating', desc: 'Click "Generate Seating" above', tab: 'seating' as TabType, done: isGenerated },
              { step: '4', label: 'Export Excel', desc: 'Download the complete arrangement file', tab: 'export' as TabType, done: false },
            ].map(item => (
              <button
                key={item.step}
                onClick={() => onNavigate(item.tab)}
                className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors text-left"
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${item.done ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}>
                  {item.done ? '✓' : item.step}
                </div>
                <div>
                  <p className={`text-sm font-semibold ${item.done ? 'text-green-700' : 'text-slate-800'}`}>{item.label}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Year Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-500" /> Year-wise Distribution
          </h3>
          {students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400">
              <Users className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">No students added yet</p>
              <button onClick={() => onNavigate('students')} className="mt-2 text-xs text-indigo-600 hover:underline">Add students →</button>
            </div>
          ) : (
            <div className="space-y-4">
              {[{ label: '1st Year', count: y1, year: 1 }, { label: '2nd Year', count: y2, year: 2 }, { label: '3rd Year', count: y3, year: 3 }].map(item => (
                <div key={item.year} className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${YEAR_COLORS[item.year].dot}`} />
                  <span className="text-slate-600 flex-1 font-medium">{item.label}</span>
                  <div className="w-36 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${YEAR_COLORS[item.year].dot}`}
                      style={{ width: `${students.length > 0 ? (item.count / students.length) * 100 : 0}%` }} />
                  </div>
                  <span className="text-sm font-bold text-slate-700 w-8 text-right">{item.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Classrooms */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-500" /> Classroom Configuration
          </h3>
          <div className="space-y-3">
            {classrooms.map((room, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{room.name}</p>
                  <p className="text-xs text-slate-500">{room.rows} rows × {room.cols} columns</p>
                </div>
                <span className="text-lg font-bold text-indigo-600">{room.rows * room.cols} seats</span>
              </div>
            ))}
            <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-200">
              <span className="text-sm font-semibold text-indigo-800">Total Capacity</span>
              <span className="text-lg font-bold text-indigo-600">{totalSeats} seats</span>
            </div>
          </div>
        </div>

        {/* Seating Rule */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" /> Seating Constraint
          </h3>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-800 font-medium mb-2">No Same-Year Adjacency Rule</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              Students from the same year will <strong>NOT</strong> be seated adjacent to each other
              (left, right, front, or back). A mathematical interleaving pattern (Y1→Y2→Y3) guarantees
              this across all 3 classrooms.
            </p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[1, 2, 3].map(y => (
              <div key={y} className={`flex items-center gap-2 p-2 rounded-lg ${YEAR_COLORS[y].light}`}>
                <div className={`w-3 h-3 rounded-full ${YEAR_COLORS[y].dot}`} />
                <span className={`text-xs font-medium ${YEAR_COLORS[y].text}`}>{y === 1 ? '1st' : y === 2 ? '2nd' : '3rd'} Year</span>
              </div>
            ))}
          </div>
          {!isGenerated && students.length > 0 && (
            <button
              onClick={onGenerate}
              disabled={isGenerating}
              className="w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all text-sm font-semibold shadow-lg"
            >
              {isGenerating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
              Generate Seating Arrangement
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================== STUDENTS VIEW ======================== */
function StudentsView({ students, setStudents }: {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}) {
  const [filterYear, setFilterYear] = useState<number>(0);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Student>>({});
  const [addForm, setAddForm] = useState({ name: '', rollNo: '', year: 1 as 1 | 2 | 3, section: 'A' });
  const [bulkText, setBulkText] = useState('');
  const [uploadTab, setUploadTab] = useState<'manual' | 'bulk' | 'upload'>('manual');
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadYear, setUploadYear] = useState<1 | 2 | 3>(1);
  const [showExtracted, setShowExtracted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = students.filter(s => {
    if (filterYear > 0 && s.year !== filterYear) return false;
    if (search) {
      const q = search.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q);
    }
    return true;
  });

  function handleAdd() {
    if (!addForm.name.trim()) return;
    const rollNo = addForm.rollNo.trim() || `CS-${addForm.year}-${String(students.filter(s => s.year === addForm.year).length + 1).padStart(3, '0')}`;
    const newStudent: Student = {
      id: newId(),
      rollNo,
      name: addForm.name.trim(),
      year: addForm.year,
      section: addForm.section || 'A',
    };
    setStudents(prev => [...prev, newStudent]);
    setAddForm({ name: '', rollNo: '', year: addForm.year, section: 'A' });
  }

  function handleDelete(id: string) {
    setStudents(prev => prev.filter(s => s.id !== id));
  }

  function handleDeleteAll() {
    if (window.confirm('Delete ALL students? This cannot be undone.')) {
      setStudents([]);
    }
  }

  function startEdit(s: Student) {
    setEditingId(s.id);
    setEditForm({ ...s });
  }

  function saveEdit() {
    setStudents(prev => prev.map(s => s.id === editingId ? { ...s, ...editForm } as Student : s));
    setEditingId(null);
    setEditForm({});
  }

  function handleBulkAdd() {
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    const newStudents: Student[] = [];
    const yearCounter: Record<number, number> = {
      1: students.filter(s => s.year === 1).length,
      2: students.filter(s => s.year === 2).length,
      3: students.filter(s => s.year === 3).length
    };

    for (const line of lines) {
      const parts = line.split(',').map(p => p.trim());
      let name = '', rollNo = '', year: 1 | 2 | 3 = uploadYear;

      if (parts.length >= 3) {
        rollNo = parts[0];
        name = parts[1];
        const y = parseInt(parts[2]);
        if (y >= 1 && y <= 3) year = y as 1 | 2 | 3;
      } else if (parts.length === 2) {
        name = parts[0];
        const y = parseInt(parts[1]);
        if (!isNaN(y) && y >= 1 && y <= 3) {
          year = y as 1 | 2 | 3;
        } else {
          rollNo = parts[0];
          name = parts[1];
          year = uploadYear;
        }
      } else {
        name = parts[0];
        year = uploadYear;
      }

      if (!name) continue;
      yearCounter[year] = (yearCounter[year] || 0) + 1;
      if (!rollNo) rollNo = `CS-${year}-${String(yearCounter[year]).padStart(3, '0')}`;
      newStudents.push({ id: newId(), rollNo, name, year, section: 'A' });
    }

    setStudents(prev => [...prev, ...newStudents]);
    setBulkText('');
    setShowExtracted(false);
    setUploadStatus(`✓ Added ${newStudents.length} students successfully!`);
    setTimeout(() => setUploadStatus(''), 4000);
  }

  const handleFileUpload = useCallback(async (file: File) => {
    setIsProcessing(true);
    setUploadError('');
    setUploadStatus('Processing file...');
    setShowExtracted(false);

    try {
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '';
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, useWorkerFetch: false, isEvalSupported: false, useSystemFonts: true }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item: unknown) => (item as { str?: string }).str || '').join('\n');
          fullText += pageText + '\n';
        }
        setBulkText(fullText.trim());
        setUploadStatus('PDF text extracted! Review below and click "Add Students from Text".');
        setShowExtracted(true);
      } else if (file.type.startsWith('image/')) {
        setUploadStatus('Running OCR on image... This may take a moment.');
        const { createWorker } = await import('tesseract.js');
        const worker = await createWorker('eng');
        const { data: { text } } = await worker.recognize(file);
        await worker.terminate();
        setBulkText(text.trim());
        setUploadStatus('Image OCR complete! Review the extracted text below.');
        setShowExtracted(true);
      } else if (file.name.endsWith('.txt') || file.name.endsWith('.csv')) {
        const text = await file.text();
        setBulkText(text.trim());
        setUploadStatus('File loaded! Review text below and click "Add Students from Text".');
        setShowExtracted(true);
      } else {
        setUploadError('Unsupported file type. Please upload a PDF, image (JPG/PNG), .txt, or .csv file.');
      }
    } catch (err) {
      console.error(err);
      setUploadError('Failed to process file. Please try again or paste the names manually.');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Students</h2>
          <p className="text-slate-500 mt-1">Manage CS Department students — 1st, 2nd & 3rd Year</p>
        </div>
        {students.length > 0 && (
          <button onClick={handleDeleteAll} className="flex items-center gap-2 px-3 py-2 text-red-600 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 text-sm font-medium">
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        )}
      </div>

      {/* Upload Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200">
          {[
            { id: 'manual', label: 'Add Manually', icon: <Plus className="w-4 h-4" /> },
            { id: 'bulk', label: 'Paste / Bulk', icon: <Table className="w-4 h-4" /> },
            { id: 'upload', label: 'Upload PDF / Image', icon: <Upload className="w-4 h-4" /> },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setUploadTab(t.id as typeof uploadTab)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                uploadTab === t.id
                  ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* MANUAL ADD */}
          {uploadTab === 'manual' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">Fill in the form below to add a student. Roll number is auto-generated if left blank.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Student Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Ravi Kumar"
                    value={addForm.name}
                    onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleAdd()}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Roll Number</label>
                  <input
                    type="text"
                    placeholder="Auto-generated if blank"
                    value={addForm.rollNo}
                    onChange={e => setAddForm(f => ({ ...f, rollNo: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleAdd()}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Year</label>
                  <select
                    value={addForm.year}
                    onChange={e => setAddForm(f => ({ ...f, year: parseInt(e.target.value) as 1 | 2 | 3 }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Section</label>
                  <input
                    type="text"
                    placeholder="e.g. A"
                    value={addForm.section}
                    onChange={e => setAddForm(f => ({ ...f, section: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <button
                onClick={handleAdd}
                disabled={!addForm.name.trim()}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold disabled:opacity-50"
              >
                <Plus className="w-4 h-4" /> Add Student
              </button>
            </div>
          )}

          {/* BULK PASTE */}
          {uploadTab === 'bulk' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
                <p className="font-semibold mb-1">📋 Supported Formats (one student per line):</p>
                <ul className="list-disc list-inside space-y-0.5 text-xs">
                  <li><code className="bg-blue-100 px-1 rounded">Student Name</code> — uses selected default year</li>
                  <li><code className="bg-blue-100 px-1 rounded">Student Name, Year</code> — e.g. "Ravi Kumar, 2"</li>
                  <li><code className="bg-blue-100 px-1 rounded">RollNo, Name, Year</code> — e.g. "CS101, Ravi Kumar, 1"</li>
                </ul>
              </div>
              <div className="flex items-center gap-4">
                <label className="text-sm font-semibold text-slate-700">Default Year:</label>
                <select
                  value={uploadYear}
                  onChange={e => setUploadYear(parseInt(e.target.value) as 1 | 2 | 3)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                </select>
              </div>
              <textarea
                rows={10}
                value={bulkText}
                onChange={e => setBulkText(e.target.value)}
                placeholder={`Paste student names here, one per line:\n\nAarav Sharma, 1\nPriya Menon, 2\nRavi Kumar, 3\nCS-1-001, Aditi Verma, 1\n...`}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleBulkAdd}
                  disabled={!bulkText.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" /> Add Students from Text
                </button>
                <button onClick={() => setBulkText('')} className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm">Clear</button>
              </div>
            </div>
          )}

          {/* FILE UPLOAD */}
          {uploadTab === 'upload' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1">📄 Upload your student list as:</p>
                <ul className="list-disc list-inside text-xs space-y-0.5">
                  <li><strong>PDF</strong> — Text extracted automatically</li>
                  <li><strong>Image (JPG/PNG)</strong> — OCR reads text from the image</li>
                  <li><strong>TXT / CSV</strong> — Raw text file with names</li>
                </ul>
                <p className="mt-2 text-xs">After extraction, review and edit the text before adding students.</p>
              </div>

              <div className="flex items-center gap-4">
                <label className="text-sm font-semibold text-slate-700">Default Year for extracted names:</label>
                <select
                  value={uploadYear}
                  onChange={e => setUploadYear(parseInt(e.target.value) as 1 | 2 | 3)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={1}>1st Year</option>
                  <option value={2}>2nd Year</option>
                  <option value={3}>3rd Year</option>
                </select>
              </div>

              <div
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => !isProcessing && fileRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-xl p-10 text-center cursor-pointer transition-colors hover:bg-indigo-50/30"
              >
                {isProcessing ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm font-medium text-indigo-700">{uploadStatus}</p>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center gap-4 mb-4">
                      <FileScan className="w-10 h-10 text-slate-300" />
                      <FileImage className="w-10 h-10 text-slate-300" />
                    </div>
                    <p className="text-sm font-semibold text-slate-700">Drag & drop or click to upload</p>
                    <p className="text-xs text-slate-500 mt-1">PDF, JPG, PNG, TXT, CSV</p>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.txt,.csv"
                className="hidden"
                onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0]); e.target.value = ''; }}
              />

              {uploadStatus && !isProcessing && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                  <CheckCircle2 className="w-4 h-4" /> {uploadStatus}
                </div>
              )}
              {uploadError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  <AlertCircle className="w-4 h-4" /> {uploadError}
                </div>
              )}

              {showExtracted && bulkText && (
                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <p className="text-sm font-semibold text-slate-700">📝 Review & Edit Extracted Text (one student per line):</p>
                  <textarea
                    rows={12}
                    value={bulkText}
                    onChange={e => setBulkText(e.target.value)}
                    className="w-full px-4 py-3 border border-indigo-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y bg-slate-50"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={handleBulkAdd}
                      className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold"
                    >
                      <Plus className="w-4 h-4" /> Add Students from Text
                    </button>
                    <button onClick={() => { setBulkText(''); setShowExtracted(false); }} className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm">Clear</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {uploadStatus && uploadTab !== 'upload' && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4" /> {uploadStatus}
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
          />
        </div>
        <div className="flex gap-2">
          {[{ label: 'All', value: 0 }, { label: '1st Year', value: 1 }, { label: '2nd Year', value: 2 }, { label: '3rd Year', value: 3 }].map(f => (
            <button
              key={f.value}
              onClick={() => setFilterYear(f.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                filterYear === f.value ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Student Table */}
      {students.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-slate-200">
          <Users className="w-16 h-16 text-slate-200 mb-4" />
          <h3 className="text-lg font-semibold text-slate-500">No students yet</h3>
          <p className="text-slate-400 text-sm mt-1">Use the form above to add students manually, paste a list, or upload a file.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">#</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Roll No</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Name</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Year</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Section</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 text-sm text-slate-400">{idx + 1}</td>
                    {editingId === s.id ? (
                      <>
                        <td className="px-5 py-2">
                          <input value={editForm.rollNo || ''} onChange={e => setEditForm(f => ({ ...f, rollNo: e.target.value }))}
                            className="w-full px-2 py-1 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </td>
                        <td className="px-5 py-2">
                          <input value={editForm.name || ''} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                            className="w-full px-2 py-1 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </td>
                        <td className="px-5 py-2">
                          <select value={editForm.year || 1} onChange={e => setEditForm(f => ({ ...f, year: parseInt(e.target.value) as 1 | 2 | 3 }))}
                            className="px-2 py-1 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                            <option value={1}>1st Year</option>
                            <option value={2}>2nd Year</option>
                            <option value={3}>3rd Year</option>
                          </select>
                        </td>
                        <td className="px-5 py-2">
                          <input value={editForm.section || ''} onChange={e => setEditForm(f => ({ ...f, section: e.target.value }))}
                            className="w-24 px-2 py-1 border border-indigo-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                        </td>
                        <td className="px-5 py-2 text-right">
                          <div className="flex gap-2 justify-end">
                            <button onClick={saveEdit} className="p-1.5 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg transition-colors"><Save className="w-4 h-4" /></button>
                            <button onClick={() => setEditingId(null)} className="p-1.5 bg-slate-100 text-slate-500 hover:bg-slate-200 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-5 py-3 text-sm font-mono font-semibold text-slate-700">{s.rollNo}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${YEAR_COLORS[s.year].avatarBg}`}>
                              {s.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-slate-800">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${YEAR_COLORS[s.year].badge}`}>
                            {s.year === 1 ? '1st' : s.year === 2 ? '2nd' : '3rd'} Year
                          </span>
                        </td>
                        <td className="px-5 py-3 text-sm text-slate-600">{s.section}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => startEdit(s)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit student"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(s.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete student"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
            <span>Showing {filtered.length} of {students.length} students</span>
            <span>Y1: {students.filter(s => s.year === 1).length} | Y2: {students.filter(s => s.year === 2).length} | Y3: {students.filter(s => s.year === 3).length}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======================== TIMETABLE VIEW ======================== */

// Inline editable subject fields component
function SubjectEditor({
  subjects,
  onChange,
}: {
  subjects: TimeSlot['subjects'];
  onChange: (updated: TimeSlot['subjects']) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
      {([1, 2, 3] as const).map(y => {
        const key = `year${y}` as 'year1' | 'year2' | 'year3';
        const sub: Subject = subjects[key];
        return (
          <div key={y} className={`p-3 rounded-lg border ${YEAR_COLORS[y].light} ${YEAR_COLORS[y].border}`}>
            <p className={`text-[10px] font-bold uppercase mb-2 ${YEAR_COLORS[y].text}`}>
              {y === 1 ? '1st' : y === 2 ? '2nd' : '3rd'} Year Subject
            </p>
            <div className="space-y-1.5">
              <div>
                <label className="text-[10px] text-slate-500 font-medium">Code</label>
                <input
                  value={sub.code}
                  onChange={e => onChange({ ...subjects, [key]: { ...sub, code: e.target.value } })}
                  placeholder="e.g. CS101"
                  className="w-full mt-0.5 px-2 py-1 border border-slate-300 rounded text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 font-medium">Subject Name</label>
                <input
                  value={sub.name}
                  onChange={e => onChange({ ...subjects, [key]: { ...sub, name: e.target.value } })}
                  placeholder="e.g. Data Structures"
                  className="w-full mt-0.5 px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Each timetable row card (view + edit inline)
function TimetableCard({
  slot,
  index,
  onDelete,
  onUpdate,
}: {
  slot: TimeSlot;
  index: number;
  onDelete: () => void;
  onUpdate: (updated: TimeSlot) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<TimeSlot>({ ...slot });

  // When editing starts, sync draft to latest slot
  function startEdit() {
    setDraft(JSON.parse(JSON.stringify(slot)));
    setIsEditing(true);
  }

  function saveEdit() {
    onUpdate(draft);
    setIsEditing(false);
  }

  function cancelEdit() {
    setDraft(JSON.parse(JSON.stringify(slot)));
    setIsEditing(false);
  }

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${isEditing ? 'border-indigo-300 shadow-indigo-100 shadow-md' : 'border-slate-200'}`}>
      {isEditing ? (
        /* ---- EDIT MODE ---- */
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-indigo-700 flex items-center gap-2">
              <Edit2 className="w-4 h-4" /> Editing Slot {index + 1}
            </span>
            <div className="flex gap-2">
              <button
                onClick={saveEdit}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-semibold transition-colors"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                onClick={cancelEdit}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-xs transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Day</label>
              <select
                value={draft.day}
                onChange={e => setDraft(d => ({ ...d, day: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
              <input
                type="date"
                value={draft.date}
                onChange={e => setDraft(d => ({ ...d, date: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Time</label>
              <input
                type="text"
                value={draft.time}
                onChange={e => setDraft(d => ({ ...d, time: e.target.value }))}
                placeholder="e.g. 09:00 AM – 12:00 PM"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <SubjectEditor
            subjects={draft.subjects}
            onChange={subjects => setDraft(d => ({ ...d, subjects }))}
          />
        </div>
      ) : (
        /* ---- VIEW MODE ---- */
        <div className="flex items-start gap-4 p-4">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-3 mb-2">
              <span className="font-bold text-slate-800">{slot.day}</span>
              {slot.date && (
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-medium">{slot.date}</span>
              )}
              <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
                <Clock className="w-3 h-3" /> {slot.time}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {([1, 2, 3] as const).map(y => {
                const key = `year${y}` as 'year1' | 'year2' | 'year3';
                return (
                  <div key={y} className={`px-3 py-2 rounded-lg ${YEAR_COLORS[y].light} border ${YEAR_COLORS[y].border}`}>
                    <p className={`text-[10px] font-bold uppercase ${YEAR_COLORS[y].text}`}>
                      {y === 1 ? '1st' : y === 2 ? '2nd' : '3rd'} Year
                    </p>
                    <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">{slot.subjects[key].name}</p>
                    <p className={`text-[10px] font-mono ${YEAR_COLORS[y].text}`}>{slot.subjects[key].code}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={startEdit}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              title="Edit this slot"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete this slot"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// New slot form
function NewSlotForm({ onAdd, onCancel }: { onAdd: (slot: TimeSlot) => void; onCancel: () => void }) {
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [draft, setDraft] = useState<TimeSlot>({
    id: '',
    day: 'Monday',
    date: '',
    time: '09:00 AM – 12:00 PM',
    subjects: {
      year1: { code: 'CS101', name: '', year: 1 },
      year2: { code: 'CS201', name: '', year: 2 },
      year3: { code: 'CS301', name: '', year: 3 },
    },
  });

  function handleAdd() {
    const newSlot: TimeSlot = { ...draft, id: `slot-${Date.now()}` };
    onAdd(newSlot);
  }

  return (
    <div className="bg-white rounded-xl border-2 border-indigo-300 p-5 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-indigo-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Exam Slot
        </span>
        <div className="flex gap-2">
          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-xs font-semibold transition-colors"
          >
            <Save className="w-3.5 h-3.5" /> Add Slot
          </button>
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-xs transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Cancel
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Day</label>
          <select
            value={draft.day}
            onChange={e => setDraft(d => ({ ...d, day: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
          <input
            type="date"
            value={draft.date}
            onChange={e => setDraft(d => ({ ...d, date: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Time</label>
          <input
            type="text"
            value={draft.time}
            onChange={e => setDraft(d => ({ ...d, time: e.target.value }))}
            placeholder="e.g. 09:00 AM – 12:00 PM"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
      </div>
      <SubjectEditor
        subjects={draft.subjects}
        onChange={subjects => setDraft(d => ({ ...d, subjects }))}
      />
    </div>
  );
}

function TimetableView({ timetable, setTimetable }: {
  timetable: TimeSlot[];
  setTimetable: React.Dispatch<React.SetStateAction<TimeSlot[]>>;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [ttUploadTab, setTtUploadTab] = useState<'slots' | 'upload'>('slots');
  const [ttUploadStatus, setTtUploadStatus] = useState('');
  const [ttUploadError, setTtUploadError] = useState('');
  const [ttIsProcessing, setTtIsProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [showExtracted, setShowExtracted] = useState(false);
  const ttFileRef = useRef<HTMLInputElement>(null);

  function handleAdd(slot: TimeSlot) {
    setTimetable(prev => [...prev, slot]);
    setShowAdd(false);
  }

  function handleDelete(id: string) {
    if (window.confirm('Delete this exam slot?')) {
      setTimetable(prev => prev.filter(s => s.id !== id));
    }
  }

  function handleUpdate(updated: TimeSlot) {
    setTimetable(prev => prev.map(s => s.id === updated.id ? updated : s));
  }

  function resetToDefault() {
    if (window.confirm('Reset timetable to default? All custom changes will be lost.')) {
      setTimetable(DEFAULT_TIMETABLE);
    }
  }

  // Parse extracted timetable text into slots
  function parseExtractedTimetable(text: string): TimeSlot[] {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const parsedSlots: TimeSlot[] = [];
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    let currentDay = '';
    let currentDate = '';
    let currentTime = '09:00 AM – 12:00 PM';
    const subjectBuffer: string[] = [];

    function flushSlot() {
      if (subjectBuffer.length >= 3) {
        const getSubject = (i: number, yr: 1 | 2 | 3): Subject => {
          const raw = subjectBuffer[i] || '';
          const codeMatch = raw.match(/\b([A-Z]{2,4}\d{3,4})\b/);
          const code = codeMatch ? codeMatch[1] : `CS${yr}0${parsedSlots.length + 1}`;
          const name = raw.replace(code, '').replace(/[-–:]/g, '').trim() || raw.trim();
          return { code, name, year: yr };
        };

        parsedSlots.push({
          id: `slot-${Date.now()}-${parsedSlots.length}`,
          day: currentDay || 'Monday',
          date: currentDate,
          time: currentTime,
          subjects: {
            year1: getSubject(0, 1),
            year2: getSubject(1, 2),
            year3: getSubject(2, 3),
          },
        });
        subjectBuffer.length = 0;
      }
    }

    for (const line of lines) {
      const lower = line.toLowerCase();

      // Detect day
      const dayFound = days.find(d => lower.startsWith(d) || lower.includes(d + ' '));
      if (dayFound) {
        flushSlot();
        currentDay = dayFound.charAt(0).toUpperCase() + dayFound.slice(1);
        // Try to extract date
        const dateMatch = line.match(/(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2})/);
        if (dateMatch) currentDate = dateMatch[1];
        continue;
      }

      // Detect time
      const timeMatch = line.match(/\d{1,2}:\d{2}\s*(AM|PM|am|pm)?/);
      if (timeMatch) {
        currentTime = line;
        continue;
      }

      // Anything else is likely a subject
      if (line.length > 2) {
        subjectBuffer.push(line);
        if (subjectBuffer.length === 3) {
          flushSlot();
        }
      }
    }

    flushSlot();
    return parsedSlots;
  }

  const handleTimetableFileUpload = useCallback(async (file: File) => {
    setTtIsProcessing(true);
    setTtUploadError('');
    setTtUploadStatus('Processing timetable file...');
    setShowExtracted(false);
    setExtractedText('');

    try {
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '';
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, useWorkerFetch: false, isEvalSupported: false, useSystemFonts: true }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item: unknown) => (item as { str?: string }).str || '').join('\n');
          fullText += pageText + '\n';
        }
        setExtractedText(fullText.trim());
        setTtUploadStatus('PDF extracted! Review the text below — edit it and click "Parse & Add Slots" to auto-create exam slots, or add slots manually above.');
        setShowExtracted(true);
      } else if (file.type.startsWith('image/')) {
        setTtUploadStatus('Running OCR on timetable image... Please wait.');
        const { createWorker } = await import('tesseract.js');
        const worker = await createWorker('eng');
        const { data: { text } } = await worker.recognize(file);
        await worker.terminate();
        setExtractedText(text.trim());
        setTtUploadStatus('OCR complete! Review extracted text below — edit and click "Parse & Add Slots".');
        setShowExtracted(true);
      } else if (file.name.endsWith('.txt') || file.name.endsWith('.csv')) {
        const text = await file.text();
        setExtractedText(text.trim());
        setTtUploadStatus('File loaded! Review text below and click "Parse & Add Slots".');
        setShowExtracted(true);
      } else {
        setTtUploadError('Unsupported file type. Please upload PDF, JPG, PNG, TXT, or CSV.');
      }
    } catch (err) {
      console.error(err);
      setTtUploadError('Failed to process the file. Please try again or add slots manually.');
    } finally {
      setTtIsProcessing(false);
    }
  }, []);

  function handleParseAndAdd() {
    const parsed = parseExtractedTimetable(extractedText);
    if (parsed.length === 0) {
      setTtUploadError('Could not auto-detect exam slots from the text. Please add slots manually using the "Edit Slots" tab.');
      return;
    }
    setTimetable(prev => [...prev, ...parsed]);
    setTtUploadStatus(`✓ Added ${parsed.length} exam slot(s) from the uploaded timetable! You can now edit them in the "Edit Slots" tab.`);
    setShowExtracted(false);
    setExtractedText('');
    setTtUploadTab('slots');
  }

  const handleTtDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleTimetableFileUpload(file);
  }, [handleTimetableFileUpload]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Exam Timetable</h2>
          <p className="text-slate-500 mt-1">Edit exam slots, dates, times & subjects — or upload your timetable as an image/PDF</p>
        </div>
        <button
          onClick={resetToDefault}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Reset Default
        </button>
      </div>

      {/* Tab switcher */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setTtUploadTab('slots')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${ttUploadTab === 'slots' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <CalendarDays className="w-4 h-4" /> Edit Slots
          </button>
          <button
            onClick={() => setTtUploadTab('upload')}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${ttUploadTab === 'upload' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <Upload className="w-4 h-4" /> Upload Timetable (PDF / Image)
          </button>
        </div>

        {/* ---- EDIT SLOTS TAB ---- */}
        {ttUploadTab === 'slots' && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                {timetable.length} exam slot{timetable.length !== 1 ? 's' : ''} configured.
                Click the <Edit2 className="w-3 h-3 inline text-indigo-600" /> pencil icon on any slot to edit it.
              </p>
              <button
                onClick={() => setShowAdd(v => !v)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Slot
              </button>
            </div>

            {showAdd && (
              <NewSlotForm onAdd={handleAdd} onCancel={() => setShowAdd(false)} />
            )}

            <div className="space-y-3">
              {timetable.map((slot, i) => (
                <TimetableCard
                  key={slot.id}
                  slot={slot}
                  index={i}
                  onDelete={() => handleDelete(slot.id)}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>

            {timetable.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <CalendarDays className="w-14 h-14 mb-3 opacity-20" />
                <p className="text-sm font-medium">No exam slots yet</p>
                <p className="text-xs mt-1">Click "Add Slot" to create one, or use the Upload tab to import from a PDF/image.</p>
              </div>
            )}
          </div>
        )}

        {/* ---- UPLOAD TAB ---- */}
        {ttUploadTab === 'upload' && (
          <div className="p-5 space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
              <p className="font-semibold mb-1">📅 Upload your exam timetable as:</p>
              <ul className="list-disc list-inside text-xs space-y-1">
                <li><strong>PDF</strong> — Text extracted automatically from PDF</li>
                <li><strong>Image (JPG/PNG)</strong> — OCR reads the timetable image</li>
                <li><strong>TXT / CSV</strong> — Plain text timetable file</li>
              </ul>
              <p className="mt-2 text-xs text-blue-700">
                After extraction, you can <strong>review and edit the text</strong>, then click <strong>"Parse &amp; Add Slots"</strong> to auto-create exam slots.
                You can also manually fine-tune each slot in the "Edit Slots" tab after adding.
              </p>
            </div>

            <div
              onDrop={handleTtDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => !ttIsProcessing && ttFileRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-xl p-10 text-center cursor-pointer transition-colors hover:bg-indigo-50/30"
            >
              {ttIsProcessing ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-medium text-indigo-700">{ttUploadStatus}</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-center gap-4 mb-4">
                    <FileScan className="w-10 h-10 text-slate-300" />
                    <FileImage className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">Drag & drop your timetable or click to browse</p>
                  <p className="text-xs text-slate-500 mt-1">PDF, JPG, PNG, TXT, CSV accepted</p>
                </>
              )}
            </div>
            <input
              ref={ttFileRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.txt,.csv"
              className="hidden"
              onChange={e => { if (e.target.files?.[0]) handleTimetableFileUpload(e.target.files[0]); e.target.value = ''; }}
            />

            {ttUploadStatus && !ttIsProcessing && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                <CheckCircle2 className="w-4 h-4" /> {ttUploadStatus}
              </div>
            )}
            {ttUploadError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                <AlertCircle className="w-4 h-4" /> {ttUploadError}
              </div>
            )}

            {showExtracted && extractedText && (
              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-700">
                    📝 Review & Edit Extracted Timetable Text
                  </p>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    Format: Day → Time → Subject (1st Year) → Subject (2nd Year) → Subject (3rd Year)
                  </span>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                  <strong>Tip:</strong> Each exam slot should have: day name, optional date, time, then 3 subject lines (one per year).
                  Clean up the text so each piece of info is on its own line for best results. You can always edit individual slots after parsing.
                </div>
                <textarea
                  rows={14}
                  value={extractedText}
                  onChange={e => setExtractedText(e.target.value)}
                  className="w-full px-4 py-3 border border-indigo-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y bg-slate-50"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleParseAndAdd}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-semibold"
                  >
                    <CalendarDays className="w-4 h-4" /> Parse & Add Slots
                  </button>
                  <button
                    onClick={() => { setExtractedText(''); setShowExtracted(false); setTtUploadStatus(''); }}
                    className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ======================== SEATING VIEW ======================== */
function SeatingView({
  arrangements: _arr, selectedSlot, setSelectedSlot, timetable, currentArrangement, isGenerated, onGenerate, isGenerating,
}: {
  arrangements: FullArrangement[];
  selectedSlot: string;
  setSelectedSlot: (id: string) => void;
  timetable: TimeSlot[];
  currentArrangement?: FullArrangement;
  isGenerated: boolean;
  onGenerate: () => void;
  isGenerating: boolean;
}) {
  const [expandedRoom, setExpandedRoom] = useState<number>(0);

  if (!isGenerated) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <LayoutGrid className="w-20 h-20 text-slate-300 mb-4" />
        <h3 className="text-xl font-semibold text-slate-600 mb-2">No Arrangement Generated Yet</h3>
        <p className="text-slate-400 mb-6 text-center max-w-md">Add students and generate the seating arrangement first.</p>
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold shadow-lg"
        >
          {isGenerating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
          Generate Arrangement
        </button>
      </div>
    );
  }

  const currentSlot = timetable.find(t => t.id === selectedSlot);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Seating Plan</h2>
        <p className="text-slate-500 mt-1">Visual layout — no same-year students sit adjacent</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <label className="block text-sm font-semibold text-slate-700 mb-2">Select Exam Slot</label>
        <select
          value={selectedSlot}
          onChange={e => setSelectedSlot(e.target.value)}
          className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
        >
          {timetable.map(slot => (
            <option key={slot.id} value={slot.id}>
              {slot.day}{slot.date ? ` (${slot.date})` : ''} — {slot.time}
            </option>
          ))}
        </select>
      </div>

      {currentSlot && (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 p-5">
          <div className="flex items-center gap-3 mb-3">
            <CalendarDays className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-indigo-900">{currentSlot.day}</h3>
            {currentSlot.date && <span className="text-sm text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded">{currentSlot.date}</span>}
            <span className="text-sm text-indigo-600 font-medium">{currentSlot.time}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {([1, 2, 3] as const).map(y => {
              const key = `year${y}` as 'year1' | 'year2' | 'year3';
              return (
                <div key={y} className={`${YEAR_COLORS[y].light} border ${YEAR_COLORS[y].border} rounded-lg p-3`}>
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className={`w-3 h-3 ${YEAR_COLORS[y].text}`} />
                    <span className={`text-xs font-semibold ${YEAR_COLORS[y].text}`}>{y === 1 ? '1st' : y === 2 ? '2nd' : '3rd'} Year</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{currentSlot.subjects[key].name}</p>
                  <p className={`text-xs font-mono ${YEAR_COLORS[y].text}`}>{currentSlot.subjects[key].code}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 px-1">
        <span className="text-xs text-slate-500 font-semibold uppercase">Legend:</span>
        <div className="flex items-center gap-2"><div className="w-8 h-6 rounded bg-blue-100 border-2 border-blue-400" /><span className="text-xs text-slate-600">1st Year</span></div>
        <div className="flex items-center gap-2"><div className="w-8 h-6 rounded bg-emerald-100 border-2 border-emerald-400" /><span className="text-xs text-slate-600">2nd Year</span></div>
        <div className="flex items-center gap-2"><div className="w-8 h-6 rounded bg-amber-100 border-2 border-amber-400" /><span className="text-xs text-slate-600">3rd Year</span></div>
        <div className="flex items-center gap-2"><div className="w-8 h-6 rounded bg-white border-2 border-dashed border-slate-200" /><span className="text-xs text-slate-600">Empty</span></div>
      </div>

      {currentArrangement?.classrooms.map((classroom, cIdx) => (
        <div key={cIdx} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <button
            onClick={() => setExpandedRoom(expandedRoom === cIdx ? -1 : cIdx)}
            className="w-full flex items-center justify-between px-6 py-4 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-bold text-slate-800">{classroom.classroomName}</h3>
              <span className="text-sm text-slate-500">({classroom.assignments.length} / {classroom.rows * classroom.cols} seats filled)</span>
            </div>
            {expandedRoom === cIdx ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
          </button>

          {expandedRoom === cIdx && (
            <div className="p-6">
              <div className="mb-6 text-center">
                <div className="inline-flex items-center gap-2 px-10 py-2 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-lg text-xs font-medium tracking-wider uppercase">
                  BLACKBOARD / FRONT
                </div>
              </div>

              <div className="flex justify-center overflow-x-auto pb-4">
                <div>
                  <div className="flex mb-2" style={{ paddingLeft: '3rem' }}>
                    {Array.from({ length: classroom.cols }, (_, c) => (
                      <div key={c} className="w-[5.5rem] text-center text-xs font-medium text-slate-400">Col {c + 1}</div>
                    ))}
                  </div>
                  {Array.from({ length: classroom.rows }, (_, r) => (
                    <div key={r} className="flex items-center mb-2">
                      <div className="w-12 text-xs font-medium text-slate-400 text-right pr-3">
                        Row {String.fromCharCode(65 + r)}
                      </div>
                      <div className="flex gap-2">
                        {Array.from({ length: classroom.cols }, (_, c) => {
                          const assignment = classroom.assignments.find(a => a.row === r && a.col === c);
                          if (assignment) {
                            const year = assignment.student.year;
                            const colors = YEAR_COLORS[year];
                            return (
                              <div
                                key={`${r}-${c}`}
                                className={`w-20 h-16 rounded-lg border-2 ${colors.bg} ${colors.border} flex flex-col items-center justify-center p-1 transition-all hover:scale-105 hover:shadow-md cursor-default`}
                                title={`${assignment.student.name} (${assignment.student.rollNo}) — Year ${year}`}
                              >
                                <span className="text-[9px] font-bold opacity-60">{assignment.seatLabel}</span>
                                <span className={`text-[9px] font-bold ${colors.text} truncate max-w-[4.5rem]`}>
                                  {assignment.student.name.split(' ')[0]}
                                </span>
                                <span className="text-[8px] font-mono opacity-70">{assignment.student.rollNo}</span>
                              </div>
                            );
                          }
                          return (
                            <div key={`${r}-${c}`} className="w-20 h-16 rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center">
                              <span className="text-[10px] text-slate-300">Empty</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Detailed Assignment — {classroom.classroomName}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Seat</th>
                        <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Roll No</th>
                        <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Name</th>
                        <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Year</th>
                        <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Subject</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...classroom.assignments]
                        .sort((a, b) => a.row !== b.row ? a.row - b.row : a.col - b.col)
                        .map(a => (
                          <tr key={a.seatLabel} className="border-t border-slate-100 hover:bg-slate-50">
                            <td className="px-3 py-2 font-mono font-bold text-slate-700">{a.seatLabel}</td>
                            <td className="px-3 py-2 font-mono text-slate-600">{a.student.rollNo}</td>
                            <td className="px-3 py-2 text-slate-800 font-medium">{a.student.name}</td>
                            <td className="px-3 py-2">
                              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${YEAR_COLORS[a.student.year].badge}`}>
                                {a.student.year === 1 ? '1st' : a.student.year === 2 ? '2nd' : '3rd'} Year
                              </span>
                            </td>
                            <td className="px-3 py-2 text-xs text-slate-600">{a.subject.code} — {a.subject.name}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ======================== EXPORT VIEW ======================== */
function ExportView({
  isGenerated, onGenerate, onExport, arrangements: arrangementList, students, isGenerating,
}: {
  isGenerated: boolean;
  onGenerate: () => void;
  onExport: () => void;
  arrangements: FullArrangement[];
  students: Student[];
  isGenerating: boolean;
}) {
  const totalAssignments = (arrangementList ?? []).reduce(
    (sum, a) => sum + a.classrooms.reduce((s, c) => s + c.assignments.length, 0), 0
  );

  if (!isGenerated) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <FileSpreadsheet className="w-20 h-20 text-slate-300 mb-4" />
        <h3 className="text-xl font-semibold text-slate-600 mb-2">Generate Arrangement First</h3>
        <p className="text-slate-400 mb-6 text-center max-w-md">Add students, set the timetable, then generate before exporting.</p>
        <button
          onClick={onGenerate}
          disabled={isGenerating || students.length === 0}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold shadow-lg disabled:opacity-50"
        >
          {isGenerating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
          Generate Arrangement
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Export to Excel</h2>
        <p className="text-slate-500 mt-1">Download the complete seating arrangement as an Excel file</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-6 shadow-lg shadow-green-200">
            <FileSpreadsheet className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">CS_Dept_Seating_Arrangement.xlsx</h3>
          <p className="text-slate-500 mb-6 max-w-lg">
            Includes overview, student list, per-exam-slot seating grids, and a master assignment list.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 w-full max-w-2xl">
            {[
              { label: 'Students', value: students.length },
              { label: 'Exam Slots', value: arrangementList.length },
              { label: 'Classrooms', value: 3 },
              { label: 'Assignments', value: totalAssignments },
            ].map(item => (
              <div key={item.label} className="bg-slate-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-slate-800">{item.value}</div>
                <div className="text-xs text-slate-500 mt-1">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="w-full max-w-2xl mb-8">
            <h4 className="text-sm font-semibold text-slate-700 mb-3 text-left">Excel Sheets Included:</h4>
            <div className="space-y-2">
              {[
                { name: 'Overview', desc: 'Department summary, full timetable with dates & subjects' },
                { name: 'Student List', desc: `All ${students.length} students with roll numbers, year & section` },
                ...arrangementList.map((a: FullArrangement) => ({
                  name: `${a.timeSlot.day.slice(0, 3)}-${a.timeSlot.time.slice(0, 5).replace(':', '')}`,
                  desc: `${a.timeSlot.day}${a.timeSlot.date ? ' (' + a.timeSlot.date + ')' : ''} — seating grid + assignment table`,
                })),
                { name: 'Master List', desc: 'All seat assignments across all slots in a single table' },
              ].map((sheet, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg text-left">
                  <div className="w-8 h-8 rounded bg-green-100 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-4 h-4 text-green-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{sheet.name}</p>
                    <p className="text-xs text-slate-500 truncate">{sheet.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={onExport}
            className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all text-base font-bold shadow-xl shadow-green-200"
          >
            <Download className="w-5 h-5" />
            Download Excel File
          </button>
        </div>
      </div>
    </div>
  );
}
