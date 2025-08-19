const jwt = require('jsonwebtoken');
const { emailExists, 
        updateStudentStatus, 
        getStudentByToken, 
        getStudentByEmail, 
        saveAccessCodeEmail, 
        getAccessCodeByEmail, 
        deleteEmailAccessCode,
        deleteAccessCode,
        getStudentAssignLessons,
        markLessonAsDone,
        updateStudentProfile,
        getUserByPhoneNumber,
        getListStructors 
    } = require("../services/firebaseService");
const { sendEmailAccessCode } = require("../services/emailService");
const generateCode = require("../utils/generateCode");
const bcrypt = require('bcryptjs');

const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const isValidPhoneNumber = (phoneNumber) => {
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    return phoneRegex.test(phoneNumber);
};

exports.setupPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        
        // Check token
        const student = await getStudentByToken(token);
        if (!student) {
            return res.status(404).json({ message: "Invalid or expired token." });
        }

        const studentData = student.data;
        // Check student status
        if (studentData.status !== 'pending') {
            return res.status(409).json({ message: "Account has already been set up." });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Update student status
        await updateStudentStatus(student.id, passwordHash);

        res.status(200).json({ message: "Account setup successful. You can now log in." });
    } catch (error) {
        console.error('Error setting up password:', error);
        res.status(500).json({ message: "Error setting up password.", error: error.message });
    }
};

exports.loginWithEmailAndPassword = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        // Validate email format
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Invalid email format." });
        }

        // Check email exists
        const exists = await emailExists(email);
        if (!exists) {
            return res.status(404).json({ message: "Email not registered." });
        }

        // Check email student exists
        const student = await getStudentByEmail(email);
        if (!student) {
            return res.status(404).json({ message: "Invalid email or password." });
        }

        // Check student role
        const studentData = student.data;
        if (studentData.role !== 'student') {
            return res.status(403).json({ message: "Access denied. Only students can log in with email." });
        }

        // Check if student account is set up
        if (studentData.setupToken) {
            return res.status(403).json({ message: "Account not set up. Please check your email for the setup link." });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, studentData.passwordHash);
        if (!isMatch) {
            return res.status(404).json({ message: "Invalid email or password." });
        }

        // If student sign in with OTP code method and not enter otp, and change login method  
        // The otp still exists in firebase and must be deleted 
        await deleteEmailAccessCode(email);
        await deleteAccessCode(studentData.phoneNumber);

        //JWT generation
        const studentPayload = { id: student.id, role: studentData.role };
        const accessToken = jwt.sign(studentPayload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '6h' })

        res.status(200).json({ message: "Login successful.", student: studentData, accessToken, userType: studentData.role, phoneNumber: studentData.phoneNumber });

    } catch (error) {
        console.error('Error logging in with email and password:', error);
        res.status(500).json({ message: "Error logging in.", error: error.message });
    }
};

exports.loginEmail = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required." });
        }

        // Validate email format
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format.' });
        }

        // Check email exists
        const exists = await emailExists(email);
        if (!exists) {
            return res.status(404).json({ message: "Email not registered." });
        }

        // Check student by email
        const student = await getStudentByEmail(email);
        const studentData = student.data;
        // Check student role
        if (studentData.role !== 'student') {
            return res.status(403).json({ message: "Access denied. Only students can log in with email." });
        }

        // Create and save access code
        const code = generateCode();
        await saveAccessCodeEmail(email, code);
        
        // Send access code via email
        await sendEmailAccessCode(email, `Your access code is: ${code}`);

        res.status(200).json({ message: "Access code sent to email." });

    } catch (error) {
        console.error('Error in loginWithEmail:', error);
        res.status(500).json({ message: "Error processing request.", error: error.message });
    }
};

exports.validateAccessCode = async (req, res) => {
    try {
        const { email, accessCode } = req.body;

        if (!email || !accessCode) {
            return res.status(400).json({ message: "Email and access code are required." });
        }

        // Validate email format
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Invalid email format.' });
        }

        // Check if the access code matches the stored code in firebase
        const storedCode = await getAccessCodeByEmail(email);
        if (!storedCode || storedCode.code !== accessCode) {
            return res.status(401).json({ message: "Invalid or expired access code." });
        }

        // Get student by email
        const student = await getStudentByEmail(email);
        const studentData = student.data;

        // Check if student account is set up
        if (studentData.setupToken) {
            return res.status(403).json({ message: "Account not set up. Please check your email for the setup link." });
        }

        // Delete the access code after successful validation
        await deleteEmailAccessCode(email);
        // If student sign in with phone number and not enter otp, and change login method  
        // The otp phone number still exists in firebase and must be deleted 
        await deleteAccessCode(studentData.phoneNumber);

        //JWT generation
        const studentPayload = { id: student.id, role: studentData.role };
        const accessToken = jwt.sign(studentPayload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '6h' })

        res.status(200).json({ message: "Login successful.", student: studentData, accessToken, userType: studentData.role, phoneNumber: studentData.phoneNumber });

    } catch (error) {
        console.error('Error validating access code:', error);
        res.status(500).json({ message: "Error validating access code.", error: error.message });
    }
};

exports.getLessons = async (req, res) => {
  try {
    const { phone } = req.params;

    const plusPhoneNumber = `+${phone}`;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required." });
    }

    // Check if the student is trying to access their own lessons
    if (req.user.id !== plusPhoneNumber) {
      return res.status(403).json({ message: "Access denied. You can only view your own lessons." });
    }

    // Get lessons assigned to the student
    const result = await getStudentAssignLessons(phone);
    if (!result.success) {
      return res.status(404).json({ message: result.message });
    }
    res.status(200).json({ lessons: result.lessons });
  } catch (error) {
    console.error('Error getting lessons:', error);
    res.status(500).json({ message: "Error getting student lessons.", error: error.message });
  }
};

exports.markLessonDone = async (req, res) => {
  try {
    const { phone, lessonId } = req.body;

    // Check if the student is trying to mark their own lesson as done
    if (req.user.id !== phone) {
      return res.status(403).json({ message: "Access denied. You can only mark your own lessons as done." });
    }

    // Mark lesson as done
    const result = await markLessonAsDone(phone, lessonId);
    if (!result.success) {
      return res.status(404).json({ message: result.message });
    }
    res.status(200).json({ message: result.message });
  } catch (error) {
    console.error('Error marking lesson as done:', error);
    res.status(500).json({ message: "Error marking lesson as completed.", error: error.message });
  }
};

exports.editProfile = async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    const dataToUpdate = req.body;

    // CHekc if the student is trying to edit their own profile
    if (req.user.id !== phoneNumber) {
      return res.status(403).json({ message: "Access denied. You can only edit your own profile." });
    }

    // Valiedate email format
    if (!isValidEmail(dataToUpdate.email)) {
      return res.status(400).json({ message: 'Invalid email format.' });
    }

    // Update student profile
    const result = await updateStudentProfile(phoneNumber, dataToUpdate);

    if (!result.success) {
      return res.status(400).json({ message: result.message });
    }
    
    res.status(200).json({ message: result.message });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: "Error updating student profile.", error: error.message });
  }
};

exports.getUserByPhoneNumber = async (req, res) => {
    try {
        const { phone } = req.params;

        const plusPhoneNumber = `+${phone}`;
        const user = await getUserByPhoneNumber(plusPhoneNumber);

        return res.status(200).json({ name: user.data.name, phone: user.data.phone, email: user.data.email, role: user.data.role, user: user.data });

    } catch (error) {
        console.error('Error in getUserByPhoneNumber:', error);
        return res.status(500).json({ message: error.message || "An error occurred." });
    }
};

exports.getStructors = async (req, res) => {
  try {
    // Get list of students
    const instructors = await getListStructors();
    res.status(200).json({ instructors });
  } catch (error) {
    console.error('Error getting students:', error);
    res.status(500).json({ message: "Error getting student list.", error: error.message });
  }
};

