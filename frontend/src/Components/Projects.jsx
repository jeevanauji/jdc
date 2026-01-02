import { useState, useEffect } from "react";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/projects");
      
      if (!response.ok) {
        throw new Error("Failed to fetch projects");
      }

      const data = await response.json();
      
      if (data.success) {
        setProjects(data.projects);
      } else {
        setError(data.message || "Failed to load projects");
      }
    } catch (err) {
      console.error("Error fetching projects:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateProgress = (raised, goal) => {
    if (!goal || goal === 0) return 0;
    return Math.min(Math.round((raised / goal) * 100), 100);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "live":
      case "approved":
        return "bg-green-500/20 text-green-400";
      case "completed":
        return "bg-blue-500/20 text-blue-400";
      case "pending":
      case "under review":
        return "bg-orange-500/20 text-orange-400";
      case "rejected":
        return "bg-red-500/20 text-red-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const getStatusText = (status) => {
    return status === "pending" ? "Under Review" : 
           status?.charAt(0).toUpperCase() + status?.slice(1) || "Unknown";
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

  if (error) {
    return (
      <div className="max-w-6xl">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
          <p className="text-red-400">Error: {error}</p>
          <button
            onClick={fetchProjects}
            className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="max-w-6xl">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <p className="text-slate-400 text-lg">No projects found</p>
          <p className="text-slate-500 text-sm mt-2">Submit a new project to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {projects.map((project) => {
        const raised = project.currentFunding || 0;
        const progress = calculateProgress(raised, project.fundingGoal);
        
        return (
          <div
            key={project._id}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold">{project.projectName}</h3>
                {project.category && (
                  <p className="text-sm text-slate-400 mt-1">{project.category}</p>
                )}
              </div>
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusColor(
                  project.status
                )}`}
              >
                {getStatusText(project.status)}
              </span>
            </div>

            {project.description && (
              <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                {project.description}
              </p>
            )}

            <div className="grid md:grid-cols-3 gap-4 text-sm text-slate-400">
              <div>
                Goal:{" "}
                <span className="text-white font-semibold">
                  {formatCurrency(project.fundingGoal)}
                </span>
              </div>
              <div>
                Raised:{" "}
                <span className="text-green-400 font-semibold">
                  {formatCurrency(raised)}
                </span>
              </div>
              <div>
                Progress: <span className="text-white">{progress}%</span>
              </div>
            </div>

            {project.equityOffered && (
              <div className="text-sm text-slate-400 mt-2">
                Equity Offered: <span className="text-purple-400">{project.equityOffered}%</span>
              </div>
            )}

            <div className="w-full h-2 bg-white/10 rounded-full mt-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {project.media && project.media.length > 0 && (
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                {project.media.length} file{project.media.length > 1 ? 's' : ''} attached
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Projects;