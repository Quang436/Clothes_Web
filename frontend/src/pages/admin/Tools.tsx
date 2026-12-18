import { useEffect, useState } from "react";
import { Button, Card, InputNumber, Modal, Popconfirm, Space, Table, Tabs, Tag, message } from "antd";
import { useSearchParams } from "react-router-dom";
import type { Product, Invoice, Category } from "@/types";
import { returnLabels } from "@/components/features/order/Tracking";
import api, { resolveImageUrl } from "@/core/config/api";
import { reviewService } from "@/core/services/review.service";
import { categoryService } from "@/core/services/category.service";

function useList<T>(resource: string) {
  const [rows, setRows] = useState<T[]>([]);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const c = new AbortController();
    setLoading(true);
    api
      .get<T[]>("/store/" + resource, { signal: c.signal })
      .then((r) => setRows(r.data))
      .catch(() => {
        if (!c.signal.aborted) message.error("Không tải được dữ liệu");
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [resource, revision]);
  async function run(task: () => Promise<unknown>) {
    try {
      await task();
      setRevision((r) => r + 1);
      message.success("Đã cập nhật");
      return true;
    } catch {
      message.error("Không thể cập nhật. Hãy tải lại và thử lại.");
      return false;
    }
  }
  return { rows, run, loading };
}
export function low(p: Product) {
  return p.quantity < 5 || Object.values(p.sizeStock || {}).some((n) => n < 5);
}
function Inventory({ trash = false }: { trash?: boolean }) {
  const { rows, run, loading } = useList<Product>("inventory");
  const [editing, setEditing] = useState<Product>();
  const [stock, setStock] = useState<Record<string, number>>({});
  const [alert, setAlert] = useState(false);
  function open(p: Product) {
    setEditing(p);
    const n = p.sizes.length;
    setStock(
      p.sizeStock ??
        Object.fromEntries(
          p.sizes.map((s, i) => [s, Math.floor(p.quantity / n) + Number(i < p.quantity % n)]),
        ),
    );
  }
  return (
    <>
      {!trash && (
        <label className="tw-mb-4">
          <input type="checkbox" checked={alert} onChange={(e) => setAlert(e.target.checked)} /> Chỉ xem
          sản phẩm hoặc cỡ còn dưới 5
        </label>
      )}
      <Table<Product>
        rowKey="_id"
        loading={loading}
        scroll={{ x: 690 }}
        dataSource={rows.filter((p) => p.isDeleted === trash && (!alert || low(p)))}
        columns={[
          { title: "Sản phẩm", dataIndex: "name" },
          { title: "Màu", dataIndex: "color" },
          {
            title: "Tổng",
            render: (_, p) => <Tag color={low(p) ? "orange" : "green"}>{p.quantity}</Tag>,
          },
          {
            title: "Theo cỡ",
            render: (_, p) =>
              p.sizeStock
                ? p.sizes.map((s) => (
                    <Tag key={s} color={p.sizeStock![s] < 5 ? "orange" : undefined}>
                      {s} · {p.sizeStock![s]}
                    </Tag>
                  ))
                : "Chưa phân bổ",
          },
          {
            title: "Thao tác",
            render: (_, p) =>
              trash ? (
                <Button onClick={() => run(() => api.patch("/store/restore/" + p._id))}>
                  Khôi phục
                </Button>
              ) : (
                <Button onClick={() => open(p)}>Phân bổ kho</Button>
              ),
          },
        ]}
      />
      <Modal
        title={editing?.name + " · " + (editing?.color || "")}
        open={!!editing}
        onCancel={() => setEditing(undefined)}
        okText="Lưu tồn kho"
        cancelText="Hủy"
        onOk={async () => {
          if (
            editing &&
            (await run(() =>
              api.put("/store/inventory/" + editing._id, { stock, updatedAt: editing.updatedAt }),
            ))
          )
            setEditing(undefined);
        }}
      >
        <p>
          Mỗi màu được quản lý theo mã sản phẩm riêng. Sau khi phân bổ, tổng tồn được tính từ các cỡ.
        </p>
        <Space wrap>
          {editing?.sizes.map((s) => (
            <label key={s}>
              {s}{" "}
              <InputNumber
                min={0}
                max={1000000}
                precision={0}
                value={stock[s]}
                onChange={(n) => setStock({ ...stock, [s]: n ?? 0 })}
              />
            </label>
          ))}
        </Space>
        <p className="tw-mt-4">Tổng sau khi lưu · {Object.values(stock).reduce((a, b) => a + b, 0)}</p>
      </Modal>
    </>
  );
}

function Returns() {
  const { rows, run, loading } = useList<Invoice>("returns");
  return (
    <Table<Invoice>
      loading={loading}
      rowKey="_id"
      scroll={{ x: 760 }}
      dataSource={rows}
      columns={[
        { title: "Đơn hàng", render: (_, o) => o.user.name + " · #" + o._id.slice(-8) },
        {
          title: "Yêu cầu",
          render: (_, o) =>
            (o.returnRequest?.kind === "exchange" ? "Đổi" : "Trả") + " · " + o.returnRequest?.reason,
        },
        {
          title: "Kết quả",
          render: (_, o) => (
            <>
              {returnLabels[o.returnRequest!.status]} {o.returnRequest?.note}
            </>
          ),
        },
        {
          title: "Thao tác",
          render: (_, o) => (
            <Space>
              {(o.returnRequest?.status === "requested"
                ? ["approved", "rejected"]
                : o.returnRequest?.status === "approved"
                  ? ["resolved"]
                  : []
              ).map((status) => (
                <Button
                  key={status}
                  onClick={() => {
                    const note = prompt(
                      "Ghi chú cho khách. Hoàn tiền và nhập lại kho được xử lý thủ công.",
                    );
                    if (note !== null) run(() => api.patch("/store/returns/" + o._id, { status, note }));
                  }}
                >
                  {status === "approved" ? "Duyệt" : status === "rejected" ? "Từ chối" : "Hoàn tất"}
                </Button>
              ))}
            </Space>
          ),
        },
      ]}
    />
  );
}

type Feedback = {
  _id: string;
  product?: { name: string };
  user?: { name: string };
  image?: string;
  rating: number;
  comment: string;
};
function Reviews() {
  const { rows, run, loading } = useList<Feedback>("reviews");
  return (
    <Table<Feedback>
      loading={loading}
      rowKey="_id"
      scroll={{ x: 660 }}
      dataSource={rows}
      columns={[
        { title: "Sản phẩm", dataIndex: ["product", "name"] },
        { title: "Khách", dataIndex: ["user", "name"] },
        { title: "Sao", dataIndex: "rating" },
        {
          title: "Nhận xét",
          render: (_, r) => (
            <>
              {r.comment}
              {r.image && <img width={80} alt="Đánh giá" src={resolveImageUrl(r.image)} />}
            </>
          ),
        },
        {
          title: "",
          render: (_, r) => (
            <Popconfirm
              title="Xóa đánh giá này?"
              onConfirm={() => run(() => reviewService.remove(r._id))}
            >
              <Button danger>Xóa</Button>
            </Popconfirm>
          ),
        },
      ]}
    />
  );
}
function Audit() {
  const { rows, loading } = useList<{ _id: string; actor: string; text: string; createdAt: string }>(
    "audit",
  );
  return (
    <Table
      rowKey="_id"
      loading={loading}
      dataSource={rows}
      scroll={{ x: 580 }}
      columns={[
        {
          title: "Thời gian",
          dataIndex: "createdAt",
          render: (d: string) => new Date(d).toLocaleString("vi-VN"),
        },
        { title: "Quản trị viên", dataIndex: "actor" },
        { title: "Thao tác", dataIndex: "text" },
      ]}
    />
  );
}
export default function Tools() {
  const [params, set] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [banner, setBanner] = useState<{ title: string; image: string } | null>(null);
  useEffect(() => {
    categoryService
      .getAll()
      .then((r) => setCategories(r.data))
      .catch(() => message.error("Không tải được danh mục"));
    api
      .get("/store/banner")
      .then((r) => setBanner(r.data))
      .catch(() => message.error("Không tải được banner"));
  }, []);
  const editor = (
    <form
      className="tw-grid tw-max-w-xl tw-gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          setBanner((await api.putForm("/store/banner", new FormData(e.currentTarget))).data);
          message.success("Đã cập nhật trang chủ");
        } catch {
          message.error("Kiểm tra ảnh và tiêu đề");
        }
      }}
    >
      {banner && (
        <>
          <img
            className="tw-max-h-56 tw-max-w-full tw-object-contain"
            src={resolveImageUrl(banner.image)}
            alt={banner.title}
          />
          <Button
            onClick={async () => {
              try {
                await api.delete("/store/banner");
                setBanner(null);
              } catch {
                message.error("Không thể đặt lại");
              }
            }}
          >
            Khôi phục banner mặc định
          </Button>
        </>
      )}
      <label>
        Tiêu đề
        <input className="form-control" name="title" maxLength={80} required />
      </label>
      <label>
        Ảnh ngang (tối đa 5 MB)
        <input
          className="form-control"
          type="file"
          name="image"
          accept="image/png,image/jpeg,image/webp"
          required
        />
      </label>
      <label>
        Liên kết
        <select name="category" className="form-select">
          <option value="">Tất cả sản phẩm</option>
          {categories.map((c) => (
            <option value={c.slug} key={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <Button type="primary" htmlType="submit">
        Đăng banner
      </Button>
    </form>
  );
  return (
    <>
      <h1 className="store-heading tw-mb-6">Vận hành</h1>
      <Card>
        <Tabs
          destroyOnHidden
          activeKey={params.get("tab") || "stock"}
          onChange={(tab) => set({ tab })}
          items={[
            { key: "stock", label: "Tồn kho", children: <Inventory /> },
            { key: "returns", label: "Đổi trả", children: <Returns /> },
            { key: "reviews", label: "Đánh giá", children: <Reviews /> },
            { key: "trash", label: "Thùng rác", children: <Inventory trash /> },
            { key: "banner", label: "Banner", children: editor },
            { key: "audit", label: "Nhật ký", children: <Audit /> },
          ]}
        />
      </Card>
    </>
  );
}
