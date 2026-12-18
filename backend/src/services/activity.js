const { Schema, model } = require("mongoose");
const { EventEmitter } = require("events");
const bus = new EventEmitter();
bus.setMaxListeners(0);
const Activity = model(
  "Activity",
  new Schema({
    audience: { type: String, index: true },
    text: String,
    link: String,
    actor: String,
    createdAt: { type: Date, default: Date.now, expires: "90d" },
  }),
);

async function notify(audience, text, link, actor) {
  try {
    const row = await Activity.create({ audience, text, link, actor });
    bus.emit(audience, row);
  } catch (e) {
    console.error("Activity:", e.message);
  }
}

function audit(req, res, next) {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    res.once("finish", () => {
      if (req.user?.role === "admin" && res.statusCode < 300)
        notify("audit", req.method + " " + req.originalUrl.split("?")[0], "", req.user.name);
    });
  }
  next();
}

module.exports = { Activity, notify, audit, bus };
