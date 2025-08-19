const express = require("express");
const router = express.Router();
const { addStudent,
        getStudents,
        editStudent,
        deleteStudent,
        createLesson,
        getLessons,
        editLesson,
        deleteLesson,
        assignLesson,
        getStudentsByLessonId,
        getUserByPhoneNumber 
    } = require("../controllers/instructorController");
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

router.use(authenticateToken, authorizeRole('instructor'));

router.post("/addStudent", addStudent);
router.get('/students', getStudents);
router.put('/editStudent/:phone', editStudent);
router.delete('/deleteStudent/:phone', deleteStudent);

router.post('/createLesson', createLesson);
router.get('/lessons', getLessons);
router.put('/editLesson/:id', editLesson);
router.delete('/deleteLesson/:id', deleteLesson);
router.post('/assignLesson', assignLesson);
router.get('/getStudentsByLessonId/:id', getStudentsByLessonId);
router.get('/getUserByPhoneNumber/:phone', getUserByPhoneNumber);

module.exports = router;