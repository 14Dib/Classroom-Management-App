const { get } = require("../app");
const { admin,db } = require("../config/firebaseConfig");

// Seed instructor accounts
async function seedInstructorAccounts() {
    const instructors = [
      {
        name: 'Nguyễn Văn A',
        email: 'nguyenvana@gmail.com',
        phoneNumber: '+84706223455',
        role: 'instructor',
        createdAt: new Date()
      },
      {
        name: 'Trần Thị B',
        email: 'tranthib@gmail.com',
        phoneNumber: '+84706223456',
        role: 'instructor',
        createdAt: new Date()
      },
      {
        name: 'Lê Văn C',
        email: 'levanc@gmail.com',
        phoneNumber: '+84706223457',
        role: 'instructor',
        createdAt: new Date()
      },
      {
        name: 'Phạm Thị D',
        email: 'phamthid@gmail.com',
        phoneNumber: '+84706223458',
        role: 'instructor',
        createdAt: new Date()
      },
      {
        name: 'Hoàng Văn E',
        email: 'hoangvane@gmail.com',
        phoneNumber: '+84706223459',
        role: 'instructor',
        createdAt: new Date()
      }
    ];

    const batch = db.batch();
    const usersCollection = db.collection('users');

    console.log('Starting to seed instructor accounts...');

    for (const instructor of instructors) {
        const userRef = usersCollection.doc(instructor.phoneNumber);
        batch.set(userRef, instructor);
    }

    try {
        await batch.commit();
        console.log('Created instructor accounts successfully.');
    } catch (error) {
        console.error('Created instructor accounts failed ', error);
    }
}

// Check phone number existence
async function phoneNumberExists(phoneNumber) {
    const userDoc = await db.collection("users").doc(phoneNumber).get();
    return userDoc.exists;
}

// Check email existence
async function emailExists(email) {
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).limit(1).get();
    return !snapshot.empty;
}

// Create and save access code
async function saveAccessCode(phoneNumber, code) {
  await db.collection("accessCodes").doc(phoneNumber).set({
    code,
    createdAt: new Date(),
  });
}

// Get access code with phone number
async function getAccessCode(phoneNumber) {
  const doc = await db.collection("accessCodes").doc(phoneNumber).get();
  return doc.exists ? doc.data().code : null;
}

// Delete access code with phone number
async function deleteAccessCode(phoneNumber) {
  try {
    await db.collection("accessCodes").doc(phoneNumber).delete();
  } catch (error) {
    console.warn(`Could not delete access code for ${phoneNumber}. It may not exist.`);
  }
}

// Get user by phone number
async function getUserByPhoneNumber(phoneNumber) {
    const userSnapshot = await db.collection('users').doc(phoneNumber).get();

    if (!userSnapshot.exists) {
        return null;
    }

    const doc = userSnapshot;
    return { id: doc.id, data: doc.data() };
}

// Add student account
async function createStudentAccount(phoneNumber, name, email, setupToken) {
    const userData = {
        name,
        email,
        phoneNumber,
        role: "student",
        status: "pending",
        setupToken,
        createdAt: new Date()
    };
    await db.collection("users").doc(phoneNumber).set(userData);
}

// Update student status
async function updateStudentStatus(phoneNumber, passwordHash) {
    await db.collection("users").doc(phoneNumber).update({
        status: "active",
        passwordHash,
        setupToken: admin.firestore.FieldValue.delete() 
    });
}

// Get student by token
async function getStudentByToken(token) {
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('setupToken', '==', token).limit(1).get();

    if (snapshot.empty) {
        return null;
    }

    const doc = snapshot.docs[0];
    return { id: doc.id, data: doc.data() };
}

// Get student by email
async function getStudentByEmail(email) {
    const studentSnapshot = await db.collection('users').where('email', '==', email).limit(1).get();
    if (studentSnapshot.empty) {
        return null;
    }
    const doc = studentSnapshot.docs[0];
    return { id: doc.id, data: doc.data() };
}

// Save access code by email
async function saveAccessCodeEmail(email, code) {
    const accessCodeData = {
        code: code,
        createdAt: new Date()
    };
    await db.collection("accessCodes").doc(email).set(accessCodeData);
}

// Get access code by email
async function getAccessCodeByEmail(email) {
    const accessCodeDoc = await db.collection('accessCodes').doc(email).get();
    if (!accessCodeDoc.exists) {
        return null;
    }
    return accessCodeDoc.data();
}

// Delete access code by email
async function deleteEmailAccessCode(email) {
  try {
    await db.collection('accessCodes').doc(email).delete();
  } catch (error) {
    console.warn(`Could not delete access code for ${email}. It may not exist.`);
  }
}

// Get list students
async function getListStudents() {
  const studentsRef = db.collection('users').where('role', '==', 'student');
  const snapshot = await studentsRef.get();
  
  if (snapshot.empty) {
    return [];
  }
  
  const students = [];
  snapshot.forEach(doc => {
    const studentData = doc.data();
    students.push({
      id: doc.id,
      ...studentData
    });
  });
  
  return students;
}

// Get list instructors
async function getListStructors() {
  const instructorsRef = db.collection('users').where('role', '==', 'instructor');
  const snapshot = await instructorsRef.get();
  
  if (snapshot.empty) {
    return [];
  }
  
  const instructors = [];
  snapshot.forEach(doc => {
    const instructorData = doc.data();
    instructors.push({
      id: doc.id,
      ...instructorData
    });
  });
  
  return instructors;
}

// Update student information by instructor
async function updateStudentByInStructor(phoneNumber, dataToUpdate) {
    const plusPhoneNumber = `+${phoneNumber}`;
    const studentRef = db.collection('users').doc(plusPhoneNumber);
    const doc = await studentRef.get();

    // Check if the student exists and is a student account
    if (!doc.exists || doc.data().role !== 'student') {
        return { success: false, message: "Student not found or not a student account." };
    }

    // Check email duplication
    if (dataToUpdate.email && dataToUpdate.email !== doc.data().email) {
        const isEmailTaken = await emailExists(dataToUpdate.email);
        if (isEmailTaken) {
            return { success: false, message: "Email already exists." };
        }
    }

    await studentRef.update(dataToUpdate);
    return { success: true, message: "Student profile updated successfully." };
}

// Delete student
async function deleteStudent(phoneNumber) {
    const plusPhoneNumber = `+${phoneNumber}`;
    const studentRef = db.collection('users').doc(plusPhoneNumber);
    const doc = await studentRef.get();

    // Check if the student exists and is a student account
    if (!doc.exists || doc.data().role !== 'student') {
        return false;
    }

    await studentRef.delete();
    return true;
}

// Check lesson exists
async function lessonExists(lessonId) {
    const docRef = db.collection('lessons').doc(lessonId);
    const doc = await docRef.get();
    return doc.exists;
}

// Create lesson
async function createLesson(lessonData) {
    const docRef = await db.collection('lessons').add(lessonData);
    return docRef.id;
}

// Get list lessons
async function getLessons() {
    const lessonsSnapshot = await db.collection('lessons').get();
    const lessons = [];
    lessonsSnapshot.forEach(doc => {
        lessons.push({ id: doc.id, data: doc.data() });
    });
    return lessons;
}

// Update lesson
async function updateLesson(lessonId, dataToUpdate) {
    if (!(await lessonExists(lessonId))) {
          return { success: false, message: "Lesson not found." };
      }
    const lessonRef = db.collection('lessons').doc(lessonId);
    await lessonRef.update(dataToUpdate);

    // Find all students who have this lesson assigned and update their lessons
    const usersSnapshot = await db.collection('users').get();
    
    const updatePromises = [];

    for (const userDoc of usersSnapshot.docs) {
        const userId = userDoc.id;
        const studentLessonRef = userDoc.ref.collection('lessons').where('lessonId', '==', lessonId);
        const studentLessonSnapshot = await studentLessonRef.get();

        if (!studentLessonSnapshot.empty) {
            studentLessonSnapshot.forEach(doc => {
                const updatedFields = {};
                if (dataToUpdate.title) updatedFields.title = dataToUpdate.title;
                if (dataToUpdate.description) updatedFields.description = dataToUpdate.description;

                updatePromises.push(doc.ref.update(updatedFields));
            });
        }
    }

    await Promise.all(updatePromises);

    return { success: true, message: "Lesson updated successfully." };
}

// Delete lesson
async function deleteLesson(lessonId) {
    // Check lesson 
    if (!(await lessonExists(lessonId))) {
        return { success: false, message: "Lesson not found." };
    }

    // Find all students who have this lesson assigned
        const usersSnapshot = await db.collection('users').get();
        const deletePromises = [];

        // For each user, check their lessons sub-collection
        for (const userDoc of usersSnapshot.docs) {
            // Get the lessons sub-collection of the user
            const studentLessonRef = userDoc.ref.collection('lessons').where('lessonId', '==', lessonId);
            const studentLessonSnapshot = await studentLessonRef.get();

            // If student has this lesson assigned, delete 
            if (!studentLessonSnapshot.empty) {
                studentLessonSnapshot.forEach(doc => {
                    // Add delete promise for each lesson
                    deletePromises.push(doc.ref.delete());
                });
            }
        }

    await Promise.all(deletePromises);

    await db.collection('lessons').doc(lessonId).delete();
    return { success: true, message: "Lesson deleted successfully." };
}

// Get lesson by ID
async function getLessonById(lessonId) {
  const docRef = db.collection('lessons').doc(lessonId);
  const doc = await docRef.get();
  if (!doc.exists) {
    return null;
  }
  return { id: doc.id, data: doc.data() };
}

// Assign lesson to student
async function assignLesson(PhoneNumber, lessonId) {
    const studentRef = db.collection('users').doc(PhoneNumber);
    const lesson = await getLessonById(lessonId);

    // Check lesson exists
    if (!lesson) {
        return { success: false, message: "Lesson not found." };
    }
    
    // Create a lesson assignment for the student
    await studentRef.collection('lessons').add({
      lessonId: lesson.id,
      title: lesson.data.title,
      description: lesson.data.description,
      isCompleted: false,
      assignedAt: new Date().toISOString()
    });

    return { success: true, message: "Lesson assigned successfully." };
}

// Get student by lesson ID
async function getStudentsByLessonId (lessonId) {
    try {
    const usersRef = db.collection('users').where('role', '==', 'student');
    const usersSnapshot = await usersRef.get();

    if (usersSnapshot.empty) {
        return {
            assignedStudents: [],
            unassignedStudents: []
        };
    }

    const assignedStudents = [];
    const unassignedStudents = [];

    for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        const userId = userDoc.id;

        const studentLessonsRef = userDoc.ref.collection('lessons').where('lessonId', '==', lessonId);
        const studentLessonsSnapshot = await studentLessonsRef.get();

        const student = { id: userId, ...userData };

        if (!studentLessonsSnapshot.empty) {
            assignedStudents.push(student);
        } else {
            unassignedStudents.push(student);
        }
    }

    return {
        assignedStudents: assignedStudents,
        unassignedStudents: unassignedStudents
    };

    } catch (error) {
        console.error('Error in firebaseService.getStudentsByLessonId:', error);
        throw new Error("Failed to fetch students by lesson ID.");
    }
}

// Get assigned lessons of student
async function getStudentAssignLessons(phoneNumber) {
    const plusPhoneNumber = `+${phoneNumber}`;
    const userRef = db.collection('users').doc(plusPhoneNumber);
    const userDoc = await userRef.get();

    // Check if the student exists
    if (!userDoc.exists) {
        return { success: false, message: "Student not found." };
    }

    // Get all lessons assigned of student
    const lessonsSnapshot = await userRef.collection('lessons').get();
    const lessons = [];
    lessonsSnapshot.forEach(doc => {
        lessons.push({ id: doc.id, data: doc.data() });
    });
    return { success: true, lessons };
}

// Mảrk lesson as done
async function markLessonAsDone(phoneNumber, lessonId) {
    const userRef = db.collection('users').doc(phoneNumber);
    const userDoc = await userRef.get();

    // Check student exists
    if (!userDoc.exists) {
        return { success: false, message: "Student not found." };
    }
    
    const lessonRef = userRef.collection('lessons').doc(lessonId);
    const lessonDoc = await lessonRef.get();

    // Check lesson exists
    if (!lessonDoc.exists) {
        return { success: false, message: "Lesson not found." };
    }
    
    await lessonRef.update({
        isCompleted: true,
        completedAt: new Date().toISOString()
    });
    return { success: true, message: "Lesson marked as completed." };
}

// Edit student profile
async function updateStudentProfile(phoneNumber, dataToUpdate) {
    const studentRef = db.collection('users').doc(phoneNumber);
    const doc = await studentRef.get();

    // Check if the student exists and is a student account
    if (!doc.exists || doc.data().role !== 'student') {
        return { success: false, message: "Student not found or not a student account." };
    }
    
    // Check email duplication
    if (dataToUpdate.email && dataToUpdate.email !== doc.data().email) {
        const isEmailTaken = await emailExists(dataToUpdate.email);
        if (isEmailTaken) {
            return { success: false, message: "Email already exists." };
        }
    }

    await studentRef.update(dataToUpdate);
    return { success: true, message: "Profile updated successfully." };
}

module.exports = {
  seedInstructorAccounts,
  phoneNumberExists,
  emailExists,
  saveAccessCode,
  getAccessCode,
  deleteAccessCode,
  getUserByPhoneNumber,
  createStudentAccount,
  updateStudentStatus,
  getStudentByToken,
  getStudentByEmail,
  getAccessCodeByEmail,
  deleteEmailAccessCode,
  saveAccessCodeEmail,
  getListStudents,
  updateStudentByInStructor,
  deleteStudent,
  createLesson,
  getLessons,
  updateLesson,
  deleteLesson,
  assignLesson,
  getStudentAssignLessons,
  markLessonAsDone,
  updateStudentProfile,
  getStudentsByLessonId,
  getListStructors
};
