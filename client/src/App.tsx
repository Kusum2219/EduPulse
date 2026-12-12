
import { useEffect, useState } from 'react';
import {
  Users,
  UserPlus,
  BookOpen,
  GraduationCap,
  TrendingUp,
  RefreshCw,
  LayoutDashboard,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { getDashboard } from './services/api';
import Students from './pages/Students';
import Leads from './pages/Leads';
import Courses from './pages/Courses';
import Enrollments from './pages/Enrollments';
import Analytics from './pages/Analytics';


interface DashboardData {
  total_students: string;
  total_leads: string;
  total_courses: string;
  total_enrollments: string;
  converted_leads: string;
  completed_enrollments: string;
  avg_progress: string;
}

interface Enrollment {
  id: number;
  student_name: string;
  course_name: string;
  progress: number;
  status: string;
}

function App() {
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePage, setActivePage] = useState<
  'dashboard' | 'students' | 'leads' | 'courses' | 'enrollments' | 'analytics'
>('dashboard');

  async function loadDashboard() {
    try {
      setLoading(true);
      setError('');

      const data = await getDashboard();

      setStats(data.stats);
      setEnrollments(data.recentEnrollments);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load dashboard'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const conversionRate =
    stats && Number(stats.total_leads) > 0
      ? Math.round(
          (Number(stats.converted_leads) / Number(stats.total_leads)) * 100
        )
      : 0;

  const cards = [
    {
      title: 'Total Students',
      value: stats?.total_students ?? '0',
      icon: Users,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'Total Leads',
      value: stats?.total_leads ?? '0',
      icon: UserPlus,
      color: 'bg-purple-50 text-purple-600'
    },
    {
      title: 'Total Courses',
      value: stats?.total_courses ?? '0',
      icon: BookOpen,
      color: 'bg-orange-50 text-orange-600'
    },
    {
      title: 'Enrollments',
      value: stats?.total_enrollments ?? '0',
      icon: GraduationCap,
      color: 'bg-green-50 text-green-600'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 md:block">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <GraduationCap size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold">EduPulse</h1>
            <p className="text-xs text-slate-500">Learning Analytics</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        
<button
  onClick={() => setActivePage('dashboard')}
  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium ${
    activePage === 'dashboard'
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-50'
  }`}
>
  <LayoutDashboard size={19} />
  Dashboard
</button>

<button
  onClick={() => setActivePage('students')}
  className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium ${
    activePage === 'students'
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-50'
  }`}
>
  <Users size={19} />
  Students
</button>


<button
  onClick={() => setActivePage('leads')}
  className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium ${
    activePage === 'leads'
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-50'
  }`}
>
  <UserPlus size={19} />
  Leads
</button>


<button
  onClick={() => setActivePage('courses')}
  className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium ${
    activePage === 'courses'
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-50'
  }`}
>
  <BookOpen size={19}/>
  Courses
</button>

<button
  onClick={() => setActivePage('enrollments')}
  className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium ${
    activePage === 'enrollments'
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-50'
  }`}
>
  <GraduationCap size={19}/>
  Enrollments
</button>

<button
  onClick={() => setActivePage('analytics')}
  className={`mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium ${
    activePage === 'analytics'
      ? 'bg-blue-50 text-blue-700'
      : 'text-slate-600 hover:bg-slate-50'
  }`}
>
  <Activity size={19} />
  Analytics
</button>


        <div className="mt-8 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-400">EduPulse Management</p>
          <p className="mt-2 text-sm text-slate-500">
            Student and course management
          </p>
        </div>
      </aside>

      <main className="min-h-screen md:ml-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-9">
          <div>
            
<h2 className="text-xl font-bold">
  {activePage === 'dashboard'
    ? 'Dashboard Overview'
    : activePage === 'students'
      ? 'Students Management'
      : activePage === 'leads'
        ? 'Leads Management'
        : activePage === 'courses'
          ? 'Courses Management'
          : activePage === 'enrollments'
            ? 'Enrollments Management'
            : 'Analytics & Reports'}
</h2>
            <p className="text-sm text-slate-500">
              Monitor your learning platform performance
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

       
  {activePage === 'students' ? (
  <Students />
) : activePage === 'leads' ? (
  <Leads />
) : activePage === 'courses' ? (
  <Courses />
) : activePage === 'enrollments' ? (
  <Enrollments />
) : activePage === 'analytics' ? (
  <Analytics />
) : (
  <div className="p-5 md:p-9">
          {loading && (
            <div className="mb-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
              Loading live database analytics...
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={loadDashboard}
                className="ml-3 font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          <div className="mb-7">
            <h3 className="text-lg font-semibold">Platform Summary</h3>
            <p className="text-sm text-slate-500">
              Live metrics fetched from PostgreSQL
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">{card.title}</p>
                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <h3 className="mt-5 text-3xl font-bold">
                    {loading ? '—' : card.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    Current database records
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-7 grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
              <div className="mb-6 flex items-center gap-2">
                <Activity className="text-blue-600" size={21} />
                <h3 className="font-semibold">Learning Performance</h3>
              </div>

              <div className="grid gap-7 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-500">Conversion Rate</p>
                  <h3 className="mt-2 text-3xl font-bold">
                    {loading ? '—' : `${conversionRate}%`}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Converted leads / total leads
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Average Progress</p>
                  <h3 className="mt-2 text-3xl font-bold">
                    {loading ? '—' : `${stats?.avg_progress ?? 0}%`}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Across all enrollments
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Completed Courses</p>
                  <h3 className="mt-2 text-3xl font-bold">
                    {loading ? '—' : stats?.completed_enrollments ?? 0}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Completed enrollments
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-500">Overall learning progress</span>
                  <span className="font-semibold">
                    {stats?.avg_progress ?? 0}%
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{
                      width: `${Math.min(Number(stats?.avg_progress ?? 0), 100)}%`
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center gap-2">
                <CheckCircle2 className="text-green-600" size={21} />
                <h3 className="font-semibold">Enrollment Status</h3>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="text-sm text-slate-500">Ongoing</p>
                  <h3 className="mt-1 text-2xl font-bold">
                    {loading
                      ? '—'
                      : Number(stats?.total_enrollments ?? 0) -
                        Number(stats?.completed_enrollments ?? 0)}
                  </h3>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Completed</p>
                  <h3 className="mt-1 text-2xl font-bold text-green-600">
                    {loading ? '—' : stats?.completed_enrollments ?? 0}
                  </h3>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-6">
              <h3 className="font-semibold">Recent Enrollments</h3>
              <p className="mt-1 text-sm text-slate-500">
                Latest student course activity
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Student</th>
                    <th className="px-6 py-4 font-medium">Course</th>
                    <th className="px-6 py-4 font-medium">Progress</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 font-medium">
                        {item.student_name}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {item.course_name}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                          <span>{item.progress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.status === 'Completed'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {!loading && enrollments.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                        No enrollments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            EduPulse · Learning Management & Analytics Platform
          </p>
        </div>
        )}
      </main>
    </div>
  );
}

export default App;
