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
import { Upload as UploadIcon } from "lucide-react";
import type { Category, Product } from "../../types";
import { AGE_GROUPS, PRODUCT_COLORS, PRODUCT_COLOR_SWATCHES } from "../../core/config/constant";
import { productService } from "../../core/services/product.service";
import { resolveImageUrl } from "../../core/config/api";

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
  color?: string;
  ageGroup?: string;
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

// Phụ trách: Dương (đồng bộ phong cách tối giản FASCO)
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
        color: editingProduct.color || undefined,
        ageGroup: editingProduct.ageGroup || undefined,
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
      formData.append("color", (values.color || "").trim());
      formData.append("ageGroup", (values.ageGroup || "").trim());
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
      title={
        <div>
          <span className="store-label tw-block tw-text-muted-foreground">
            Kho sản phẩm
          </span>
          <span className="store-subheading tw-text-xl">
            {editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
          </span>
        </div>
      }
      onCancel={onClose}
      onOk={handleSubmit}
      okText={editingProduct ? "Lưu thay đổi" : "Tạo sản phẩm"}
      cancelText="Hủy"
      confirmLoading={submitting}
      destroyOnClose
      width={680}
    >
      <Form<ProductFormValues> form={form} layout="vertical" className="tw-mt-4">
        <div className="tw-grid tw-gap-x-4 md:tw-grid-cols-12">
          <div className="md:tw-col-span-7">
            <Form.Item
              label="Tên sản phẩm"
              name="name"
              rules={[{ required: true, message: "Vui lòng nhập tên sản phẩm" }]}
            >
              <Input placeholder="Ví dụ: Áo Thun Cotton Basic Trắng" />
            </Form.Item>
          </div>

          <div className="md:tw-col-span-5">
            <Form.Item
              label="Thương hiệu"
              name="brand"
              rules={[{ required: true, message: "Vui lòng nhập thương hiệu" }]}
            >
              <Input placeholder="Ví dụ: Coolmate, Uniqlo" />
            </Form.Item>
          </div>

          <div className="md:tw-col-span-4">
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

          <div className="md:tw-col-span-4">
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

          <div className="md:tw-col-span-4">
            <Form.Item
              label={editingProduct?.sizeStock?"Tồn kho · sửa tại Vận hành":"Tồn kho"}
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
              <InputNumber disabled={!!editingProduct?.sizeStock} style={{ width: "100%" }} min={0} placeholder="20" />
            </Form.Item>
          </div>
        </div>

        <Form.Item
          label="Kích thước (Sizes)"
          name="sizes"
          rules={[{ required: true, message: "Vui lòng chọn ít nhất 1 size" }]}
        >
          <Select
            disabled={!!editingProduct?.sizeStock}
            mode="tags"
            placeholder="Chọn hoặc nhập size (S, M, L, XL, 30, 32...)"
            options={DEFAULT_SIZE_OPTIONS.map((s) => ({ value: s, label: s }))}
          />
        </Form.Item>

        <div className="tw-grid tw-gap-x-4 md:tw-grid-cols-2">
          <Form.Item label="Màu sắc" name="color">
            <Select
              allowClear
              showSearch
              placeholder="Chọn màu sắc"
              options={PRODUCT_COLORS.map((c) => ({
                value: c,
                label: (
                  <span className="tw-inline-flex tw-items-center tw-gap-2">
                    <span
                      className="tw-inline-block tw-size-3 tw-rounded-full tw-border tw-border-neutral-300"
                      style={{ backgroundColor: PRODUCT_COLOR_SWATCHES[c] }}
                    />
                    <span>{c}</span>
                  </span>
                ),
              }))}
            />
          </Form.Item>

          <Form.Item label="Độ tuổi phù hợp" name="ageGroup">
            <Select
              allowClear
              placeholder="Chọn nhóm độ tuổi"
              options={AGE_GROUPS.map((age) => ({
                value: age,
                label: age,
              }))}
            />
          </Form.Item>
        </div>

        <Form.Item label="Mô tả sản phẩm" name="description">
          <Input.TextArea
            rows={3}
            placeholder="Nhập mô tả chất liệu, form dáng, hướng dẫn bảo quản..."
          />
        </Form.Item>

        <div className="tw-grid tw-items-start tw-gap-x-4 md:tw-grid-cols-2">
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
              <Button icon={<UploadIcon size={14} strokeWidth={1.6} />}>
                Chọn file ảnh từ máy
              </Button>
            </Upload>
          </Form.Item>

          <Form.Item
            label="Hoặc dán URL ảnh"
            name="imageUrl"
            extra="Ưu tiên ảnh tải từ máy nếu chọn cả hai"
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

        {previewUrl && (
          <div className="tw-mt-1 tw-flex tw-items-center tw-gap-3 tw-rounded-md tw-border tw-border-border tw-bg-secondary tw-p-3">
            <img
              src={previewUrl}
              alt="Xem trước sản phẩm"
              className="tw-size-20 tw-rounded tw-border tw-border-border tw-bg-white tw-object-cover"
            />
            <div className="tw-text-xs tw-text-muted-foreground">
              <p className="tw-mb-0.5 tw-font-medium tw-text-foreground">
                Ảnh xem trước
              </p>
              <p className="tw-mb-0">Tỷ lệ đề xuất 4:5 hoặc 1:1 cho thẻ sản phẩm.</p>
            </div>
          </div>
        )}
      </Form>
    </Modal>
  );
};

export default ModalFormProduct;
