
import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, BookOpen } from 'lucide-react';
import { getCourses, addCourse, updateCourse, deleteCourse } from '../services/api';

interface Course {
  id: number;
  title: string;
  category: string;
  duration_weeks: number;
  fee: number;
}

const emptyForm = {
  title: '',
  category: 'Development',
  duration_weeks: 4,
  fee: 0
};

const inputClass = 'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadCourses() {
    try {
      setLoading(true);
      const data = await getCourses();
      setCourses(data.courses);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Could not load courses');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEdit(course: Course) {
    setEditingId(course.id);
    setForm({
      title: course.title,
      category: course.category || 'Development',
      duration_weeks: course.duration_weeks,
      fee: Number(course.fee)
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setSaving(true);

      if (editingId !== null) {
        await updateCourse(editingId, form);
      } else {
        await addCourse(form);
      }

      setShowModal(false);
      await loadCourses();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this course?')) return;

    try {
      await deleteCourse(id);
      await loadCourses();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Delete failed');
    }
  }

  const filtered = courses.filter(course =>
    `${course.title} ${course.category}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-9">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Courses Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage courses, fees and duration</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white">
          <Plus size={18}/> Add Course
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <BookOpen className="mb-3 text-blue-600"/>
          <p className="text-sm text-slate-500">Total Courses</p>
          <h2 className="mt-1 text-2xl font-bold">{courses.length}</h2>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Total Course Categories</p>
          <h2 className="mt-1 text-2xl font-bold">
            {new Set(courses.map(c => c.category)).size}
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <h2 className="font-semibold">Course Directory</h2>
          <div className="relative w-full sm:w-72">
            <Search size={17} className="absolute left-3 top-3 text-slate-400"/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses..." className={`${inputClass} pl-9`}/>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Course</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Duration</th>
                <th className="px-5 py-4">Fee</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center">No courses found</td></tr>
              ) : filtered.map(course => (
                <tr key={course.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium">{course.title}</td>
                  <td className="px-5 py-4 text-slate-500">{course.category}</td>
                  <td className="px-5 py-4">{course.duration_weeks} weeks</td>
                  <td className="px-5 py-4 font-medium">₹{Number(course.fee).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-3">
                      <button onClick={() => openEdit(course)} className="text-blue-600"><Pencil size={17}/></button>
                      <button onClick={() => handleDelete(course.id)} className="text-red-500"><Trash2 size={17}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex justify-between">
              <h2 className="text-lg font-bold">{editingId ? 'Edit Course' : 'Add Course'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20}/></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Course Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className={inputClass}/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className={inputClass}>
                  <option>Development</option>
                  <option>Data Science</option>
                  <option>AI/ML</option>
                  <option>Analytics</option>
                  <option>Business</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Duration (weeks)</label>
                <input required min="1" type="number" value={form.duration_weeks} onChange={e => setForm({...form, duration_weeks: Number(e.target.value)})} className={inputClass}/>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Fee (₹)</label>
                <input required min="0" type="number" value={form.fee} onChange={e => setForm({...form, fee: Number(e.target.value)})} className={inputClass}/>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
                <button disabled={saving} className="rounded-lg bg-blue-600 px-5 py-2 text-sm text-white disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
