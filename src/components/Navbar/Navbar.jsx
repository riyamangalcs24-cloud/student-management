import './Navbar.css';

function Navbar({ totalStudents }) {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <div className="navbar__logo" aria-hidden="true">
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
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <div className="navbar__titles">
            <h1 className="navbar__title">Student Management</h1>
            <span className="navbar__subtitle">Academic Records Dashboard</span>
          </div>
        </div>

        <div className="navbar__actions">
          <span className="navbar__pill">
            <span className="navbar__dot" aria-hidden="true" />
            {totalStudents} {totalStudents === 1 ? 'Student' : 'Students'} Enrolled
          </span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
