import './StudentTable.css';

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getCourseTone(course) {
  const palette = ['indigo', 'emerald', 'sky', 'amber', 'violet', 'rose'];
  let hash = 0;
  for (let i = 0; i < course.length; i += 1) {
    hash = course.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

function StudentTable({
  students,
  totalCount,
  isLoading = false,
  error = '',
  hasActiveFilters,
  onClearFilters,
  onRetry,
  onEdit,
  onDelete,
}) {
  if (isLoading) {
    return (
      <div className="table-state" role="status" aria-live="polite">
        <div className="table-spinner" aria-hidden="true" />
        <h3 className="table-empty__title">Loading students...</h3>
        <p className="table-empty__desc">
          Fetching enrolled student records from MongoDB.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="table-state" role="alert">
        <div className="table-state__icon table-state__icon--error" aria-hidden="true">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
        </div>
        <h3 className="table-empty__title">Failed to load students</h3>
        <p className="table-empty__desc">{error}</p>
        {onRetry && (
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="table-empty">
        <div className="table-empty__icon" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <h3 className="table-empty__title">
          {totalCount === 0 ? 'No students enrolled yet' : 'No matching students found'}
        </h3>
        <p className="table-empty__desc">
          {totalCount === 0
            ? 'Use the Add Student form to enroll your first student.'
            : 'Try adjusting your search query or course filter.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="student-table-wrap">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Roll Number</th>
            <th>Email</th>
            <th>Course</th>
            <th className="student-table__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const tone = getCourseTone(student.course);
            return (
              <tr key={student.id}>
                <td data-label="Student">
                  <div className="student-cell">
                    <span
                      className={`student-avatar student-avatar--${tone}`}
                      aria-hidden="true"
                    >
                      {getInitials(student.name)}
                    </span>
                    <span className="student-name">{student.name}</span>
                  </div>
                </td>
                <td data-label="Roll Number">
                  <span className="roll-pill">{student.rollNumber}</span>
                </td>
                <td data-label="Email">
                  <a className="student-email" href={`mailto:${student.email}`}>
                    {student.email}
                  </a>
                </td>
                <td data-label="Course">
                  <span className={`course-badge course-badge--${tone}`}>
                    {student.course}
                  </span>
                </td>
                <td data-label="Actions" className="student-table__actions-cell">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="action-btn action-btn--edit"
                      onClick={() => onEdit(student)}
                      aria-label={`Edit ${student.name}`}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn--delete"
                      onClick={() => onDelete(student)}
                      aria-label={`Delete ${student.name}`}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                      <span>Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default StudentTable;
