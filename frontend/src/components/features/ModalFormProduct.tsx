import React, { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Upload,
  message,
} from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import type { AxiosError } from "axios";
import type { Category, Product } from "../../types";
import { productService } from "../../core/services/product.service";

interface ModalFormProductProps {
  open: boolean;
  editingProduct?: Product | null;
  categories: Category[];
  onClose: () => void;
  onSuccess?: () => void;
}

interface ProductFormValues {
  name: string;
  brand: string;
  category: string;
  price: number;
  quantity: number;
  sizes: string[];
  description?: string;
  imageUrl?: string;
}

const DEFAULT_SIZE_OPTIONS = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "28",
  "29",
  "30",
  "31",
  "32",
  "34",
];

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/api\/?$/, "");

export const resolveImageUrl = (img?: string) => {
  if (!img) return "";
  if (/^https?:\/\//i.test(img)) return img;
  return `${API_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
};

// Phụ trách: Dương
const ModalFormProduct: React.FC<ModalFormProductProps> = ({
  open,
  editingProduct,
  categories,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<ProductFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  useEffect(() => {
    if (!open) return;

    if (editingProduct) {
      const categoryId =
        typeof editingProduct.category === "string"
          ? editingProduct.category
          : editingProduct.category?._id;

      form.setFieldsValue({
        name: editingProduct.name,
        brand: editingProduct.brand,
        category: categoryId,
        price: editingProduct.price,
        quantity: editingProduct.quantity,
        sizes: editingProduct.sizes || [],
        description: editingProduct.description || "",
        imageUrl: editingProduct.image || "",
      });
      setPreviewUrl(resolveImageUrl(editingProduct.image));
      setFileList([]);
    } else {
      form.resetFields();
      form.setFieldsValue({
        sizes: ["S", "M", "L", "XL"],
        quantity: 10,
      });
      setPreviewUrl("");
      setFileList([]);
    }
  }, [open, editingProduct, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const rawFile = fileList[0]?.originFileObj;

      if (!editingProduct && !rawFile && !values.imageUrl?.trim()) {
        message.error("Vui lòng chọn file ảnh hoặc nhập đường dẫn ảnh sản phẩm");
        return;
      }

      const formData = new FormData();
      formData.append("name", values.name.trim());
      formData.append("brand", values.brand.trim());
      formData.append("category", values.category);
      formData.append("price", String(values.price));
      formData.append("quantity", String(values.quantity));
      formData.append("sizes", JSON.stringify(values.sizes || []));
      formData.append("description", (values.description || "").trim());

      if (rawFile) {
        formData.append("image", rawFile);
      } else if (values.imageUrl?.trim()) {
        formData.append("image", values.imageUrl.trim());
      }

      setSubmitting(true);
      if (editingProduct) {
        await productService.update(editingProduct._id, formData);
        message.success("Cập nhật sản phẩm thành công");
      } else {
        await productService.create(formData);
        message.success("Thêm sản phẩm thành công");
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      if ((error as { errorFields?: unknown })?.errorFields) {
        return;
      }
      const axiosErr = error as AxiosError<{ error?: string }>;
      message.error(
        axiosErr.response?.data?.error || "Không thể lưu thông tin sản phẩm"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
      onCancel={onClose}
      onOk={handleSubmit}
      okText={editingProduct ? "Lưu thay đổi" : "Tạo sản phẩm"}
      cancelText="Hủy"
      confirmLoading={submitting}
      destroyOnClose
      width={660}
    >
      <Form<ProductFormValues> form={form} layout="vertical">
        <div className="row g-3">
          <div className="col-md-7">
            <Form.Item
              label="Tên sản phẩm"
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập tên sản phẩm" }]}
            >
              <Input placeholder="Ví dụ: Áo Thun Cotton Basic Trắng" />
            </Form.Item>
          </div>

          <div className="col-md-5">
            <Form.Item
              label="Thương hiệu"
              name="brand"
              rules={[{ required: true, message: "Vui lòng nhập thương hiệu" }]}
            >
              <Input placeholder="Ví dụ: Coolmate, Uniqlo" />
            </Form.Item>
          </div>

          <div className="col-md-4">
            <Form.Item
              label="Danh mục"
              name="category"
              rules={[{ required: true, message: "Vui lòng chọn danh mục" }]}
            >
              <Select
                placeholder="Chọn danh mục"
                options={categories.map((cat) => ({
                  value: cat._id,
                  label: cat.name,
                }))}
              />
            </Form.Item>
          </div>

          <div className="col-md-4">
            <Form.Item
              label="Giá bán (VNĐ)"
              name="price"
              rules={[
                { required: true, message: "Vui lòng nhập giá bán" },
                {
                  type: "number",
                  min: 0,
                  message: "Giá bán không được nhỏ hơn 0",
                },
              ]}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={0}
                step={10000}
                placeholder="250000"
              />
            </Form.Item>
          </div>

          <div className="col-md-4">
            <Form.Item
              label="Tồn kho"
              name="quantity"
              rules={[
                { required: true, message: "Vui lòng nhập số lượng tồn kho" },
                {
                  type: "number",
                  min: 0,
                  message: "Số lượng không được nhỏ hơn 0",
                },
              ]}
            >
              <InputNumber style={{ width: "100%" }} min={0} placeholder="20" />
            </Form.Item>
          </div>
        </div>

        <Form.Item
          label="Kích thước (Sizes)"
          name="sizes"
          rules={[{ required: true, message: "Vui lòng chọn ít nhất 1 size" }]}
        >
          <Select
            mode="tags"
            placeholder="Chọn hoặc nhập size (S, M, L, XL, 30, 32...)"
            options={DEFAULT_SIZE_OPTIONS.map((s) => ({ value: s, label: s }))}
          />
        </Form.Item>

        <Form.Item label="Mô tả sản phẩm" name="description">
          <Input.TextArea
            rows={3}
            placeholder="Nhập mô tả chất liệu, form dáng, hướng dẫn bảo quản..."
          />
        </Form.Item>

        <div className="row g-3 align-items-start">
          <div className="col-md-6">
            <Form.Item label="Tải ảnh lên (Multipart)">
              <Upload
                accept="image/*"
                maxCount={1}
                fileList={fileList}
                beforeUpload={(file) => {
                  const objectUrl = URL.createObjectURL(file);
                  setPreviewUrl(objectUrl);
                  return false;
                }}
                onChange={({ fileList: nextList }) => {
                  setFileList(nextList);
                  if (nextList.length === 0) {
                    const url = form.getFieldValue("imageUrl");
                    setPreviewUrl(resolveImageUrl(url));
                  }
                }}
              >
                <Button>Chọn file ảnh từ máy</Button>
              </Upload>
            </Form.Item>
          </div>

          <div className="col-md-6">
            <Form.Item
              label="Hoặc dán URL ảnh"
              name="imageUrl"
              extra="Nếu chọn file từ máy sẽ ưu tiên ảnh tải lên"
            >
              <Input
                placeholder="https://images.unsplash.com/..."
                onChange={(e) => {
                  if (fileList.length === 0) {
                    setPreviewUrl(resolveImageUrl(e.target.value));
                  }
                }}
              />
            </Form.Item>
          </div>
        </div>

        {previewUrl && (
          <div className="mb-2">
            <div className="small text-muted mb-1">Xem trước ảnh:</div>
            <img
              src={previewUrl}
              alt="Xem trước sản phẩm"
              style={{
                width: 110,
                height: 110,
                objectFit: "cover",
                borderRadius: 6,
                border: "1px solid #f0f0f0",
              }}
            />
          </div>
        )}
      </Form>
    </Modal>
  );
};

export default ModalFormProduct;
