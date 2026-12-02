const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const normalizeStudent = (student) => ({
  ...student,
  id: student._id || student.id,
});

async function request(path, options = {}) {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.errors = payload?.errors || null;
    throw error;
  }

  return payload;
}

export async function fetchStudents({ search = '', course = 'all', signal } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) {
    params.set('search', search.trim());
  }
  if (course && course !== 'all') {
    params.set('course', course);
  }

  const query = params.toString();
  const payload = await request(`/students${query ? `?${query}` : ''}`, {
    method: 'GET',
    signal,
  });

  return Array.isArray(payload?.data)
    ? payload.data.map(normalizeStudent)
    : [];
}

export async function createStudent(studentData) {
  const payload = await request('/students', {
    method: 'POST',
    body: studentData,
  });
  return normalizeStudent(payload.data);
}

export async function updateStudent(id, studentData) {
  const payload = await request(`/students/${id}`, {
    method: 'PUT',
    body: studentData,
  });
  return normalizeStudent(payload.data);
}

export async function deleteStudent(id) {
  const payload = await request(`/students/${id}`, {
    method: 'DELETE',
  });
  return payload?.data ? normalizeStudent(payload.data) : null;
}
