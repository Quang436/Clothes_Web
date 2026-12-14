import type { Category, Product } from "@/types";
import type { ProductQueryParams } from "@/core/services/product.service";
import jacket from "@/assets/products/jacket.webp";
import oxford from "@/assets/products/oxford.webp";
import trousers from "@/assets/products/trousers.webp";
import tee from "@/assets/products/tee.webp";

// Dữ liệu mẫu phía khách hàng trong lúc API sản phẩm và danh mục còn trả 501.
const categories = {
  jacket: { _id: "ao-khoac", name: "Áo khoác", slug: "ao-khoac" },
  shirt: { _id: "ao-so-mi", name: "Áo sơ mi", slug: "ao-so-mi" },
  trousers: { _id: "quan-dai", name: "Quần dài", slug: "quan-dai" },
  tee: { _id: "6b1ef4e0e2a4b445b33efd3d", name: "Áo thun", slug: "ao-thun" },
} satisfies Record<string, Category>;

export const catalogCategories = Object.values(categories);

const defaults = {
  brand: "ClothesWeb",
  isDeleted: false,
  numReviews: 0,
  averageRating: 0,
};

// Sắp xếp từ mới đến cũ. Hai mẫu áo sơ mi và áo thun dùng ID trong csdl/products.json.
export const catalog = [
  {
    ...defaults,
    _id: "demo-bomber",
    name: "Áo khoác Bomber Nâu",
    category: categories.jacket,
    price: 890000,
    sizes: ["S", "M", "L"],
    quantity: 8,
    description: "Áo khoác dáng rộng với cổ bo, khóa kéo và hai túi bên. Tông nâu trầm dễ phối cùng áo dệt kim màu kem.",
    image: jacket,
  },
  {
    ...defaults,
    _id: "6b1ef4e0e2a4b445b33efd43",
    name: "Áo sơ mi Oxford Trắng",
    category: categories.shirt,
    price: 390000,
    sizes: ["M", "L", "XL"],
    quantity: 15,
    description: "Sơ mi Oxford trắng tay dài, phom regular vừa người. Mặc sơ vin với quần âu hoặc thả ngoài quần jeans.",
    image: oxford,
  },
  {
    ...defaults,
    _id: "demo-pleated",
    name: "Quần âu ống rộng",
    category: categories.trousers,
    price: 490000,
    sizes: ["S", "M", "L", "XL", "XXL"],
    quantity: 12,
    description: "Quần âu cạp cao màu be, xếp ly phía trước. Ống quần suông rộng tạo độ rủ nhẹ khi di chuyển.",
    image: trousers,
  },
  {
    ...defaults,
    _id: "6b1ef4e0e2a4b445b33efd40",
    name: "Áo thun Basic Cotton",
    category: categories.tee,
    price: 250000,
    sizes: ["S", "M", "L", "XL"],
    quantity: 20,
    description: "Áo thun cổ tròn tay ngắn, chất liệu 100% cotton thoáng mát. Dễ mặc riêng hoặc phối bên trong áo khoác.",
    image: tee,
  },
] satisfies (Product & { category: Category })[];

function searchText(value: string) {
  return value.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
}

export function getProducts({ category, name = "", size }: Pick<ProductQueryParams, "category" | "name" | "size">) {
  const query = searchText(name);
  return catalog.filter((product) =>
    !product.isDeleted &&
    (!category || product.category.slug === category) &&
    (!size || product.sizes.includes(size)) &&
    searchText(product.name).includes(query)
  );
}
