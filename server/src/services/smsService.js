const axios = require("axios");
const SMSTO_API_KEY = process.env.SMSTO_API_KEY;
const SMSTO_SENDER_ID = process.env.SMSTO_SENDER_ID

async function sendSMS(phoneNumber, message) {
  try {
    const res = await axios.post(
      "https://api.sms.to/sms/send",
      {
        to: phoneNumber,
        message,
        sender_id: SMSTO_SENDER_ID,
      },
      {
        headers: {
          "Authorization": `Bearer ${SMSTO_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );
    console.log("SMS.to sent:", res.data);
    return res.data;
  } catch (err) {
    console.error("Error sending SMS.to:", err.response?.data || err.message);
    throw err;
  }
}

module.exports = { sendSMS };
