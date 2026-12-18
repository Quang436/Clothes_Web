import { useState } from "react";
import { Button, Input, Form, message } from "antd";
import { useAuth } from "@/core/hooks/useAuth";
import api from "@/core/config/api";
import type { Address } from "@/types";

export default function AddressBook() {
  const { user, refreshUser } = useAuth();
  const list = user?.addresses || [];
  const [index, select] = useState(-1);
  const [form] = Form.useForm<Address>();
  const [busy, setBusy] = useState(false);
  async function save(addresses: Address[]) {
    setBusy(true);
    try {
      await api.put("/store/addresses", { addresses });
      await refreshUser();
      form.resetFields();
      select(-1);
      message.success("Đã lưu sổ địa chỉ");
    } catch {
      message.error("Kiểm tra số điện thoại và giới hạn 10 địa chỉ.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="tw-mt-10 tw-border-t tw-pt-8">
      <h2 className="store-subheading">Sổ địa chỉ</h2>
      {list.map((a, i) => (
        <div key={i} className="tw-my-3 tw-flex tw-flex-wrap tw-items-center tw-gap-2">
          <span className="tw-flex-1">
            {a.label} · {a.recipient} · {a.phone} · {a.address}
          </span>
          <Button
            onClick={() => {
              select(i);
              form.setFieldsValue(a);
            }}
          >
            Sửa
          </Button>
          <Button
            danger
            disabled={busy}
            onClick={() => {
              if (confirm("Xóa địa chỉ này?")) save(list.filter((_, k) => k !== i));
            }}
          >
            Xóa
          </Button>
        </div>
      ))}
      <Form
        layout="vertical"
        form={form}
        onFinish={(a) => save(index < 0 ? [...list, a] : list.map((v, i) => (i === index ? a : v)))}
      >
        <div className="tw-grid tw-gap-x-4 md:tw-grid-cols-2">
          {Object.entries({
            label: "Tên địa chỉ",
            recipient: "Người nhận",
            phone: "Điện thoại",
            address: "Địa chỉ chi tiết",
          }).map(([k, v]) => (
            <Form.Item
              key={k}
              name={k}
              label={v}
              rules={[{ required: true, whitespace: true, message: "Vui lòng nhập " + v.toLowerCase() }]}
            >
              <Input maxLength={k === "phone" ? 10 : 200} />
            </Form.Item>
          ))}
        </div>
        <Button type="primary" htmlType="submit" loading={busy}>
          {index < 0 ? "Thêm địa chỉ" : "Lưu thay đổi"}
        </Button>
        {index >= 0 && (
          <Button
            onClick={() => {
              select(-1);
              form.resetFields();
            }}
          >
            Hủy
          </Button>
        )}
      </Form>
    </section>
  );
}
