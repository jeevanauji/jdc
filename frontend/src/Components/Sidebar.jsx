const Sidebar = ({ section, setSection }) => {
  const menu = [
    { id: "overview", label: "Overview" },
    { id: "upload", label: "Submit Project" },
    { id: "projects", label: "My Projects" },
    { id: "documents", label: "Documents" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-72 bg-white/5 backdrop-blur-xl border-r border-white/10 p-6">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
          🚀
        </div>
        <h2 className="font-bold text-lg text-white">StartupFund</h2>
      </div>

      <nav className="space-y-2">
        {menu.map((item) => (
          <button
            key={item.id}
            onClick={() => setSection(item.id)}
            className={`w-full text-left px-4 py-3 rounded-xl transition ${
              section === item.id
                ? "bg-indigo-500/20 text-indigo-400"
                : "text-slate-400 hover:bg-white/5"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
