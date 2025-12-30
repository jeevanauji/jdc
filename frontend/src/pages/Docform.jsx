import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle, XCircle, AlertCircle, FileText, User, Building2, Loader } from 'lucide-react';

const PDFDocumentVerification = () => {
  const [verifications, setVerifications] = useState([]);
  const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchVerifications();
    fetchStats();
  }, []);

  const fetchVerifications = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/verifications`);
      const data = await response.json();
      setVerifications(data);
    } catch (error) {
      console.error('Error fetching verifications:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const UploadForm = () => {
    const [file, setFile] = useState(null);
    const [serialNumber, setSerialNumber] = useState('');
    const [userType, setUserType] = useState('investor');
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true);
      } else if (e.type === "dragleave") {
        setDragActive(false);
      }
    };

    const handleDrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile.type === 'application/pdf') {
          setFile(droppedFile);
        } else {
          setUploadStatus({ type: 'error', message: 'Please upload a PDF file' });
        }
      }
    };

    const handleFileChange = (e) => {
      if (e.target.files && e.target.files[0]) {
        const selectedFile = e.target.files[0];
        if (selectedFile.type === 'application/pdf') {
          setFile(selectedFile);
          setUploadStatus(null);
        } else {
          setUploadStatus({ type: 'error', message: 'Please upload a PDF file' });
        }
      }
    };

    const handleSubmit = async () => {
      if (!file || !serialNumber) {
        setUploadStatus({ type: 'error', message: 'Please provide both file and serial number' });
        return;
      }

      setLoading(true);
      setUploadStatus({ type: 'loading', message: 'Verifying document with AI...' });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('serialNumber', serialNumber);
      formData.append('userType', userType);

      try {
        const response = await fetch(`${API_BASE_URL}/verify-document`, {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();

        if (response.ok) {
          setUploadStatus({ 
            type: 'success', 
            message: `Document ${result.status === 'approved' ? 'approved' : 'rejected'}!` 
          });
          
          // Refresh data
          await fetchVerifications();
          await fetchStats();
          
          // Reset form
          setFile(null);
          setSerialNumber('');
        } else {
          setUploadStatus({ 
            type: 'error', 
            message: result.error || 'Verification failed' 
          });
        }
      } catch (error) {
        setUploadStatus({ 
          type: 'error', 
          message: 'Network error. Please ensure backend is running.' 
        });
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload PDF Document for AI Verification
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">User Type</label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            >
              <option value="investor">Investor</option>
              <option value="startup">Startup</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Serial Number</label>
            <input
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              placeholder="e.g., DOC-2024-001"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Upload PDF Document</label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
              } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-blue-400'}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => !loading && document.getElementById('fileInput').click()}
            >
              <input
                id="fileInput"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
                disabled={loading}
              />
              {file ? (
                <div className="flex items-center justify-center gap-2">
                  <FileText className="w-6 h-6 text-blue-600" />
                  <span className="text-sm font-medium">{file.name}</span>
                </div>
              ) : (
                <div>
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-600">Drag & drop PDF file here or click to browse</p>
                  <p className="text-xs text-gray-500 mt-1">Supports: PAN, Aadhar, GST, CIN</p>
                </div>
              )}
            </div>
          </div>

          {uploadStatus && (
            <div className={`p-3 rounded-lg flex items-center gap-2 ${
              uploadStatus.type === 'error' ? 'bg-red-50 text-red-700' :
              uploadStatus.type === 'success' ? 'bg-green-50 text-green-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              {uploadStatus.type === 'loading' && <Loader className="w-4 h-4 animate-spin" />}
              {uploadStatus.type === 'error' && <XCircle className="w-4 h-4" />}
              {uploadStatus.type === 'success' && <CheckCircle className="w-4 h-4" />}
              <span className="text-sm">{uploadStatus.message}</span>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || !file || !serialNumber}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Verifying with AI...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Verify Document
              </>
            )}
          </button>
        </div>

        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">AI Verification Process:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Extracts text from PDF using OCR</li>
                <li>Auto-detects document type (PAN/Aadhar/GST/CIN)</li>
                <li>Validates format against official patterns</li>
                <li>Checks for required fields and data integrity</li>
                <li>Verifies checksums and embedded information</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const VerificationResult = ({ verification }) => {
    const statusColor = verification.status === 'approved' 
      ? 'bg-green-50 border-green-200' 
      : 'bg-red-50 border-red-200';
    
    const StatusIcon = verification.status === 'approved' ? CheckCircle : XCircle;
    const statusIconColor = verification.status === 'approved' ? 'text-green-600' : 'text-red-600';

    return (
      <div className={`border rounded-lg p-4 ${statusColor} mb-4`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-6 h-6 ${statusIconColor}`} />
            <div>
              <h3 className="font-semibold">{verification.documentType}</h3>
              <p className="text-sm text-gray-600 flex items-center gap-1">
                {verification.userType === 'investor' ? (
                  <><User className="w-3 h-3" /> Investor</>
                ) : (
                  <><Building2 className="w-3 h-3" /> Startup</>
                )}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            verification.status === 'approved' 
              ? 'bg-green-200 text-green-800' 
              : 'bg-red-200 text-red-800'
          }`}>
            {verification.status.toUpperCase()}
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">File Name:</span>
            <span className="font-mono text-xs">{verification.fileName}</span>
          </div>
          {verification.documentNumber && (
            <div className="flex justify-between">
              <span className="text-gray-600">Document Number:</span>
              <span className="font-mono font-semibold">{verification.documentNumber}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">Serial Number:</span>
            <span className="font-mono">{verification.serialNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Verified At:</span>
            <span>{new Date(verification.timestamp).toLocaleString()}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-300">
          <h4 className="font-semibold mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            AI Validation Checks:
          </h4>
          <div className="space-y-1">
            {Object.entries(verification.checks).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2 text-sm">
                {value ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600" />
                )}
                <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
              </div>
            ))}
          </div>

          {verification.validationMessage && (
            <p className="mt-2 text-sm text-gray-600">
              <strong>Message:</strong> {verification.validationMessage}
            </p>
          )}

          {verification.missingFields && verification.missingFields.length > 0 && (
            <div className="mt-2 text-sm text-red-600">
              <strong>Missing Fields:</strong> {verification.missingFields.join(', ')}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            AI-Powered PDF Document Verification
          </h1>
          <p className="text-gray-600">
            Upload PDF documents for automatic verification using Python AI
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <UploadForm />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Verification History</h2>
            {verifications.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
                <FileText className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                <p>No documents verified yet</p>
                <p className="text-sm mt-1">Upload a PDF to begin verification</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {verifications.slice().reverse().map(verification => (
                  <VerificationResult key={verification.id} verification={verification} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Verification Statistics
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
              <p className="text-sm text-gray-600 mt-1">Total Documents</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
              <p className="text-sm text-gray-600 mt-1">Approved</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
              <p className="text-sm text-gray-600 mt-1">Rejected</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFDocumentVerification;