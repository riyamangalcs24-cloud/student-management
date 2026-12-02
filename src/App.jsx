import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Modal from './components/Modal/Modal';
import Navbar from './components/Navbar/Navbar';
import SearchBar from './components/SearchBar/SearchBar';
import StatCard from './components/StatCard/StatCard';
import StudentForm from './components/StudentForm/StudentForm';
import StudentTable from './components/StudentTable/StudentTable';
import Toast from './components/Toast/Toast';
import {
  createStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from './services/studentApi';
import './App.css';

function App() {
  const [allStudents, setAllStudents] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [toast, setToast] = useState(null);
  const hasLoadedOnce = useRef(false);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const loadDirectory = useCallback(
    async ({ search = searchQuery, course = selectedCourse, signal } = {}) => {
      const hasFilters = search.trim() !== '' || course !== 'all';

      if (!hasLoadedOnce.current) {
        setIsInitialLoading(true);
      } else {
        setIsSearching(true);
      }
      setFetchError('');

      try {
        if (!hasFilters) {
          const list = await fetchStudents({ signal });
          setAllStudents(list);
          setStudents(list);
        } else {
          const [filteredList, fullList] = await Promise.all([
            fetchStudents({ search, course, signal }),
            fetchStudents({ signal }),
          ]);
          setStudents(filteredList);
          setAllStudents(fullList);
        }
        hasLoadedOnce.current = true;
      } catch (error) {
        if (error.name === 'AbortError') return;
        setFetchError(
          error.message || 'Unable to connect to the server. Please try again.'
        );
      } finally {
        if (!signal?.aborted) {
          setIsInitialLoading(false);
          setIsSearching(false);
        }
      }
    },
    [searchQuery, selectedCourse]
  );

  useEffect(() => {
    const controller = new AbortController();
    const delay = hasLoadedOnce.current ? 250 : 0;

    const timer = setTimeout(() => {
      loadDirectory({
        search: searchQuery,
        course: selectedCourse,
        signal: controller.signal,
      });
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedCourse, loadDirectory]);

  const uniqueCourses = useMemo(() => {
    const set = new Set(allStudents.map((student) => student.course));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allStudents]);

  useEffect(() => {
    if (
      selectedCourse !== 'all' &&
      !isInitialLoading &&
      !fetchError &&
      !uniqueCourses.includes(selectedCourse)
    ) {
      setSelectedCourse('all');
    }
  }, [selectedCourse, uniqueCourses, isInitialLoading, fetchError]);

  const topCourse = useMemo(() => {
    if (allStudents.length === 0) return null;
    const counts = new Map();
    for (const student of allStudents) {
      counts.set(student.course, (counts.get(student.course) || 0) + 1);
    }
    let bestCourse = '';
    let bestCount = 0;
    for (const [course, count] of counts.entries()) {
      if (count > bestCount) {
        bestCourse = course;
        bestCount = count;
      }
    }
    return bestCourse ? { course: bestCourse, count: bestCount } : null;
  }, [allStudents]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCourse !== 'all';

  const handleAddStudent = async (formData) => {
    const created = await createStudent(formData);
    await loadDirectory();
    showToast(`${created.name} has been added.`, 'success');
  };

  const handleUpdateStudent = async (formData) => {
    if (!editingStudent) return;
    const updated = await updateStudent(editingStudent.id, formData);
    await loadDirectory();
    showToast(`Updated ${updated.name}'s record.`, 'info');
    setEditingStudent(null);
  };

  const handleOpenDelete = (student) => {
    setDeleteError('');
    setDeletingStudent(student);
  };

  const handleCloseDelete = () => {
    if (isDeleting) return;
    setDeleteError('');
    setDeletingStudent(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent || isDeleting) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      await deleteStudent(deletingStudent.id);
      const removedName = deletingStudent.name;
      setDeletingStudent(null);
      await loadDirectory();
      showToast(`Removed ${removedName}.`, 'danger');
    } catch (error) {
      setDeleteError(error.message || 'Failed to delete student.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCourse('all');
  };

  return (
    <div className="app-shell">
      <Navbar totalStudents={allStudents.length} />

      <main className="dashboard">
        <section className="dashboard__hero">
          <div>
            <h2 className="dashboard__heading">Student Directory Dashboard</h2>
            <p className="dashboard__subheading">
              Manage student enrollments, search academic records, and update
              course details in real time.
            </p>
          </div>
        </section>

        <section className="stats-grid" aria-label="Dashboard summary">
          <StatCard
            label="Total Students"
            value={allStudents.length}
            helper="Currently enrolled"
            tone="primary"
            icon={
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            }
          />
          <StatCard
            label="Active Courses"
            value={uniqueCourses.length}
            helper="Across departments"
            tone="info"
            icon={
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
            }
          />
          <StatCard
            label="Visible Records"
            value={students.length}
            helper={hasActiveFilters ? 'Filtered view active' : 'Showing all students'}
            tone="success"
            icon={
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
            }
          />
          <StatCard
            label="Top Course"
            value={topCourse ? topCourse.course : '—'}
            helper={
              topCourse
                ? `${topCourse.count} ${
                    topCourse.count === 1 ? 'student' : 'students'
                  } enrolled`
                : 'No course data'
            }
            tone="warning"
            icon={
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            }
          />
        </section>

        <section className="workspace-grid">
          <aside className="panel panel--form">
            <div className="panel__header">
              <div>
                <h3 className="panel__title">Add Student</h3>
                <p className="panel__subtitle">
                  Register a new student to the directory
                </p>
              </div>
            </div>
            <div className="panel__body">
              <StudentForm
                existingStudents={allStudents}
                onSubmit={handleAddStudent}
                submitLabel="Add Student"
                submittingLabel="Adding..."
              />
            </div>
          </aside>

          <div className="panel panel--table">
            <div className="panel__header panel__header--stack">
              <div className="panel__title-row">
                <div>
                  <h3 className="panel__title">Enrolled Students</h3>
                  <p className="panel__subtitle">
                    {isSearching
                      ? 'Updating results...'
                      : `Showing ${students.length} of ${allStudents.length} ${
                          allStudents.length === 1 ? 'record' : 'records'
                        }`}
                  </p>
                </div>
              </div>
              <SearchBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCourse={selectedCourse}
                onCourseChange={setSelectedCourse}
                courses={uniqueCourses}
              />
            </div>
            <StudentTable
              students={students}
              totalCount={allStudents.length}
              isLoading={isInitialLoading}
              error={fetchError}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
              onRetry={() => loadDirectory()}
              onEdit={setEditingStudent}
              onDelete={handleOpenDelete}
            />
          </div>
        </section>
      </main>

      <Modal
        isOpen={Boolean(editingStudent)}
        title="Edit Student Details"
        onClose={() => setEditingStudent(null)}
      >
        <StudentForm
          initialData={editingStudent}
          existingStudents={allStudents}
          onSubmit={handleUpdateStudent}
          onCancel={() => setEditingStudent(null)}
          submitLabel="Save Changes"
          submittingLabel="Saving..."
        />
      </Modal>

      <Modal
        isOpen={Boolean(deletingStudent)}
        title="Delete Student"
        onClose={handleCloseDelete}
      >
        <div className="delete-confirm">
          {deleteError && (
            <div className="delete-confirm__error" role="alert">
              {deleteError}
            </div>
          )}
          <p className="delete-confirm__text">
            Are you sure you want to remove{' '}
            <strong>{deletingStudent?.name}</strong> (
            <code>{deletingStudent?.rollNumber}</code>) from the student
            directory? This action cannot be undone.
          </p>
          <div className="delete-confirm__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleCloseDelete}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>
        </div>
      </Modal>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
