import React from "react";

const Footer: React.FC = () => {
  return (
    <footer className="border-top bg-white mt-auto py-4">
      <div className="container text-center text-muted small">
        © {new Date().getFullYear()} Clothes Web - Đồ án MERN Stack (Quang, Trường, Dương)
      </div>
    </footer>
  );
};

export default Footer;

