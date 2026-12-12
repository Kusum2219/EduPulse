
const API_URL = 'http://localhost:5000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

export const getDashboard = () => request('/dashboard');

export const getStudents = () => request('/students');

export const addStudent = (student: object) =>
  request('/students', {
    method: 'POST',
    body: JSON.stringify(student)
  });

export const updateStudent = (id: number, student: object) =>
  request(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(student)
  });

export const deleteStudent = (id: number) =>
  request(`/students/${id}`, { method: 'DELETE' });

export const getLeads = () => request('/leads');

export const addLead = (lead: object) =>
  request('/leads', {
    method: 'POST',
    body: JSON.stringify(lead)
  });

export const updateLead = (id: number, lead: object) =>
  request(`/leads/${id}`, {
    method: 'PUT',
    body: JSON.stringify(lead)
  });

export const deleteLead = (id: number) =>
  request(`/leads/${id}`, { method: 'DELETE' });

export const getCourses = () => request('/courses');
export const getEnrollments = () => request('/enrollments');


export const addCourse = (course: object) =>
  request('/courses', {
    method: 'POST',
    body: JSON.stringify(course)
  });

export const updateCourse = (id: number, course: object) =>
  request(`/courses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(course)
  });

export const deleteCourse = (id: number) =>
  request(`/courses/${id}`, { method: 'DELETE' });

export const addEnrollment = (enrollment: object) =>
  request('/enrollments', {
    method: 'POST',
    body: JSON.stringify(enrollment)
  });

export const updateEnrollment = (id: number, enrollment: object) =>
  request(`/enrollments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(enrollment)
  });

export const deleteEnrollment = (id: number) =>
  request(`/enrollments/${id}`, { method: 'DELETE' });
