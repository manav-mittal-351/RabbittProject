const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter;
const initTransporter = async () => {
  if (transporter) return transporter;

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    // Automatically create a test account for Ethereal email
    console.log('No SMTP credentials found, creating Ethereal test account...');
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
  }
  return transporter;
};

const sendEmail = async (to, summary) => {
  try {
    const client = await initTransporter();
    const info = await client.sendMail({
      from: '"Sales Insights Automator" <sales-insights@rabbitt.ai>',
      to: to,
      subject: 'Quarterly Sales Narrative Summary',
      text: summary,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #333;">Sales Insights Executive Summary</h2>
          <p style="white-space: pre-wrap;">${summary}</p>
          <hr>
          <small style="color: #999;">Automated via AI Sales Insights Engine</small>
        </div>
      `,
    });
    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email summary');
  }
};

module.exports = { sendEmail };
