import React from "react";
import { Link } from "react-router-dom";
import type { Product } from "../../types";

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <div className="card h-100">
      <img
        src={product.image}
        alt={product.name}
        className="card-img-top object-fit-cover"
        style={{ height: 220 }}
      />
      <div className="card-body d-flex flex-column">
        <h6 className="card-title mb-1">{product.name}</h6>
        <p className="text-muted small mb-2">{product.brand}</p>
        <p className="fw-semibold mt-auto mb-2">
          {product.price.toLocaleString("vi-VN")} đ
        </p>
        <Link to={`/product/${product._id}`} className="btn btn-sm btn-outline-dark">
          Xem chi tiết
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;

