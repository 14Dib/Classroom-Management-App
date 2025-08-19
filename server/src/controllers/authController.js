const jwt = require('jsonwebtoken');
const generateCode = require("../utils/generateCode");
const { sendSMS } = require("../services/smsService");
const {
  saveAccessCode,
  getAccessCode,
  deleteAccessCode,
  getUserByPhoneNumber,
  phoneNumberExists,
  deleteEmailAccessCode
} = require("../services/firebaseService");

const isValidPhoneNumber = (phoneNumber) => {
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    return phoneRegex.test(phoneNumber);
};

exports.createAccessCode = async (req, res) => {
  try {
    // Validate phone number
    const { phoneNumber } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ message: "phoneNumber is required" });
    }

    // Validate phone number format
    if (!isValidPhoneNumber(phoneNumber)) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }
    
    // Check if phone number exists
    const exists = await phoneNumberExists(phoneNumber);
    if (!exists) {
      return res.status(409).json({ error: 'Phone number not exists.' });
    }

    // Generate a new access code
    const code = generateCode();
    await saveAccessCode(phoneNumber, code);

    // Send the access code via SMS and save it in the database
    // await sendSMS(phoneNumber, `Your access code is: ${code}`);

    res.json({ message: "Access code sent via SMS" });
  } catch (error) {
    res.status(500).json({ message: "Error creating access code", error });
  }
};

exports.validateAccessCode = async (req, res) => {
  try {
    // Validate phone number and access code
    const { phoneNumber, accessCode } = req.body;
    if (!phoneNumber || !accessCode) {
      return res.status(400).json({ message: "phoneNumber and accessCode are required" });
    }

    // Validate phone number format
    if (!isValidPhoneNumber(phoneNumber)) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }

    // Check if the access code matches the stored code in firebase
    const storedCode = await getAccessCode(phoneNumber);
    if (storedCode && storedCode === accessCode) {

      // Get user by phone number
      const user = await getUserByPhoneNumber(phoneNumber); 
      const userData = user.data;

      // Check if student account is set up
      if (userData.setupToken) {
          return res.status(403).json({ message: "Account not set up. Please check your email for the setup link." });
      }
      // Delete the access code after successful validation
      await deleteAccessCode(phoneNumber);
      // If student sign in with email otp and not enter otp, and change login method  
      // The email otp still exists in firebase and must be deleted 
      await deleteEmailAccessCode(userData.email);

      //JWT generation
      const userPayload = { id: user.id, role: userData.role };   
      const accessToken = jwt.sign(userPayload, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '6d' });

      return res.json({ success: true, userType: userData.role, user: userData, accessToken, phoneNumber: userData.phoneNumber });
    } else {
      return res.status(400).json({ success: false, message: "Invalid code" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error validating access code", error });
  }
};