const SHOP_PAGE_SIZE = 12;

export function paginateProducts(products, requestedPage) {
  const totalPages = Math.ceil(products.length / SHOP_PAGE_SIZE);
  const page = Math.max(1, Math.min(requestedPage, totalPages));
  const start = (page - 1) * SHOP_PAGE_SIZE;
  return { page, totalPages, start, visibleProducts: products.slice(start, start + SHOP_PAGE_SIZE) };
}
