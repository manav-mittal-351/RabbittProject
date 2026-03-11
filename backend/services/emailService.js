const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const sendEmail = async (to, summary) => {
  try {
    const info = await transporter.sendMail({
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
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email summary');
  }
};

module.exports = { sendEmail };
