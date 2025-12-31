const express = require('express');
const cors = require('cors'); // 1. Import CORS
const multer = require('multer');
const { spawn } = require('child_process');
const path = require('path');

const app = express();

// 2. Enable CORS for your React app's origin
const allowedOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  }
}));

const upload = multer({ dest: 'uploads/' });

app.post('/verify-gst', upload.single('gst_file'), (req, res) => {
    const uploadedPath = req.file.path;
    const samplePath = path.join(__dirname, 'a1.pdf');

    // Call Python Script
    const pythonProcess = spawn('python', ['worker.py', samplePath, uploadedPath]);

    pythonProcess.stdout.on('data', (data) => {
        res.json(JSON.parse(data.toString()));
    });
});

app.listen(5000, () => console.log('Backend running on port 5000'));