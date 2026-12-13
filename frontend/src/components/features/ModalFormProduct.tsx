import React from "react";
import type { Product } from "../../types";

interface ModalFormProductProps {
  open: boolean;
  editingProduct?: Product | null;
  onClose: () => void;
  onSuccess?: () => void;
}

// Phụ trách: Dương
const ModalFormProduct: React.FC<ModalFormProductProps> = ({
  open,
  editingProduct,
}) => {
  if (!open) return null;

  return (
    <div>
      {editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
    </div>
  );
};

export default ModalFormProduct;

