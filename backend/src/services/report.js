const Invoice = require("../models/Invoice");

module.exports = async (req, res) => {
  const dateKey = (d) => new Date(+d + 7 * 3600000).toISOString().slice(0, 10);
  const month = dateKey(new Date()).slice(0, 7);
  const prev = dateKey(new Date(Date.UTC(+month.slice(0, 4), +month.slice(5) - 2, 1))).slice(0, 7);
  const from = String(req.query.from || "2000-01-01"),
    to = String(req.query.to || "2100-12-31");
  const length = { day: 10, month: 7, year: 4 }[req.query.group] || 10;
  const periods = new Map(),
    clients = new Map(),
    items = new Map(),
    rows = [];
  let current = 0,
    previous = 0,
    cancelled = 0,
    total = 0;
  for (const o of await Invoice.find({ isDeleted: false }).sort({ createdAt: 1 }).lean()) {
    const date = dateKey(o.createdAt);
    const amount = ["paid", "shipped", "completed"].includes(o.status) ? o.totalAmount : 0;
    if (date.startsWith(month)) current += amount;
    if (date.startsWith(prev)) previous += amount;
    if (date < from || date > to) continue;
    if (o.status === "cancelled") cancelled++;
    total += amount;
    rows.push([date, String(o._id), o.user.name, o.status, o.totalAmount, amount]);
    const key = date.slice(0, length);
    periods.set(key, (periods.get(key) || 0) + amount);
    if (!amount) continue;
    const id = String(o.user.id);
    clients.set(id, { name: o.user.name, value: (clients.get(id)?.value || 0) + amount });
    for (const i of o.items) {
      const k = String(i.product.id);
      items.set(k, { name: i.product.name, value: (items.get(k)?.value || 0) + i.quantity });
    }
  }
  const top = (m) =>
    Array.from(m.values())
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  const series = Array.from(periods, ([name, value]) => ({ name, value }));
  if (req.query.excel === "1") {
    const Excel = require("exceljs"),
      book = new Excel.Workbook();
    function sheet(name, headers, values) {
      const s = book.addWorksheet(name);
      s.addRows([headers, ...values]);
      s.getRow(1).font = { bold: true };
      s.columns.forEach((c) => (c.width = 28));
      s.views = [{ state: "frozen", ySplit: 1 }];
    }
    sheet(
      "Đơn hàng",
      ["Ngày", "Mã đơn", "Khách hàng", "Trạng thái", "Giá trị", "Doanh thu (VND)"],
      rows,
    );
    sheet("Doanh thu", ["Kỳ", "VND"], Array.from(periods));
    sheet(
      "Khách hàng",
      ["Tên", "VND"],
      top(clients).map((x) => [x.name, x.value]),
    );
    sheet(
      "Sản phẩm",
      ["Tên", "Đã bán"],
      top(items).map((x) => [x.name, x.value]),
    );
    res.attachment("bao-cao.xlsx");
    return res.send(await book.xlsx.writeBuffer());
  }
  res.json({
    total,
    current,
    previous,
    month,
    prev,
    count: rows.length,
    cancelled,
    series,
    clients: top(clients),
    items: top(items),
  });
};
