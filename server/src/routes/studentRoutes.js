const express = require("express");
const router = express.Router();
const { setupPassword, 
        loginWithEmailAndPassword, 
        loginEmail, 
        validateAccessCode,
        getLessons,
        markLessonDone,
        editProfile,
        getUserByPhoneNumber,
        getStructors
    } = require("../controllers/studentController");

const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

router.post("/setupPassword", setupPassword);
router.post("/loginEmail", loginEmail);
router.post("/loginWithEmailAndPassword", loginWithEmailAndPassword);
router.post("/validateAccessCode", validateAccessCode);

const studentAuthRouter = express.Router();
studentAuthRouter.use(authenticateToken, authorizeRole('student'));

studentAuthRouter.get('/myLessons/:phone', getLessons);
studentAuthRouter.post('/markLessonDone', markLessonDone);
studentAuthRouter.put('/editProfile', editProfile);
studentAuthRouter.get('/getUserByPhoneNumber/:phone', getUserByPhoneNumber);
studentAuthRouter.get('/instructors', getStructors);
router.use('/', studentAuthRouter);

module.exports = router;