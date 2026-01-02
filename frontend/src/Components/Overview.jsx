import React from "react";

const Overview = () => {
  const stats = [
    { label: "Total Funding", value: "₹10,00,000" },
    { label: "Active Projects", value: "3" },
    { label: "Investors", value: "47" },
    { label: "Documents", value: "18" },
  ];
  return (
    <>
      <div className="grid md:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white/5 border border-white/10 rounded-xl p-6"
          >
            <p className="text-slate-400 text-sm">{s.label}</p>
            <h2 className="text-2xl font-bold mt-2">{s.value}</h2>
          </div>
        ))}
      </div>
    </>
  );
};

export default Overview;
