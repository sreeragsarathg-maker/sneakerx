export function formatINR(amount) {
  const value = Number(amount) || 0;
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

export function slugifyPart(text) {
  return String(text || 'default')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function makeCartKey(productId, size, colorway) {
  return `${productId}--${size}--${slugifyPart(colorway)}`;
}

export function formatOrderDate(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
