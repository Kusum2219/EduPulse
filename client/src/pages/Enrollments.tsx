
import { useEffect, useState } from 'react';
import { Plus, Search, Trash2, X, GraduationCap } from 'lucide-react';
import {
  getEnrollments, getStudents, getCourses,
  addEnrollment, updateEnrollment, deleteEnrollment
} from '../services/api';

interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  student_name: string;
  course_name: string;
  progress: number;
  status: string;
}

interface Student {
  id: number;
  name: string;
}

interface Course {
  id: number;
  title: string;
}

const inputClass = 'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500';

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [e, s, c] = await Promise.all([
        getEnrollments(), getStudents(), getCourses()
      ]);
      setEnrollments(e.enrollments);
      setStudents(s.students);
      setCourses(c.courses);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);
      await addEnrollment({
        student_id: Number(studentId),
        course_id: Number(courseId)
      });
      setShowModal(false);
      setStudentId('');
      setCourseId('');
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Enrollment failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleProgress(item: Enrollment, progress: number) {
    const status = progress === 100 ? 'Completed' : 'Ongoing';

    try {
      await updateEnrollment(item.id, { progress, status });
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Progress update failed');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this enrollment?')) return;
    try {
      await deleteEnrollment(id);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const filtered = enrollments.filter(e =>
    `${e.student_name} ${e.course_name}`.toLowerCase().includes(search.toLowerCase())
  );

  const completed = enrollments.filter(e => e.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-9">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Enrollments</h1>
          <p className="mt-1 text-sm text-slate-500">Manage student course registrations and progress</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm text-white">
          <Plus size={18}/> New Enrollment
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat title="Total Enrollments" value={enrollments.length}/>
        <Stat title="Ongoing" value={enrollments.length - completed}/>
        <Stat title="Completed" value={completed}/>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <h2 className="font-semibold">Enrollment Directory</h2>
          <div className="relative w-full sm:w-72">
            <Search size={17} className="absolute left-3 top-3 text-slate-400"/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student or course..." className={`${inputClass} pl-9`}/>
          </div>
        </div>

        {error && <p className="m-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Course</th>
                <th className="px-5 py-4">Progress</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map(item => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium">{item.student_name}</td>
                  <td className="px-5 py-4 text-slate-500">{item.course_name}</td>
                  <td className="min-w-48 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={item.progress}
                        onChange={e => handleProgress(item, Number(e.target.value))}
                        className="w-24"
                      />
                      <span>{item.progress}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs ${item.status === 'Completed' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => handleDelete(item.id)} className="text-red-500">
                      <Trash2 size={17}/>
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No enrollments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex justify-between">
              <h2 className="font-bold">Create Enrollment</h2>
              <button onClick={() => setShowModal(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Select Student</label>
                <select required value={studentId} onChange={e => setStudentId(e.target.value)} className={inputClass}>
                  <option value="">Choose student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Select Course</label>
                <select required value={courseId} onChange={e => setCourseId(e.target.value)} className={inputClass}>
                  <option value="">Choose course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
                <button disabled={saving || !students.length || !courses.length} className="rounded-lg bg-blue-600 px-5 py-2 text-sm text-white disabled:opacity-50">
                  {saving ? 'Saving...' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <GraduationCap className="mb-3 text-blue-600"/>
      <p className="text-sm text-slate-500">{title}</p>
      <h2 className="mt-1 text-2xl font-bold">{value}</h2>
    </div>
  );
}
