export function getPrimaryImage(product) {
  if (!product) return '';
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images[0];
  }
  return product.image || '';
}

/** Resolve transparent cutout PNG path for local studio JPGs to eliminate white box backgrounds. */
export function getCutoutImage(product) {
  const primary = getPrimaryImage(product);
  if (!primary) return '';
  if (primary.startsWith('/images/cutouts/')) return primary;
  const match = primary.match(/^\/images\/([^/]+)\.(?:jpg|jpeg)$/i);
  if (match) {
    return `/images/cutouts/${match[1]}.png`;
  }
  return primary;
}

export function getGalleryImages(product) {
  if (!product) return [];
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images;
  }
  if (Array.isArray(product.gallery) && product.gallery.length > 0) {
    return product.gallery;
  }
  const primary = getPrimaryImage(product);
  return primary ? [primary] : [];
}

export function getOriginalPrice(product) {
  if (!product) return 0;
  if (product.discountPrice != null && Number(product.discountPrice) < Number(product.price)) {
    return Number(product.price || 0);
  }
  return Number(product.mrp || product.price || 0);
}

export function getSellingPrice(product) {
  if (!product) return 0;
  if (product.discountPrice != null) {
    return Number(product.discountPrice || 0);
  }
  return Number(product.price || 0);
}

export function getDiscountPercent(product) {
  const original = getOriginalPrice(product);
  const selling = getSellingPrice(product);
  if (original <= 0 || selling >= original) return 0;
  return Math.round(((original - selling) / original) * 100);
}

export function getTotalStock(product) {
  if (!product) return 0;
  if (product.stockBySize && typeof product.stockBySize === 'object') {
    return Object.values(product.stockBySize).reduce(
      (sum, count) => sum + Number(count || 0),
      0
    );
  }
  return Number(product.stock ?? 0);
}

export function getSizeStock(product, size) {
  if (!product) return 0;
  const numSize = Number(size);
  if (!Array.isArray(product.sizes) || !product.sizes.includes(numSize)) {
    return 0;
  }
  if ((product.outOfStockSizes || []).includes(numSize)) {
    return 0;
  }
  if (product.stockBySize && typeof product.stockBySize === 'object') {
    return Number(product.stockBySize[String(numSize)] ?? 0);
  }
  const total = Number(product.stock ?? 0);
  if (total <= 0) return 0;
  return Math.max(1, Math.round(total / product.sizes.length));
}

export function isSizeAvailable(product, size) {
  return getSizeStock(product, size) > 0;
}

/** Pick preferred UK 8 when in stock, otherwise the first available size. */
export function getDefaultSize(product) {
  const sizes = Array.isArray(product?.sizes) && product.sizes.length > 0
    ? product.sizes
    : [6, 7, 8, 9, 10, 11];
  return (
    sizes.find((s) => isSizeAvailable(product, s) && Number(s) === 8) ||
    sizes.find((s) => isSizeAvailable(product, s)) ||
    sizes[0] ||
    8
  );
}

/** Resolve primary colorway label for cart and wishlist entries. */
export function getDefaultColorway(product) {
  return product?.colorways?.[0]?.name || 'Standard';
}
