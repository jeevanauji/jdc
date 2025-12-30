import React, { useState, useEffect } from 'react';
import { Upload, CheckCircle, XCircle, AlertCircle, FileText, User, Building2, RefreshCw } from 'lucide-react';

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
          
          await fetchVerifications();
          await fetchStats();
          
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
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-gray-800">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Upload className="w-6 h-6 text-blue-600" />
          </div>
          Upload PDF Document for AI Verification
        </h2>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">User Type</label>
            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900"
              disabled={loading}
            >
              <option value="investor">👤 Investor</option>
              <option value="startup">🏢 Startup</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Serial Number</label>
            <input
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              placeholder="e.g., DOC-2024-001"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Upload PDF Document</label>
            <div
              className={`border-2 border-dashed rounded-xl p-10 text-center transition-all ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50 scale-105' 
                  : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
              } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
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
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{file.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="p-4 bg-gray-100 rounded-full inline-block mb-4">
                    <Upload className="w-10 h-10 text-gray-400" />
                  </div>
                  <p className="text-gray-700 font-medium mb-2">Drag & drop PDF file here or click to browse</p>
                  <p className="text-sm text-gray-500">Supports: PAN, Aadhar, GST, CIN documents</p>
                </div>
              )}
            </div>
          </div>

          {uploadStatus && (
            <div className={`p-4 rounded-lg flex items-center gap-3 ${
              uploadStatus.type === 'error' ? 'bg-red-50 border border-red-200' :
              uploadStatus.type === 'success' ? 'bg-green-50 border border-green-200' :
              'bg-blue-50 border border-blue-200'
            }`}>
              {uploadStatus.type === 'loading' && <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />}
              {uploadStatus.type === 'error' && <XCircle className="w-5 h-5 text-red-600" />}
              {uploadStatus.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
              <span className={`text-sm font-medium ${
                uploadStatus.type === 'error' ? 'text-red-700' :
                uploadStatus.type === 'success' ? 'text-green-700' :
                'text-blue-700'
              }`}>{uploadStatus.message}</span>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || !file || !serialNumber}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-semibold shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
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

        <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-900">
              <p className="font-bold mb-2">AI Verification Process:</p>
              <ul className="space-y-1.5 text-blue-800">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Extracts text from PDF using OCR technology</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Auto-detects document type (PAN/Aadhar/GST/CIN)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Validates format against official patterns</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Checks for required fields and data integrity</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Verifies checksums and embedded information</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const VerificationResult = ({ verification }) => {
    const statusColor = verification.status === 'approved' 
      ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300' 
      : 'bg-gradient-to-r from-red-50 to-pink-50 border-red-300';
    
    const StatusIcon = verification.status === 'approved' ? CheckCircle : XCircle;
    const statusIconColor = verification.status === 'approved' ? 'text-green-600' : 'text-red-600';

    return (
      <div className={`border-2 rounded-xl p-5 ${statusColor} mb-4 shadow-md hover:shadow-lg transition-all`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${verification.status === 'approved' ? 'bg-green-100' : 'bg-red-100'}`}>
              <StatusIcon className={`w-6 h-6 ${statusIconColor}`} />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">{verification.documentType}</h3>
              <p className="text-sm text-gray-600 flex items-center gap-1.5 mt-0.5">
                {verification.userType === 'investor' ? (
                  <><User className="w-3.5 h-3.5" /> Investor</>
                ) : (
                  <><Building2 className="w-3.5 h-3.5" /> Startup</>
                )}
              </p>
            </div>
          </div>
          <span className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${
            verification.status === 'approved' 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 text-white'
          }`}>
            {verification.status.toUpperCase()}
          </span>
        </div>

        <div className="space-y-2.5 text-sm bg-white bg-opacity-50 rounded-lg p-4 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">File Name:</span>
            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{verification.fileName}</span>
          </div>
          {verification.documentNumber && (
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Document Number:</span>
              <span className="font-mono font-bold text-gray-900">{verification.documentNumber}</span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Serial Number:</span>
            <span className="font-mono bg-gray-100 px-2 py-1 rounded">{verification.serialNumber}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Verified At:</span>
            <span className="text-gray-700">{new Date(verification.timestamp).toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-white bg-opacity-70 rounded-lg p-4">
          <h4 className="font-bold mb-3 flex items-center gap-2 text-gray-800">
            <FileText className="w-5 h-5 text-blue-600" />
            AI Validation Checks:
          </h4>
          <div className="space-y-2">
            {Object.entries(verification.checks).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2.5 text-sm">
                <div className={`p-1 rounded-full ${value ? 'bg-green-100' : 'bg-red-100'}`}>
                  {value ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                </div>
                <span className="text-gray-700">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
              </div>
            ))}
          </div>

          {verification.validationMessage && (
            <p className="mt-3 text-sm text-gray-700 bg-blue-50 p-2.5 rounded-lg border border-blue-200">
              <strong className="text-blue-700">Message:</strong> {verification.validationMessage}
            </p>
          )}

          {verification.missingFields && verification.missingFields.length > 0 && (
            <div className="mt-3 text-sm text-red-700 bg-red-50 p-2.5 rounded-lg border border-red-200">
              <strong>Missing Fields:</strong> {verification.missingFields.join(', ')}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-2xl p-8 mb-8 text-white">
          <h1 className="text-4xl font-bold mb-3">
            AI-Powered PDF Document Verification
          </h1>
          <p className="text-blue-100 text-lg">
            Upload PDF documents for automatic verification using Python AI
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <UploadForm />
          </div>

          <div>
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
                Verification History
              </h2>
              {verifications.length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-12 text-center">
                  <div className="p-4 bg-gray-200 rounded-full inline-block mb-4">
                    <FileText className="w-12 h-12 text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-medium mb-1">No documents verified yet</p>
                  <p className="text-sm text-gray-500">Upload a PDF to begin verification</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[650px] overflow-y-auto pr-2 custom-scrollbar">
                  {verifications.slice().reverse().map(verification => (
                    <VerificationResult key={verification.id} verification={verification} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <h3 className="font-bold text-xl mb-5 flex items-center gap-3 text-gray-800">
            <div className="p-2 bg-green-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-green-600" />
            </div>
            Verification Statistics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
              <p className="text-5xl font-bold mb-2">{stats.total}</p>
              <p className="text-blue-100 font-medium">Total Documents</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white">
              <p className="text-5xl font-bold mb-2">{stats.approved}</p>
              <p className="text-green-100 font-medium">Approved</p>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-xl shadow-lg text-white">
              <p className="text-5xl font-bold mb-2">{stats.rejected}</p>
              <p className="text-red-100 font-medium">Rejected</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  );
};

export default PDFDocumentVerification;