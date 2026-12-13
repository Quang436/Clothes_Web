import React from "react";

interface ReviewSectionProps {
  productId: string;
}

// Phụ trách: Dương
const ReviewSection: React.FC<ReviewSectionProps> = ({ productId }) => {
  return (
    <section className="mt-4">
      <h5>Đánh giá sản phẩm</h5>
      <p className="text-muted">Đang chờ tích hợp đánh giá cho sản phẩm {productId}.</p>
    </section>
  );
};

export default ReviewSection;

