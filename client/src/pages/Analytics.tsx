
import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Download, TrendingUp, Users, BookOpen, Target } from 'lucide-react';
import { getStudents, getLeads, getCourses, getEnrollments } from '../services/api';

interface Student {
  id: number;
  name: string;
  status: string;
}

interface Lead {
  id: number;
  name: string;
  source: string;
  status: string;
}

interface Course {
  id: number;
  title: string;
}

interface Enrollment {
  id: number;
  student_name: string;
  course_name: string;
  progress: number;
  status: string;
}

const COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#f43f5e'];

export default function Analytics() {
  const [students, setStudents] = useState<Student[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const [studentRes, leadRes, courseRes, enrollmentRes] =
          await Promise.all([
            getStudents(),
            getLeads(),
            getCourses(),
            getEnrollments(),
          ]);

        setStudents(studentRes.students || []);
        setLeads(leadRes.leads || []);
        setCourses(courseRes.courses || []);
        setEnrollments(enrollmentRes.enrollments || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load analytics');
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const stats = useMemo(() => {
    const converted = leads.filter(
      (lead) => lead.status?.toLowerCase() === 'converted'
    ).length;

    const completed = enrollments.filter(
      (item) => item.status?.toLowerCase() === 'completed'
    ).length;

    const averageProgress = enrollments.length
      ? Math.round(
          enrollments.reduce((sum, item) => sum + Number(item.progress || 0), 0) /
          enrollments.length
        )
      : 0;

    return {
      students: students.length,
      courses: courses.length,
      enrollments: enrollments.length,
      conversion: leads.length
        ? Math.round((converted / leads.length) * 100)
        : 0,
      completed,
      averageProgress,
    };
  }, [students, leads, courses, enrollments]);

  const studentData = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((student) => {
      const status = student.status || 'Unknown';
      counts[status] = (counts[status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [students]);

  const leadData = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((lead) => {
      const source = lead.source || 'Unknown';
      counts[source] = (counts[source] || 0) + 1;
    });
    return Object.entries(counts).map(([name, leads]) => ({ name, leads }));
  }, [leads]);

  const courseData = useMemo(() => {
    const counts: Record<string, number> = {};
    enrollments.forEach((item) => {
      const course = item.course_name || 'Unknown';
      counts[course] = (counts[course] || 0) + 1;
    });
    return Object.entries(counts).map(([name, enrollments]) => ({
      name,
      enrollments,
    }));
  }, [enrollments]);

  const exportCSV = () => {
    const rows = [
      ['Student', 'Course', 'Progress', 'Status'],
      ...enrollments.map((item) => [
        item.student_name,
        item.course_name,
        `${item.progress}%`,
        item.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'edupulse-analytics.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="p-8 text-gray-500">Loading analytics...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-600">{error}</div>;
  }

  const cards = [
    { label: 'Total Students', value: stats.students, icon: Users },
    { label: 'Total Courses', value: stats.courses, icon: BookOpen },
    { label: 'Enrollments', value: stats.enrollments, icon: TrendingUp },
    { label: 'Lead Conversion', value: `${stats.conversion}%`, icon: Target },
  ];

  return (
    <div className="space-y-6 p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics & Reports</h2>
          <p className="mt-1 text-sm text-gray-500">
            Insights generated from your EduPulse database.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{card.label}</p>
                <Icon className="text-indigo-600" size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="mb-5 font-semibold text-gray-900">Students by Status</h3>
          {studentData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={studentData} dataKey="value" nameKey="name" outerRadius={95} label>
                  {studentData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-gray-400">No student data available</p>}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="mb-5 font-semibold text-gray-900">Leads by Source</h3>
          {leadData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={leadData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="leads" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-gray-400">No lead data available</p>}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 xl:col-span-2">
          <h3 className="mb-5 font-semibold text-gray-900">Enrollments by Course</h3>
          {courseData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={courseData} margin={{ bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" interval={0} angle={-12} textAnchor="end" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="enrollments" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="py-16 text-center text-gray-400">No enrollment data available</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Completed Enrollments</p>
          <p className="mt-2 text-2xl font-bold">{stats.completed}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Average Learning Progress</p>
          <p className="mt-2 text-2xl font-bold">{stats.averageProgress}%</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Converted Leads</p>
          <p className="mt-2 text-2xl font-bold">{leads.filter(
            (lead) => lead.status?.toLowerCase() === 'converted'
          ).length}</p>
        </div>
      </div>
    </div>
  );
}
