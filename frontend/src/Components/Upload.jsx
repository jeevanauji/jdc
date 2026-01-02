import { useState } from "react";
import axios from "axios";

const Upload = () => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    
    // Add startupId BEFORE logging
    formData.append("startupId", "startup_123");

    // Log FormData contents properly
    console.log("=== FormData Contents ===");
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/upload-project",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setLoading(false);

      if (data.success) {
        alert("Project submitted successfully. Under review.");
        e.target.reset();
      } else {
        alert("Submission failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      setLoading(false);
      alert("Submission failed");
    }
  };

  return (
    <div className="max-w-5xl bg-white/5 border border-white/10 rounded-2xl p-8">
      <h2 className="text-xl font-bold mb-6">Submit New Project</h2>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <input
          name="projectName"
          className="w-full p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-white"
          placeholder="Project Name"
          required
        />

        <div className="grid md:grid-cols-2 gap-6">
          <input
            name="fundingGoal"
            type="number"
            className="p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-white"
            placeholder="Funding Goal (₹)"
            required
          />
          <select
            name="category"
            className="p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-white"
            required
          >
            <option value="">Select Category</option>
            <option>AI & SaaS</option>
            <option>FinTech</option>
            <option>HealthTech</option>
            <option>Gaming</option>
          </select>
        </div>

        <textarea
          name="description"
          className="w-full p-3 rounded-xl bg-slate-900/70 border border-slate-700 min-h-[120px] text-white"
          placeholder="Project Description"
          required
        />

        <div className="grid md:grid-cols-3 gap-6">
          <input
            name="expectedReturn"
            type="number"
            step="0.01"
            className="p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-white"
            placeholder="Expected Return (%)"
          />
          <input
            name="equityOffered"
            type="number"
            step="0.01"
            className="p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-white"
            placeholder="Equity Offered (%)"
          />
          <input
            name="minimumInvestment"
            type="number"
            className="p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-white"
            placeholder="Minimum Investment (₹)"
          />
        </div>

        <label className="border-2 border-dashed border-indigo-500/40 rounded-xl p-8 text-center cursor-pointer block hover:border-indigo-500/60 transition-colors">
          <p className="text-slate-400">Upload Pitch Deck / Media</p>
          <input
            type="file"
            name="media"
            multiple
            accept="image/*,video/*,application/pdf"
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 font-semibold hover:shadow-lg hover:shadow-indigo-500/50 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Submitting..." : "Submit for Review"}
        </button>
      </form>
    </div>
  );
};

export default Upload;