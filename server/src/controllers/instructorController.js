const { phoneNumberExists, 
        emailExists, 
        createStudentAccount ,
        getListStudents,
        updateStudentByInStructor,
        deleteStudent,
        getUserByPhoneNumber,
        createLesson,
        getLessons,
        updateLesson,
        deleteLesson,
        assignLesson,
        getStudentsByLessonId
    } = require("../services/firebaseService");
const { sendSetupEmail } = require("../services/emailService"); 
const crypto = require('crypto');

const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const isValidPhoneNumber = (phoneNumber) => {
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    return phoneRegex.test(phoneNumber);
};

exports.addStudent = async (req, res) => {
    try {
        const { name, phoneNumber, email } = req.body;
        // Validate input
        if (!name || !phoneNumber || !email) {
            return res.status(400).json({ message: "Missing required fields." });
        }

        // Validate email format
        if (!isValidEmail(email)) {
        return res.status(400).json({ message: 'Invalid email format.' });
        }

        // Validate phone number format
        if (!isValidPhoneNumber(phoneNumber)) {
            return res.status(400).json({ message: 'Invalid phone number format.' });
        }

        // Check phone number and email exist
        const phoneExists = await phoneNumberExists(phoneNumber);
        if (phoneExists) {
            return res.status(409).json({ error: 'Phone number already exists.' });
        }

        // Check email exists
        const emailFound = await emailExists(email);
        if (emailFound) {
            return res.status(409).json({ message: "Email already exists." });
        }

        // Create setup token
        const setupToken = crypto.randomBytes(32).toString('hex');

        // Create student account
        await createStudentAccount(phoneNumber, name, email, setupToken);

        // Send setup email with the token to the student
        const setupLink = `localhost:5173/ManageClassRoom/auth/setup-password?token=${setupToken}&email=${email}`;
        console.log(`Setup link: ${setupLink}`);
        await sendSetupEmail(email, setupLink);

        res.status(201).json({ message: "Student added successfully. A setup email has been sent." });

    } catch (error) {
        console.error("Error adding student:", error);
        res.status(500).json({ message: "Error adding student.", error });
    }
};

exports.getStudents = async (req, res) => {
  try {
    // Get list of students
    const students = await getListStudents();
    res.status(200).json({ students });
  } catch (error) {
    console.error('Error getting students:', error);
    res.status(500).json({ message: "Error getting student list.", error: error.message });
  }
};

exports.editStudent = async (req, res) => {
  try {
    const { phone } = req.params;
    const dataToUpdate = req.body;

    // Validate email format
    if (!isValidEmail(dataToUpdate.email)) {
    return res.status(400).json({ message: 'Invalid email format.' });
    }

    // Update student
    const result = await updateStudentByInStructor(phone, dataToUpdate);
    if (!result.success) {
      return res.status(400).json({ message: result.message });
    }

    res.status(200).json({ message: "Student profile updated successfully." });
  } catch (error) {
    console.error('Error editing student:', error);
    res.status(500).json({ message: "Error updating student profile.", error: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const { phone } = req.params;

    // Delete student
    const success = await deleteStudent(phone);
    if (!success) {
      return res.status(404).json({ message: "Student not found or not a student account." });
    }

    res.status(200).json({ message: "Student deleted successfully." });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ message: "Error deleting student.", error: error.message });
  }
};


exports.createLesson = async (req, res) => {
  try {
    const lessonData = req.body;
    // Create lesson
    const lessonId = await createLesson(lessonData);
    res.status(201).json({ message: "Lesson created successfully.", lessonId });
  } catch (error) {
    console.error('Error creating lesson:', error);
    res.status(500).json({ message: "Error creating lesson.", error: error.message });
  }
};

exports.getLessons = async (req, res) => {
  try {
    // Get list of lessons
    const lessons = await getLessons();
    res.status(200).json({ lessons });
  } catch (error) {
    console.error('Error getting lessons:', error);
    res.status(500).json({ message: "Error getting lessons.", error: error.message });
  }
};

exports.editLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const dataToUpdate = req.body;
    // Update lesson
    const result = await updateLesson(id, dataToUpdate);
    if (!result.success) {
      return res.status(404).json({ message: result.message });
    }
    res.status(200).json({ message: "Lesson updated successfully." });
  } catch (error) {
    console.error('Error updating lesson:', error);
    res.status(500).json({ message: "Error updating lesson.", error: error.message });
  }
};

exports.deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;
    // Delete lesson
    const result = await deleteLesson(id);
    if (!result.success) {
      return res.status(404).json({ message: result.message });
    }
    res.status(200).json({ message: "Lesson deleted successfully." });
  } catch (error) {
    console.error('Error deleting lesson:', error);
    res.status(500).json({ message: "Error deleting lesson.", error: error.message });
  }
};

exports.assignLesson = async (req, res) => {
  try {
    const { phoneNumber, lessonId } = req.body;

    // Check if the student exists and is a student account
    const student = await getUserByPhoneNumber(phoneNumber);
    if (!student || student.data.role !== 'student') {
        return res.status(404).json({ message: "Student not found or not a student account." });
    }

    // Validate input
    if (!phoneNumber || !lessonId) {
        return res.status(400).json({ message: "Missing required fields." });
    }

    // Validate phone number format
    if (!isValidPhoneNumber(phoneNumber)) {
        return res.status(400).json({ message: 'Invalid phone number format.' });
    }
    
    // Assign lesson to student
    const result = await assignLesson(phoneNumber, lessonId);

    if (!result.success) {
      return res.status(404).json({ message: result.message });
    }

    res.status(200).json({ message: result.message });
  } catch (error) {
    console.error('Error assigning lesson:', error);
    res.status(500).json({ message: "Error assigning lesson.", error: error.message });
  }
};

exports.getStudentsByLessonId = async (req, res) => {
    try {
        const { id } = req.params;

        const { assignedStudents, unassignedStudents } = await getStudentsByLessonId(id);

        return res.status(200).json({ assignedStudents, unassignedStudents });

    } catch (error) {
        console.error('Error in getStudentsByLessonId:', error);
        return res.status(500).json({ message: error.message || "An error occurred." });
    }
};

exports.getUserByPhoneNumber = async (req, res) => {
    try {
        const { phone } = req.params;

        const plusPhoneNumber = `+${phone}`;
        const user = await getUserByPhoneNumber(plusPhoneNumber);

        return res.status(200).json({ name: user.data.name, phone: user.data.phone, email: user.data.email, role: user.data.role });

    } catch (error) {
        console.error('Error in getUserByPhoneNumber:', error);
        return res.status(500).json({ message: error.message || "An error occurred." });
    }
};