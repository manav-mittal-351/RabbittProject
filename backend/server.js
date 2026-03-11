const express = require('express');
const cors = require('cors');
const multer = require('multer');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const { parse } = require('csv-parse/sync');
const xlsx = require('xlsx');
const fs = require('fs');
require('dotenv').config();

const { generateSummary } = require('./services/aiService');
const { sendEmail } = require('./services/emailService');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' })); // Allow specified origin
app.use(express.json());

// Rate Limiting: Max 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Multer Setup
const upload = multer({ dest: 'uploads/' });

// Swagger Configuration
const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'Sales Insight Automator API',
      version: '1.0.0',
      description: 'API to upload sales data, generate AI summaries, and email them.',
    },
    servers: [
      { url: `http://localhost:${PORT}` } // Used for local testing
    ],
  },
  apis: ['./server.js'],
};
const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Checks API health
 *     responses:
 *       200:
 *         description: API is running smoothly
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API is healthy' });
});

/**
 * @swagger
 * /api/process-sales:
 *   post:
 *     summary: Upload sales data file and email AI summary
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully processed and emailed summary
 *       400:
 *         description: Missing fields or invalid file format
 *       500:
 *         description: Internal server error
 */
app.post('/api/process-sales', upload.single('file'), async (req, res) => {
  try {
    const { email } = req.body;
    const file = req.file;

    if (!email || !file) {
      if (file) fs.unlinkSync(file.path);
      return res.status(400).json({ error: 'Email and file are required.' });
    }

    let parsedData = [];

    // Parse CSV or Excel
    if (file.originalname.endsWith('.csv')) {
      const csvData = fs.readFileSync(file.path, 'utf8');
      parsedData = parse(csvData, { columns: true, skip_empty_lines: true });
    } else if (file.originalname.endsWith('.xlsx')) {
      const workbook = xlsx.readFile(file.path);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      parsedData = xlsx.utils.sheet_to_json(sheet);
    } else {
      fs.unlinkSync(file.path);
      return res.status(400).json({ error: 'Invalid file format. Only .csv and .xlsx are supported.' });
    }

    // Clean up file
    fs.unlinkSync(file.path);

    // AI Summary Generation
    const summary = await generateSummary(parsedData);

    // Email Sending
    await sendEmail(email, summary);

    res.json({ success: true, message: 'Summary generated and emailed successfully!', summary });

  } catch (error) {
    console.error('Error processing sales data:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'An error occurred during processing.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});
