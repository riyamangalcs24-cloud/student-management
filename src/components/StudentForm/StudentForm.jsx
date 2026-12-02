import { useEffect, useId, useState } from 'react';
import { COURSE_OPTIONS } from '../../constants/courses';
import './StudentForm.css';

const EMPTY_FORM = {
  name: '',
  email: '',
  rollNumber: '',
  course: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function StudentForm({
  initialData = null,
  existingStudents = [],
  onSubmit,
  onCancel,
  submitLabel = 'Add Student',
  submittingLabel = 'Saving...',
}) {
  const formId = useId();
  const [formValues, setFormValues] = useState(
    initialData
      ? {
          name: initialData.name,
          email: initialData.email,
          rollNumber: initialData.rollNumber,
          course: initialData.course,
        }
      : EMPTY_FORM
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormValues({
        name: initialData.name,
        email: initialData.email,
        rollNumber: initialData.rollNumber,
        course: initialData.course,
      });
    } else {
      setFormValues(EMPTY_FORM);
    }
    setErrors({});
    setServerError('');
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formValues.name.trim();
    const trimmedEmail = formValues.email.trim();
    const trimmedRoll = formValues.rollNumber.trim();
    const trimmedCourse = formValues.course.trim();

    if (!trimmedName) {
      nextErrors.name = 'Student name is required.';
    } else if (trimmedName.length < 2) {
      nextErrors.name = 'Name must be at least 2 characters.';
    } else if (trimmedName.length > 100) {
      nextErrors.name = 'Name cannot exceed 100 characters.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!trimmedRoll) {
      nextErrors.rollNumber = 'Roll number is required.';
    } else if (trimmedRoll.length > 40) {
      nextErrors.rollNumber = 'Roll number cannot exceed 40 characters.';
    } else {
      const duplicate = existingStudents.some(
        (student) =>
          student.rollNumber.toLowerCase() === trimmedRoll.toLowerCase() &&
          student.id !== initialData?.id
      );
      if (duplicate) {
        nextErrors.rollNumber = 'This roll number is already registered.';
      }
    }

    if (!trimmedCourse) {
      nextErrors.course = 'Course name is required.';
    } else if (trimmedCourse.length > 100) {
      nextErrors.course = 'Course cannot exceed 100 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      await onSubmit({
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        rollNumber: formValues.rollNumber.trim().toUpperCase(),
        course: formValues.course.trim(),
      });

      if (!initialData) {
        setFormValues(EMPTY_FORM);
        setErrors({});
      }
    } catch (error) {
      if (error?.errors && typeof error.errors === 'object') {
        setErrors((prev) => ({ ...prev, ...error.errors }));
      }
      if (error?.status === 409) {
        setErrors((prev) => ({
          ...prev,
          rollNumber: error.message || 'This roll number is already registered.',
        }));
      }
      setServerError(error?.message || 'Unable to save student. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormValues(EMPTY_FORM);
    setErrors({});
    setServerError('');
  };

  return (
    <form className="student-form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="student-form__alert" role="alert">
          {serverError}
        </div>
      )}

      <div className="student-form__group">
        <label htmlFor={`${formId}-name`} className="student-form__label">
          Full Name <span className="student-form__required">*</span>
        </label>
        <input
          id={`${formId}-name`}
          name="name"
          type="text"
          disabled={isSubmitting}
          className={`student-form__input ${errors.name ? 'is-invalid' : ''}`}
          placeholder="e.g. Aarav Sharma"
          value={formValues.name}
          onChange={handleChange}
        />
        {errors.name && <p className="student-form__error">{errors.name}</p>}
      </div>

      <div className="student-form__group">
        <label htmlFor={`${formId}-email`} className="student-form__label">
          Email Address <span className="student-form__required">*</span>
        </label>
        <input
          id={`${formId}-email`}
          name="email"
          type="email"
          disabled={isSubmitting}
          className={`student-form__input ${errors.email ? 'is-invalid' : ''}`}
          placeholder="e.g. student@university.edu"
          value={formValues.email}
          onChange={handleChange}
        />
        {errors.email && <p className="student-form__error">{errors.email}</p>}
      </div>

      <div className="student-form__row">
        <div className="student-form__group">
          <label htmlFor={`${formId}-roll`} className="student-form__label">
            Roll Number <span className="student-form__required">*</span>
          </label>
          <input
            id={`${formId}-roll`}
            name="rollNumber"
            type="text"
            disabled={isSubmitting}
            className={`student-form__input ${errors.rollNumber ? 'is-invalid' : ''}`}
            placeholder="e.g. CS2024001"
            value={formValues.rollNumber}
            onChange={handleChange}
          />
          {errors.rollNumber && (
            <p className="student-form__error">{errors.rollNumber}</p>
          )}
        </div>

        <div className="student-form__group">
          <label htmlFor={`${formId}-course`} className="student-form__label">
            Course <span className="student-form__required">*</span>
          </label>
          <input
            id={`${formId}-course`}
            name="course"
            type="text"
            list={`${formId}-course-list`}
            disabled={isSubmitting}
            className={`student-form__input ${errors.course ? 'is-invalid' : ''}`}
            placeholder="e.g. Computer Science"
            value={formValues.course}
            onChange={handleChange}
          />
          <datalist id={`${formId}-course-list`}>
            {COURSE_OPTIONS.map((course) => (
              <option key={course} value={course} />
            ))}
          </datalist>
          {errors.course && <p className="student-form__error">{errors.course}</p>}
        </div>
      </div>

      <div className="student-form__actions">
        {onCancel ? (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Reset
          </button>
        )}
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;
