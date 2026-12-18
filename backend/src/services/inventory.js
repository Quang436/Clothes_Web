const Product = require("../models/Product");

async function changeStock(entry, reserve) {
  const { productId, size, quantity } = entry;
  // Guard the stock mode too, in case an administrator allocates sizes mid-order.
  for (let attempt = 0; attempt < 3; attempt++) {
    const product = await Product.findById(productId).select("sizeStock").lean();
    if (!product) return null;
    const bySize = !!product.sizeStock;
    const filter = { _id: productId, sizeStock: { $exists: bySize } };
    const delta = reserve ? -quantity : quantity;
    const inc = { quantity: delta };
    if (reserve)
      Object.assign(filter, {
        price: entry.price,
        isDeleted: false,
        sizes: size,
        quantity: { $gte: quantity },
      });
    if (bySize) {
      if (!validSize(size)) return null;
      const field = "sizeStock." + size;
      if (reserve) filter[field] = { $gte: quantity };
      inc[field] = delta;
    }
    const updated = await Product.findOneAndUpdate(filter, { $inc: inc }, { new: true });
    if (updated) return updated;
  }
  return null;
}

function validSize(size) {
  return typeof size === "string" && /^[\p{L}\d +_-]{1,24}$/u.test(size) && !(size in Object.prototype);
}

async function restoreStock(entries) {
  for (const entry of entries) {
    if (!(await changeStock(entry, false)))
      throw Error("Không thể hoàn kho cho sản phẩm " + entry.productId);
  }
}

module.exports = { changeStock, restoreStock, validSize };
