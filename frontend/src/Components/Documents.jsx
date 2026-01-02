import { useState, useEffect } from "react";

const DOCUMENT_CATEGORIES = [
  "Business Documents",
  "Financial Documents",
  "Legal Documents",
  "Team Documents",
  "Technical Documents",
  "Market Research",
];

const Documents = () => {
  const [documents, setDocuments] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploadingCategory, setUploadingCategory] = useState(null);
  const [viewingFile, setViewingFile] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const startupId = "startup_123"; // Replace with actual startup ID from auth

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/documents/${startupId}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch documents");
      }

      const data = await response.json();

      if (data.success) {
        // Organize documents by category
        const organized = {};
        data.documents.forEach((doc) => {
          organized[doc.category] = doc.files;
        });
        setDocuments(organized);
      }
    } catch (err) {
      console.error("Error fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (category, selectedFiles) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploadingCategory(category);

    const formData = new FormData();
    formData.append("startupId", startupId);
    formData.append("category", category);

    Array.from(selectedFiles).forEach((file) => {
      formData.append("files", file);
    });

    try {
      const response = await fetch(
        "http://localhost:5000/api/documents/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (data.success) {
        // Update local state
        setDocuments((prev) => ({
          ...prev,
          [category]: data.document.files,
        }));

        alert(`${data.uploadedCount} file(s) uploaded successfully!`);
      } else {
        alert(`Upload failed: ${data.message}`);
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed. Please try again.");
    } finally {
      setUploadingCategory(null);
    }
  };

  const removeFile = async (category, file) => {
    if (!confirm(`Are you sure you want to delete "${file.originalName}"?`)) {
      return;
    }

    try {
      // Find the document ID for this category
      const response = await fetch(
        `http://localhost:5000/api/documents/${startupId}`
      );
      const data = await response.json();

      if (!data.success) {
        throw new Error("Failed to fetch document info");
      }

      const doc = data.documents.find((d) => d.category === category);
      if (!doc) {
        throw new Error("Document not found");
      }

      const fileToDelete = doc.files.find((f) => f._id === file._id);
      if (!fileToDelete) {
        throw new Error("File not found");
      }

      // Delete the file
      const deleteResponse = await fetch(
        `http://localhost:5000/api/documents/${doc._id}/file/${file._id}`,
        {
          method: "DELETE",
        }
      );

      const deleteData = await deleteResponse.json();

      if (deleteData.success) {
        // Update local state
        setDocuments((prev) => ({
          ...prev,
          [category]: prev[category].filter((f) => f._id !== file._id),
        }));
        alert("File deleted successfully");
      } else {
        alert(`Delete failed: ${deleteData.message}`);
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete file. Please try again.");
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.includes("pdf")) return "📄";
    if (mimeType.includes("word") || mimeType.includes("document")) return "📝";
    if (mimeType.includes("sheet") || mimeType.includes("excel")) return "📊";
    if (mimeType.includes("presentation") || mimeType.includes("powerpoint"))
      return "📽️";
    if (mimeType.includes("image")) return "🖼️";
    return "📎";
  };

  const openFilePreview = (file) => {
    setViewingFile(file);
  };

  const getAllDocuments = () => {
    const allDocs = [];
    Object.entries(documents).forEach(([category, files]) => {
      files.forEach((file) => {
        allDocs.push({ ...file, category });
      });
    });
    return allDocs;
  };

  const getTotalFileCount = () => {
    return Object.values(documents).reduce(
      (total, files) => total + files.length,
      0
    );
  };

  if (loading) {
    return (
      <div className="max-w-6xl">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-6xl">
        {/* Review Section Header */}
        <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-white mb-2">
                Document Library
              </h2>
              <p className="text-slate-400 text-sm">
                {getTotalFileCount()} total documents across {DOCUMENT_CATEGORIES.length} categories
              </p>
            </div>
            <button
              onClick={() => setShowReviewModal(true)}
              className="px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold transition-colors flex items-center gap-2"
            >
              <span>📋</span>
              Review All Documents
            </button>
          </div>
        </div>

        {/* Document Categories Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {DOCUMENT_CATEGORIES.map((category) => {
            const categoryFiles = documents[category] || [];
            const isUploading = uploadingCategory === category;

            return (
              <div
                key={category}
                className="bg-white/5 border border-white/10 rounded-2xl p-6"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-white">{category}</h3>

                  <label
                    className={`cursor-pointer px-4 py-2 rounded-lg border text-sm transition-colors ${
                      isUploading
                        ? "border-gray-500/40 text-gray-400 cursor-not-allowed"
                        : "border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10"
                    }`}
                  >
                    {isUploading ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      multiple
                      disabled={isUploading}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => handleUpload(category, e.target.files)}
                    />
                  </label>
                </div>

                {categoryFiles.length > 0 ? (
                  <ul className="space-y-2">
                    {categoryFiles.map((file) => (
                      <li
                        key={file._id}
                        className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className="text-lg">
                            {getFileIcon(file.mimeType)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-300 truncate">
                              {file.originalName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openFilePreview(file)}
                            className="text-indigo-400 text-xs hover:text-indigo-300 px-2 py-1 rounded hover:bg-indigo-500/10 transition-colors"
                          >
                            View
                          </button>
                          <button
                            onClick={() => removeFile(category, file)}
                            className="text-red-400 text-xs hover:text-red-300 px-2 py-1 rounded hover:bg-red-500/10 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📁</div>
                    <p className="text-sm text-slate-500">
                      No documents uploaded yet
                    </p>
                  </div>
                )}

                {categoryFiles.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <p className="text-xs text-slate-500">
                      {categoryFiles.length} file
                      {categoryFiles.length > 1 ? "s" : ""} uploaded
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Review All Documents Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  All Documents Review
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  {getTotalFileCount()} documents across all categories
                </p>
              </div>
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {DOCUMENT_CATEGORIES.map((category) => {
                const categoryFiles = documents[category] || [];
                if (categoryFiles.length === 0) return null;

                return (
                  <div key={category} className="mb-6 last:mb-0">
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                      <span className="w-1 h-6 bg-indigo-500 rounded"></span>
                      {category}
                      <span className="text-sm text-slate-500 font-normal">
                        ({categoryFiles.length})
                      </span>
                    </h3>

                    <div className="space-y-2">
                      {categoryFiles.map((file) => (
                        <div
                          key={file._id}
                          className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <span className="text-2xl">
                                {getFileIcon(file.mimeType)}
                              </span>
                              <div className="flex-1 min-w-0">
                                <p className="text-white font-medium truncate">
                                  {file.originalName}
                                </p>
                                <div className="flex items-center gap-4 mt-1">
                                  <p className="text-xs text-slate-500">
                                    {formatFileSize(file.size)}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {new Date(
                                      file.uploadedAt
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                openFilePreview(file);
                                setShowReviewModal(false);
                              }}
                              className="px-4 py-2 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 text-sm font-medium transition-colors"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {getTotalFileCount() === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📂</div>
                  <p className="text-slate-400 text-lg">
                    No documents uploaded yet
                  </p>
                  <p className="text-slate-500 text-sm mt-2">
                    Upload documents in the categories above to see them here
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setShowReviewModal(false)}
                className="px-6 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {viewingFile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Preview Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold text-white truncate">
                  {viewingFile.originalName}
                </h3>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                  <span>{formatFileSize(viewingFile.size)}</span>
                  <span>•</span>
                  <span>
                    {new Date(viewingFile.uploadedAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setViewingFile(null)}
                className="text-slate-400 hover:text-white text-2xl ml-4"
              >
                ✕
              </button>
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-auto p-6 bg-slate-950">
              {viewingFile.mimeType.includes("image") ? (
                <img
                  src={`http://localhost:5000/${viewingFile.path}`}
                  alt={viewingFile.originalName}
                  className="max-w-full h-auto mx-auto rounded-lg"
                />
              ) : viewingFile.mimeType.includes("pdf") ? (
                <iframe
                  src={`http://localhost:5000/${viewingFile.path}`}
                  className="w-full h-[600px] rounded-lg"
                  title={viewingFile.originalName}
                />
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">
                    {getFileIcon(viewingFile.mimeType)}
                  </div>
                  <p className="text-slate-400 mb-4">
                    Preview not available for this file type
                  </p>
                  <a
                    href={`http://localhost:5000/${viewingFile.path}`}
                    download={viewingFile.originalName}
                    className="px-6 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-medium inline-block transition-colors"
                  >
                    Download File
                  </a>
                </div>
              )}
            </div>

            {/* Preview Footer */}
            <div className="p-6 border-t border-white/10 flex justify-between">
              <a
                href={`http://localhost:5000/${viewingFile.path}`}
                download={viewingFile.originalName}
                className="px-6 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 font-medium transition-colors"
              >
                Download
              </a>
              <button
                onClick={() => setViewingFile(null)}
                className="px-6 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Documents;