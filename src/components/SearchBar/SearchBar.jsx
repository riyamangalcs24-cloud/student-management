import './SearchBar.css';

function SearchBar({
  searchQuery,
  onSearchChange,
  selectedCourse,
  onCourseChange,
  courses,
}) {
  return (
    <div className="search-bar">
      <div className="search-bar__input-wrap">
        <span className="search-bar__icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </span>
        <label htmlFor="student-search" className="sr-only">
          Search students
        </label>
        <input
          id="student-search"
          type="text"
          className="search-bar__input"
          placeholder="Search by name, email, roll number, or course..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-bar__clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="search-bar__filter-wrap">
        <label htmlFor="course-filter" className="sr-only">
          Filter by course
        </label>
        <select
          id="course-filter"
          className="search-bar__select"
          value={selectedCourse}
          onChange={(e) => onCourseChange(e.target.value)}
        >
          <option value="all">All Courses</option>
          {courses.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default SearchBar;
