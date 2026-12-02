import mongoose from 'mongoose';
import Student from '../models/Student.js';
import { AppError } from '../middleware/errorMiddleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_FIELDS = ['name', 'email', 'rollNumber', 'course'];

const ensureValidObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid student ID format.', 400);
  }
};

const validateStudentInput = ({ name, email, rollNumber, course }, { partial = false } = {}) => {
  const errors = {};

  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      errors.name = 'Student name is required.';
    } else if (name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters long.';
    } else if (name.trim().length > 100) {
      errors.name = 'Name cannot exceed 100 characters.';
    }
  }

  if (!partial || email !== undefined) {
    if (typeof email !== 'string' || !email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }
  }

  if (!partial || rollNumber !== undefined) {
    if (typeof rollNumber !== 'string' || !rollNumber.trim()) {
      errors.rollNumber = 'Roll number is required.';
    } else if (rollNumber.trim().length > 40) {
      errors.rollNumber = 'Roll number cannot exceed 40 characters.';
    }
  }

  if (!partial || course !== undefined) {
    if (typeof course !== 'string' || !course.trim()) {
      errors.course = 'Course is required.';
    } else if (course.trim().length > 100) {
      errors.course = 'Course cannot exceed 100 characters.';
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError(Object.values(errors)[0], 400, errors);
  }
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Create a new student
// @route   POST /api/students
export const createStudent = async (req, res, next) => {
  try {
    const { name, email, rollNumber, course } = req.body || {};
    validateStudentInput({ name, email, rollNumber, course });

    const student = await Student.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      rollNumber: rollNumber.trim().toUpperCase(),
      course: course.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (supports optional ?search= and ?course= filters)
// @route   GET /api/students
export const getStudents = async (req, res, next) => {
  try {
    const { search, course } = req.query;
    const filter = {};

    if (typeof course === 'string' && course.trim() && course !== 'all') {
      filter.course = course.trim();
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { rollNumber: regex },
        { course: regex },
      ];
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single student by ID
// @route   GET /api/students/:id
export const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    ensureValidObjectId(id);

    const student = await Student.findById(id);
    if (!student) {
      throw new AppError('Student not found.', 404);
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing student by ID
// @route   PUT /api/students/:id
export const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    ensureValidObjectId(id);

    const body = req.body || {};
    const hasUpdatableField = ALLOWED_FIELDS.some((field) => body[field] !== undefined);
    if (!hasUpdatableField) {
      throw new AppError(
        'Provide at least one field to update (name, email, rollNumber, course).',
        400
      );
    }

    validateStudentInput(body, { partial: true });

    const student = await Student.findById(id);
    if (!student) {
      throw new AppError('Student not found.', 404);
    }

    if (body.name !== undefined) student.name = body.name.trim();
    if (body.email !== undefined) student.email = body.email.trim().toLowerCase();
    if (body.rollNumber !== undefined) {
      student.rollNumber = body.rollNumber.trim().toUpperCase();
    }
    if (body.course !== undefined) student.course = body.course.trim();

    const updatedStudent = await student.save();

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updatedStudent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student by ID
// @route   DELETE /api/students/:id
export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    ensureValidObjectId(id);

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      throw new AppError('Student not found.', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: deletedStudent,
    });
  } catch (error) {
    next(error);
  }
};
