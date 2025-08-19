const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail', 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send setup email to student
exports.sendSetupEmail = async (toEmail, setupLink) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: toEmail,
            subject: 'Complete Your Account Registration',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <p>Hello,</p>
                    <p>Your instructor has added you to our system.</p>
                    <p>Please click the link below to complete your account setup and create your own password:</p>
                    <a href="${setupLink}" style="display: inline-block; padding: 10px 20px; background-color: #007BFF; color: white; text-decoration: none; border-radius: 5px;">
                        Set Up Account
                    </a>
                    <p style="margin-top: 20px;">If you're unable to click the link, please copy and paste this URL into your browser:</p>
                    <p><code>${setupLink}</code></p>
                    <p>Sincerely,</p>
                    <p>Ngo Nguyen Truong Duy</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${toEmail}`);
    } catch (error) {
        console.error('Error sending email:', error);
        throw new Error('Could not send account setup email.');
    }
};

// Send access code via email
exports.sendEmailAccessCode = async (toEmail, message) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: toEmail,
            subject: 'Your Access Code for Classroom App',
            text: message
        };

        await transporter.sendMail(mailOptions);
        console.log('Access code email sent successfully.');
        return true; 
    } catch (error) {
        console.error('Error sending access code email:', error);
        throw error; 
    }
}
