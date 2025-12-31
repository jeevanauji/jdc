import { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import "./App.css";
import Navbar from "./Components/Navbar";
import Home from "./pages/Home";
import LiquidGridBackground from "./Components/LiquidGridBackground";
import StartupLogin from "./pages/StartupLogin";
import Footer from "./Components/Footer";
import GstUpload from "./pages/GstUpload";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <div className="min-h-screen flex flex-col">
        {/* <LiquidGridBackground /> */}
        {/* <Navbar /> */}

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/startupLogin" element={<StartupLogin />} />
            <Route path="/gst" element={<GstUpload />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default App;
