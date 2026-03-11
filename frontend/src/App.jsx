import { useState, useRef } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle2, AlertCircle, FileText, Loader2, Send } from 'lucide-react';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsHovering(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsHovering(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsHovering(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) return;
    const validTypes = ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv') || selectedFile.name.endsWith('.xlsx')) {
      setFile(selectedFile);
      setStatus({ type: '', message: '' });
    } else {
      setFile(null);
      setStatus({ type: 'error', message: 'Please upload only .csv or .xlsx files.' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setStatus({ type: 'error', message: 'Please select a file to upload.' });
      return;
    }
    if (!email) {
      setStatus({ type: 'error', message: 'Please enter a recipient email.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('email', email);

    setStatus({ type: 'loading', message: 'Analyzing data and generating executive summary...' });

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${apiUrl}/api/process-sales`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setStatus({ type: 'success', message: 'Narrative summary generated and delivered successfully!' });
        setFile(null);
        setEmail('');
        if(fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.error || 'Failed to process request. Please try again later.';
      setStatus({ type: 'error', message: errorMsg });
    }
  };

  return (
    <div className="app-container">
      <div className="glass-panel main-card animate-fade-in">
        
        <div className="header">
          <h1 className="title-gradient">Sales Insight Automator</h1>
          <p>Transform raw sales data into actionable executive insights</p>
        </div>

        <form onSubmit={handleSubmit} className="form-group">
          
          <div className="form-group">
            <label htmlFor="email">Delivery Email Address</label>
            <input 
              type="email" 
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="executive@rabbitt.ai"
              required
            />
          </div>

          <div className="form-group">
            <label>Sales Data File (.csv, .xlsx)</label>
            <div 
              className={`file-drop ${isHovering ? 'active' : ''} ${file ? 'has-file' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".csv, .xlsx"
                style={{ display: 'none' }}
              />
              
              {!file ? (
                <>
                  <UploadCloud size={48} className="file-drop-icon" />
                  <p>Drag and drop your file here, or click to browse</p>
                </>
              ) : (
                <div className="file-info animate-fade-in">
                  <FileText size={24} className="text-success-color" />
                  <span style={{ fontWeight: 500 }}>{file.name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
              )}
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={status.type === 'loading' || !file || !email}
          >
            {status.type === 'loading' ? (
              <><Loader2 size={20} className="spinner" /> Processing Data...</>
            ) : (
              <><Send size={20} /> Generate & Send Insight</>
            )}
          </button>

        </form>

        {status.message && (
          <div className={`status-panel ${status.type}`}>
            {status.type === 'success' && <CheckCircle2 size={20} />}
            {status.type === 'error' && <AlertCircle size={20} />}
            {status.type === 'loading' && <Loader2 size={20} className="spinner" />}
            <span>{status.message}</span>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
