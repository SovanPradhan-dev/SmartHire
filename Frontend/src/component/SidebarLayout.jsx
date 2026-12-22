import React from "react";
import Sidebar from "./Sidebar";
import Footer from "./footer.jsx";

export default function SidebarLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden">
      <Sidebar />
      <main className="flex-1 h-full overflow-y-auto bg-gray-950 relative">
        {children}
        <Footer />
      </main>
    </div>
  );
}
