const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { spawn } = require('child_process');
const path = require('path');
const dotenv = require('dotenv');
const uploadRoutes = require('./routes/upload.routes.js');
const projectRoutes = require('./routes/project.routes.js');
const uploadProjectRoutes = require('./routes/uploadProject.routes.js');
const documentRoutes = require('./routes/document.routes.js'); // ADD THIS
const connectDB = require('./config/db.js');

dotenv.config();
connectDB(); 

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const upload = multer({ dest: 'uploads/' });
app.use('/uploads', express.static('uploads'));
// Routes
app.use("/api/upload", uploadRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/upload-project", uploadProjectRoutes);
app.use("/api/documents", documentRoutes); // ADD THIS

app.post('/verify-gst', upload.single('gst_file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const uploadedPath = req.file.path;
  const samplePath = path.join(__dirname, 'a1.pdf');

  console.log('Uploaded file path:', uploadedPath);
  console.log('Sample file path:', samplePath);

  const pythonProcess = spawn('python', ['worker.py', samplePath, uploadedPath]);

  let outputData = '';
  let errorData = '';

  pythonProcess.stdout.on('data', (data) => {
    outputData += data.toString();
  });

  pythonProcess.stderr.on('data', (data) => {
    errorData += data.toString();
    console.error('Python Error:', data.toString());
  });

  pythonProcess.on('close', (code) => {
    if (code !== 0) {
      console.error('Python process exited with code:', code);
      console.error('Error output:', errorData);
      return res.status(500).json({ 
        error: 'Python script failed', 
        details: errorData 
      });
    }

    try {
      const result = JSON.parse(outputData);
      res.json(result);
    } catch (err) {
      console.error('Failed to parse Python output:', outputData);
      res.status(500).json({ 
        error: 'Invalid response from Python script',
        output: outputData 
      });
    }
  });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    success: false, 
    message: err.message || 'Internal server error' 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  console.log(`CORS enabled for all origins`);
});