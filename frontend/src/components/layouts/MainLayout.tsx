import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../features/Header";
import Footer from "../features/Footer";

const MainLayout: React.FC = () => {
  return (
    <div className="min-vh-100 d-flex flex-column tw-font-sans">
      <Header />
      <main className="flex-grow-1 py-4">
        <div className="container">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;

