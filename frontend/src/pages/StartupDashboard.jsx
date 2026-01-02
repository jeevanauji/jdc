import { useState } from "react";
import Sidebar from "../Components/Sidebar";
import Overview from "../Components/Overview";
import Upload from "../Components/Upload";
import Projects from "../Components/Projects";
import Documents from "../Components/Documents";

const StartupDashboard = () => {
  const [section, setSection] = useState("overview");

  return (
    <div className="min-h-screen flex ">
      {/* Sidebar */}
      <Sidebar section={section} setSection={setSection} />

      {/* Main Content */}
      <main className="ml-72 flex-1 p-8">
        {section === "overview" && <Overview />}
        {section === "upload" && <Upload />}
        {section === "projects" && <Projects />}
        {section === "documents" && <Documents />}
      </main>
    </div>
  );
};

export default StartupDashboard;
