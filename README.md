# Sales Insight Automator

## 🚀 Overview
The Sales Insight Automator is a high-performance, containerized web application designed to help the sales team distill complex `.csv` or `.xlsx` quarterly data into professional, executive-level summaries. Leveraging Large Language Models (LLMs), the application processes raw data and emails a narrative brief directly to an executive's inbox.

## 📦 Tech Stack
- **Frontend**: React (Vite), Vanilla CSS (Deep dark glassmorphic design)
- **Backend**: Node.js, Express
- **AI Engine**: Llama 3 (via Groq API)
- **Delivery**: Nodemailer (SMTP based)
- **DevOps**: Docker, Docker Compose, GitHub Actions for CI/CD

## 🛠️ Getting Started (Local Development)

### Prerequisites
- Docker and Docker Compose installed.
- API Key from [Groq Console](https://console.groq.com/).
- SMTP Credentials (you can use [Ethereal Email](https://ethereal.email/) for testing).

### Running with Docker Compose
1. Clone this repository (or copy the generated files).
2. Inside the `backend` directory, copy the `.env.example` file to create your `.env` file:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. Update `backend/.env` with your Groq API Key and SMTP credentials.
4. From the root directory (where `docker-compose.yml` resides), run:
   ```bash
   docker-compose up --build
   ```
5. The frontend will be accessible at: `http://localhost:5173`
6. The backend API is available at: `http://localhost:5000`
7. OpenAPI (Swagger) documentation is available at: `http://localhost:5000/api-docs`

## 🔒 Security Measures (Secured Endpoints)

The application enforces security at multiple layers to protect against vulnerabilities and resource abuse:

1. **Rate Limiting (`express-rate-limit`)**: Protects the API from brute-force attacks and abuse. We limit to 100 requests per 15 mins per IP.
2. **HTTP Headers (`helmet`)**: Secures express apps by setting various HTTP headers to neutralize common web vulnerabilities like XSS, Clickjacking, etc.
3. **CORS Configuration**: Restricts API access only to allowed origins (configured via `FRONTEND_URL` in environment variables), blocking external script access.
4. **File Validation & Cleanup**: 
   - Uses `multer` for secure, temporary file staging.
   - Validation occurs immediately for correct MIME types (`.csv`, `.xlsx`).
   - Files are automatically deleted from the server filesystem immediately after processing or in the event of an error, ensuring no residual sensible data remains.
5. **Payload Limitation**: Truncation of data prior to AI processing ensures we don't accidentally overload the LLM context windows or allow massive memory-consumption attacks.

## 🚢 Deployment Strategy (CI/CD)
The repository includes a GitHub Action `.github/workflows/ci.yml`. On every PR to `main`:
1. Checks out the code.
2. Caches and installs dependencies.
3. Validates the build for both Node backend and React frontend.

**Production Hosting Recommendations:**
- **Frontend**: Vercel / Netlify (Connect GitHub repo, root directory: `frontend`, build command: `npm run build`).
- **Backend**: Render / Railway (Deploy from matching Git branch, root directory: `backend`, command: `npm start`. Expose PORT and attach ENV variables).
