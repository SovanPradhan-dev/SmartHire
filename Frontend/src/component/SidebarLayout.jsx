import React from "react";
import Sidebar from "./Sidebar";
import Footer from "./footer.jsx";

export default function SidebarLayout({ children }) {
  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden">
      <Sidebar />
      <div className="flex-1 h-full overflow-y-auto bg-[#050505] ml-0 md:ml-64">
        {children}
        <Footer />
      </div>
    </div>
  );
}
