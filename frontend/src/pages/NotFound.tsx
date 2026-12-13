import React from "react";
import { Link } from "react-router-dom";

const NotFound: React.FC = () => {
  return (
    <div className="text-center py-5">
      <h1 className="display-4">404</h1>
      <p className="text-muted">Không tìm thấy trang bạn yêu cầu.</p>
      <Link to="/" className="btn btn-dark">
        Quay về trang chủ
      </Link>
    </div>
  );
};

export default NotFound;

