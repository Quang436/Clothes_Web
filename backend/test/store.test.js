const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const mongoose = require("mongoose");
const fs = require("node:fs");
const path = require("node:path");
const db = "clothes_test_" + crypto.randomBytes(12).toString("hex");
Object.assign(process.env, {
  MONGO_URI: "mongodb://127.0.0.1:27017/" + db,
  JWT_SECRET: crypto.randomUUID(),
  STRIPE_SECRET_KEY: "",
  SMTP_HOST: "mail.invalid",
  SMTP_FROM: "demo@example.test",
  GOOGLE_CLIENT_ID: "mock",
});
const app = require("../src/app");
const User = require("../src/models/User");
const Product = require("../src/models/Product");
const Category = require("../src/models/Category");

test("Store API with isolated local database", async (t) => {
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const s = app.listen(0, "127.0.0.1");
  await require("events").once(s, "listening");
  s.keepAliveTimeout = 120000;
  const uploads = [];
  t.after(async () => {
    s.closeAllConnections();
    s.close();
    for (const file of uploads)
      if (/^\/uploads\/\d+-[\w-]+\.png$/.test(file)) fs.unlinkSync(path.join(__dirname, "..", file));
    if (mongoose.connection.name === db) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const base = "http://127.0.0.1:" + s.address().port + "/api/";
  let token = "";
  async function call(url, method = "GET", data, status) {
    const form = data instanceof FormData;
    const r = await fetch(base + url, {
      method,
      headers: {
        Connection: "close",
        ...(!form && { "Content-Type": "application/json" }),
        Authorization: "Bearer " + token,
      },
      body: form ? data : JSON.stringify(data),
    });
    if (status) assert.equal(r.status, status, url);
    else if (!r.ok) throw Error(url + " " + r.status + " " + (await r.text()).slice(0, 200));
    if (url.includes("excel=1")) return r.arrayBuffer();
    if (r.status !== 204) return r.json();
  }
  const login = { name: "Demo", email: "test@example.test", password: crypto.randomUUID() };
  const admin = { ...login, email: "admin@example.test" };
  const customer = (await call("users/signup", "POST", login)).token;
  await call("users/signup", "POST", admin);
  await User.updateOne({ email: admin.email }, { $set: { role: "admin" } });
  const manager = (await call("users/login", "POST", admin)).token;
  const category = await Category.create({ name: "Demo", slug: "demo" });
  const p = await Product.create({
    name: "Demo",
    image: "demo.jpg",
    brand: "Demo",
    category: category.id,
    sizes: ["S", "M"],
    price: 99000,
    quantity: 8,
    color: "Xanh",
  });
  token = manager;
  await call("store/inventory/" + p.id, "PUT", { stock: { S: 1, M: 7 }, updatedAt: p.updatedAt });
  token = customer;
  const address = { address: "Test street", phone: "0900000000", recipient: "Demo", label: "Home" };
  await call("store/addresses", "PUT", { addresses: [address] });
  const order = {
    address: address.address,
    phoneNumber: address.phone,
    items: [{ productId: p.id, size: "S", quantity: 1 }],
  };
  await call("invoices", "POST", { ...order, items: [...order.items, ...order.items] }, 400);
  const stock = async (n) => assert.equal((await Product.findById(p.id)).sizeStock.get("S"), n);
  await stock(1);
  const create = async () => (await call("invoices", "POST", order)).invoice._id;
  const first = await create();
  await stock(0);
  await call("invoices/" + first + "/cancel", "PUT", {});
  await stock(1);
  const second = await create();
  token = manager;
  for (const status of ["confirmed", "shipped", "completed"])
    await call("invoices/" + second, "PUT", { status });
  const completed = await call("invoices/" + second);
  assert.equal((completed.invoice || completed).history.length, 4);
  await call("invoices/" + second, "PUT", { status: "cancelled" }, 400);
  const report = await call("store/report?group=month");
  assert.equal(report.total, 99000);
  assert.equal(report.cancelled, 1);
  const book = new (require("exceljs").Workbook)();
  await book.xlsx.load(Buffer.from(await call("store/report?excel=1")));
  assert.equal(book.worksheets.length, 4);
  assert.equal(book.worksheets[0].rowCount, 3);
  token = customer;
  assert((await call("store/notifications")).length >= 3);
  await call("store/returns/" + second, "POST", { kind: "exchange", reason: "Wrong size" });
  function image() {
    const form = new FormData();
    form.set(
      "image",
      new Blob(
        [
          Buffer.from(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
            "base64",
          ),
        ],
        { type: "image/png" },
      ),
      "storetest.png",
    );
    return form;
  }
  const photo = image();
  photo.set("rating", "5");
  photo.set("comment", "Good");
  const review = (await call("products/" + p.id + "/reviews", "POST", photo)).review;
  uploads.push(review.image);
  assert(review.image);
  token = manager;
  await call("store/returns/" + second, "PATCH", { status: "approved" });
  await call("store/returns/" + second, "PATCH", { status: "resolved" });
  assert.equal((await call("store/reviews")).length, 1);
  await call("reviews/" + review._id, "DELETE");
  await call("products/" + p.id, "PATCH", {});
  await call("store/restore/" + p.id, "PATCH", {});
  assert.equal((await call("store/viewed?ids=" + p.id)).length, 1);
  const banner = image();
  banner.set("title", "Summer");
  uploads.push((await call("store/banner", "PUT", banner)).image);
  assert.equal((await call("store/banner")).title, "Summer");
  await call("store/banner", "DELETE");
  assert((await call("store/audit")).length > 0);
  let code;
  t.mock.method(require("nodemailer"), "createTransport", () => ({
    sendMail: async (mail) => {
      code = mail.text.match(/\d{6}/)[0];
    },
  }));
  await call("access/forgot", "POST", { email: login.email });
  const password = crypto.randomUUID();
  await call("access/reset", "POST", { email: login.email, password, code });
  await call("users/login", "POST", { email: login.email, password });
  t.mock.method(require("google-auth-library").OAuth2Client.prototype, "verifyIdToken", async () => ({
    getPayload: () => ({ email_verified: true, email: "google@example.test", sub: "test-user" }),
  }));
  const google = await call("access/google", "POST", { credential: "fixture" });
  assert.equal(google.user.email, "google@example.test");
});
