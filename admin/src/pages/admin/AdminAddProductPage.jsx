import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../../api/client.js';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import SneakerImage from '../../components/SneakerImage.jsx';
import { ALL_SIZES, DEFAULT_CATEGORIES } from '../../data/products.js';
import {
  createProduct,
  selectAllProducts,
  selectBrandNames,
  selectCategoryNames,
  selectProductMap,
  updateProduct,
} from '../../store/slices/catalogSlice.js';
import { showToast } from '../../store/slices/uiSlice.js';
import { formatINR } from '../../utils/formatters.js';
import {
  getGalleryImages,
  getOriginalPrice,
  getSellingPrice,
  getSizeStock,
} from '../../utils/productHelpers.js';

export default function AdminAddProductPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const products = useSelector(selectAllProducts);
  const productMap = useSelector(selectProductMap);
  const categoryNames = useSelector(selectCategoryNames);
  const brandNames = useSelector(selectBrandNames);

  const existingProduct = isEditing ? productMap[String(id)] : null;
  const availableCategories =
    categoryNames.length > 0 ? categoryNames : DEFAULT_CATEGORIES;

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Nike');
  const [category, setCategory] = useState('Lifestyle');
  const [description, setDescription] = useState('');
  const [originalPrice, setOriginalPrice] = useState(10999);
  const [sellingPrice, setSellingPrice] = useState(9349);
  const [discountPercent, setDiscountPercent] = useState(15);
  const [featured, setFeatured] = useState(true);
  const [limitedEdition, setLimitedEdition] = useState(false);
  const [images, setImages] = useState(['', '', '', '']);
  const [sizeStock, setSizeStock] = useState({
    6: { enabled: true, stock: 5 },
    7: { enabled: true, stock: 6 },
    8: { enabled: true, stock: 6 },
    9: { enabled: true, stock: 5 },
    10: { enabled: true, stock: 4 },
    11: { enabled: true, stock: 4 },
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!existingProduct) return;
    setName(existingProduct.name || '');
    setBrand(existingProduct.brand || 'Nike');
    setCategory(existingProduct.category || availableCategories[0]);
    setDescription(existingProduct.description || '');
    const orig = getOriginalPrice(existingProduct);
    const sell = getSellingPrice(existingProduct);
    setOriginalPrice(orig);
    setSellingPrice(sell);
    setDiscountPercent(
      orig > 0 && sell < orig ? Math.round(((orig - sell) / orig) * 100) : 0
    );
    setFeatured(Boolean(existingProduct.featured));
    setLimitedEdition(Boolean(existingProduct.limitedEdition));
    const gallery = getGalleryImages(existingProduct);
    setImages([
      gallery[0] || '',
      gallery[1] || '',
      gallery[2] || '',
      gallery[3] || '',
    ]);

    const nextSizeState = {};
    const targetSizes =
      existingProduct.sizes?.length > 0 ? existingProduct.sizes : ALL_SIZES;
    for (const sz of targetSizes) {
      const count = getSizeStock(existingProduct, sz);
      nextSizeState[sz] = {
        enabled: !(existingProduct.outOfStockSizes || []).includes(sz),
        stock: count,
      };
    }
    setSizeStock(nextSizeState);
  }, [existingProduct]);

  const handleOriginalPriceChange = (val) => {
    const nextMrp = Math.max(0, Number(val) || 0);
    setOriginalPrice(nextMrp);
    setSellingPrice(Math.round(nextMrp * (1 - discountPercent / 100)));
  };

  const handleDiscountChange = (val) => {
    const nextPct = Math.min(90, Math.max(0, Number(val) || 0));
    setDiscountPercent(nextPct);
    setSellingPrice(Math.round(originalPrice * (1 - nextPct / 100)));
  };

  const handleSellingPriceChange = (val) => {
    const nextSell = Math.max(0, Number(val) || 0);
    setSellingPrice(nextSell);
    if (originalPrice > 0) {
      setDiscountPercent(
        Math.max(0, Math.round(((originalPrice - nextSell) / originalPrice) * 100))
      );
    }
  };

  const handleImageUpload = (slotIndex, file) => {
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      dispatch(showToast('Image must be under 2.5 MB'));
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      try {
        const res = await api.uploadImage(dataUrl, file.name);
        setImages((prev) => {
          const next = [...prev];
          next[slotIndex] = res?.url || dataUrl;
          return next;
        });
        dispatch(
          showToast(
            res?.provider === 'cloudinary'
              ? 'Image uploaded to Cloudinary CDN'
              : 'Image ready'
          )
        );
      } catch (err) {
        dispatch(showToast(err?.message || 'Image upload failed'));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageUrlChange = (slotIndex, url) => {
    setImages((prev) => {
      const next = [...prev];
      next[slotIndex] = url;
      return next;
    });
  };

  const toggleSize = (sz) => {
    setSizeStock((prev) => ({
      ...prev,
      [sz]: {
        ...prev[sz],
        enabled: !prev[sz].enabled,
        stock: !prev[sz].enabled && prev[sz].stock === 0 ? 5 : prev[sz].stock,
      },
    }));
  };

  const updateSizeQty = (sz, qty) => {
    const parsed = Math.max(0, Number(qty) || 0);
    setSizeStock((prev) => ({
      ...prev,
      [sz]: {
        enabled: parsed > 0 ? true : prev[sz].enabled,
        stock: parsed,
      },
    }));
  };

  const activeSizeKeys = Object.keys(sizeStock).map(Number);
  const totalUnits = activeSizeKeys.reduce(
    (sum, sz) => sum + (sizeStock[sz].enabled ? Number(sizeStock[sz].stock || 0) : 0),
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);

    const cleanImages = images.map((img) => img.trim()).filter(Boolean);
    const sizes = activeSizeKeys.filter((sz) => sizeStock[sz].enabled);
    const stockBySize = {};
    const outOfStockSizes = [];

    for (const sz of activeSizeKeys) {
      const entry = sizeStock[sz];
      const qty = entry.enabled ? Number(entry.stock || 0) : 0;
      stockBySize[String(sz)] = qty;
      if (qty === 0 || !entry.enabled) outOfStockSizes.push(sz);
    }

    const payload = {
      name: name.trim(),
      brand: brand.trim() || 'SNEAKERX',
      category,
      description:
        description.trim() ||
        `${name.trim()} footwear. Sample product listing for the SneakerX project.`,
      price: Number(originalPrice),
      discountPrice: Number(sellingPrice),
      images:
        cleanImages.length > 0
          ? cleanImages
          : [`/images/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`],
      sizes: sizes.length > 0 ? sizes : ALL_SIZES,
      outOfStockSizes,
      stockBySize,
      stock: totalUnits,
      featured,
      limitedEdition,
      status: existingProduct?.status || 'active',
    };

    try {
      if (isEditing && existingProduct) {
        await dispatch(
          updateProduct({ id: existingProduct.id, updates: payload })
        ).unwrap();
        dispatch(showToast(`Updated ${payload.name} in backend/products.json`));
      } else {
        const nextId =
          Math.max(0, ...products.map((p) => Number(p.id) || 0)) + 1;
        await dispatch(
          createProduct({
            id: nextId,
            ...payload,
          })
        ).unwrap();
        dispatch(showToast(`Published ${payload.name} (#${nextId}) to catalog`));
      }
      navigate('/products');
    } catch {
      dispatch(showToast('Could not save product to JSON Server'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title={isEditing ? `Edit Sneaker · ${existingProduct?.name || ''}` : 'Add New Sneaker'}
      subtitle="Configure shoe details, image slots, original/selling pricing, sizes 6–11, and Vault visibility."
    >
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
      >
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* 1. Core Shoe Identity */}
          <section className="glass-panel rounded-none p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#F3EBDD]/15 pb-3">
              <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase tracking-wide">
                1. Core Identity
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#F3EBDD]">
                REQUIRED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                  Shoe Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nike Air Max Pulse"
                  className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                  Brand
                </span>
                <input
                  type="text"
                  list="brand-suggestions"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Nike, Adidas, Puma, New Balance..."
                  className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
                />
                <datalist id="brand-suggestions">
                  {brandNames.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                Product Category
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {availableCategories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`border py-2.5 px-3 font-mono text-xs uppercase transition-colors ${
                        active
                          ? 'border-[#F3EBDD] bg-[#541C2A] text-[#F3EBDD] font-bold'
                          : 'border-[#F3EBDD]/15 bg-[#140D0F] text-[#D6CBBB] hover:border-[#F3EBDD]/40 hover:text-[#F3EBDD]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                Product Description
              </span>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe upper construction, cushioning technology, colorway, and styling..."
                className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-3 font-body text-sm text-[#F3EBDD] placeholder:text-[#D6CBBB]/40 focus:border-[#F3EBDD] focus:outline-none"
              />
            </label>
          </section>

          {/* 2. Multiple Shoe Image Upload Areas */}
          <section className="glass-panel rounded-none p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EBDD]/15 pb-3">
              <div>
                <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase tracking-wide">
                  2. Multiple Shoe Image Uploads
                </h2>
                <p className="font-body text-xs text-[#D6CBBB]/70 mt-0.5">
                  Upload local image files or enter image paths/URLs for each angle.
                </p>
              </div>
              <span className="font-mono text-[11px] text-[#D6CBBB]">
                {images.filter(Boolean).length} / 4 slots
              </span>
            </div>

            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-4 gap-4">
              {['Primary View', 'Side Profile', 'Top / Laces', 'Outsole / Heel'].map(
                (slotLabel, idx) => {
                  const preview = images[idx];
                  return (
                    <div
                      key={slotLabel}
                      className="border border-dashed border-[#F3EBDD]/25 bg-[#140D0F]/90 p-3 flex flex-col gap-2.5 hover:border-[#F3EBDD]/60 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase text-[#D6CBBB]">
                          {slotLabel}
                        </span>
                        {preview && (
                          <button
                            type="button"
                            onClick={() => handleImageUrlChange(idx, '')}
                            className="text-[#D6CBBB]/55 hover:text-red-300"
                            aria-label={`Remove ${slotLabel}`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              close
                            </span>
                          </button>
                        )}
                      </div>

                      <label className="cursor-pointer aspect-square bg-[#1B1215] border border-[#F3EBDD]/15 overflow-hidden flex flex-col items-center justify-center gap-1.5 text-center p-2 hover:bg-[#251B1D]">
                        {preview ? (
                          <SneakerImage
                            src={preview}
                            alt={name || slotLabel}
                            brand={brand}
                            category={category}
                            compact
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[28px] text-[#F3EBDD]/80">
                              cloud_upload
                            </span>
                            <span className="font-mono text-[10px] uppercase text-[#D6CBBB]/70">
                              Drop or Click Upload
                            </span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(idx, e.target.files?.[0])}
                        />
                      </label>

                      <input
                        type="text"
                        value={preview}
                        onChange={(e) => handleImageUrlChange(idx, e.target.value)}
                        placeholder="/images/shoe.jpg"
                        aria-label={`Image URL for ${slotLabel}`}
                        className="rounded-none border border-[#F3EBDD]/15 bg-[#160F11] px-2.5 py-1 font-mono text-[10px] text-[#F3EBDD] focus:border-[#F3EBDD] focus:outline-none"
                      />
                    </div>
                  );
                }
              )}
            </div>
          </section>

          {/* 3. Sizes (6–11) & Per-Size Stock Quantities */}
          <section className="glass-panel rounded-none p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EBDD]/15 pb-3">
              <div>
                <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase tracking-wide">
                  3. Shoe Sizes (6, 7, 8, 9, 10, 11) &amp; Stock
                </h2>
                <p className="font-body text-xs text-[#D6CBBB]/70 mt-0.5">
                  Toggle available sizes and specify stock quantity for each size.
                </p>
              </div>
              <span className="border border-[#F3EBDD]/30 bg-[#541C2A]/75 px-3 py-1 font-mono text-xs text-[#F3EBDD] tabular-nums">
                Total Stock: {totalUnits} pairs
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {activeSizeKeys.map((sz) => {
                const entry = sizeStock[sz];
                return (
                  <div
                    key={sz}
                    className={`border p-3 flex flex-col gap-2.5 transition-all ${
                      entry.enabled
                        ? 'border-[#F3EBDD]/40 bg-[#541C2A]/25'
                        : 'border-[#F3EBDD]/10 bg-[#140D0F] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#F3EBDD]">
                        Size {sz}
                      </span>
                      <input
                        type="checkbox"
                        checked={entry.enabled}
                        onChange={() => toggleSize(sz)}
                        aria-label={`Enable size ${sz}`}
                        className="border-[#F3EBDD]/35 bg-[#160F11] text-[#541C2A] focus:ring-[#F3EBDD]"
                      />
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[10px] uppercase text-[#D6CBBB]/70">
                        Qty
                      </span>
                      <input
                        type="number"
                        min={0}
                        disabled={!entry.enabled}
                        value={entry.enabled ? entry.stock : 0}
                        onChange={(e) => updateSizeQty(sz, e.target.value)}
                        className="w-full rounded-none border border-[#F3EBDD]/20 bg-[#160F11] px-2.5 py-1.5 font-mono text-sm text-[#F3EBDD] tabular-nums focus:border-[#F3EBDD] focus:outline-none disabled:opacity-40"
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* 4. Right Pricing & Publish Sidebar */}
        <aside className="xl:col-span-4 flex flex-col gap-6">
          <section className="glass-panel rounded-none p-6 flex flex-col gap-5">
            <h2 className="font-headline text-2xl text-[#F3EBDD] uppercase border-b border-[#F3EBDD]/15 pb-3 tracking-wide">
              4. Pricing &amp; Vault Visibility
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                Original Price (INR)
              </span>
              <input
                type="number"
                min={0}
                required
                value={originalPrice}
                onChange={(e) => handleOriginalPriceChange(e.target.value)}
                className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-mono text-sm text-[#F3EBDD] tabular-nums focus:border-[#F3EBDD] focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                  Discount %
                </span>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={discountPercent}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                  className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-mono text-sm text-[#F6C48C] tabular-nums focus:border-[#F6C48C] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#D6CBBB]">
                  Selling Price (INR)
                </span>
                <input
                  type="number"
                  min={0}
                  required
                  value={sellingPrice}
                  onChange={(e) => handleSellingPriceChange(e.target.value)}
                  className="rounded-none border border-[#F3EBDD]/20 bg-[#140D0F] px-4 py-2.5 font-mono text-sm text-[#F3EBDD] font-bold tabular-nums focus:border-[#F3EBDD] focus:outline-none"
                />
              </label>
            </div>

            <div className="border border-[#F3EBDD]/15 bg-[#160F11] p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#D6CBBB]/65">
                  Storefront Tag
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-headline text-2xl text-[#F3EBDD] tabular-nums">
                    {formatINR(sellingPrice)}
                  </span>
                  {originalPrice > sellingPrice && (
                    <span className="font-mono text-xs text-[#D6CBBB]/50 line-through tabular-nums">
                      {formatINR(originalPrice)}
                    </span>
                  )}
                </div>
              </div>
              {discountPercent > 0 && (
                <span className="bg-[#541C2A] border border-[#F3EBDD]/30 px-3 py-1 font-mono text-xs text-[#F3EBDD]">
                  SAVE {discountPercent}%
                </span>
              )}
            </div>

            <div className="border border-[#F3EBDD]/15 bg-[#181012] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-sm text-[#F3EBDD]">Featured Product</p>
                <p className="font-body text-xs text-[#D6CBBB]/65">
                  Highlight in Storefront Featured Icons
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={featured}
                onClick={() => setFeatured((prev) => !prev)}
                className={`relative w-12 h-7 transition-colors border ${
                  featured
                    ? 'bg-[#541C2A] border-[#F3EBDD]/50'
                    : 'bg-[#140D0F] border-[#F3EBDD]/20'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 transition-transform ${
                    featured ? 'translate-x-5 bg-[#F3EBDD]' : 'translate-x-0 bg-[#D6CBBB]/50'
                  }`}
                />
              </button>
            </div>

            <div className="border border-[#F3EBDD]/15 bg-[#181012] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-sm text-[#F3EBDD]">Limited Edition Vault</p>
                <p className="font-body text-xs text-[#D6CBBB]/65">
                  Show exclusively on Limited Edition page
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={limitedEdition}
                onClick={() => setLimitedEdition((prev) => !prev)}
                className={`relative w-12 h-7 transition-colors border ${
                  limitedEdition
                    ? 'bg-[#541C2A] border-[#F3EBDD]/50'
                    : 'bg-[#140D0F] border-[#F3EBDD]/20'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 transition-transform ${
                    limitedEdition ? 'translate-x-5 bg-[#F3EBDD]' : 'translate-x-0 bg-[#D6CBBB]/50'
                  }`}
                />
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-none bg-[#F3EBDD] text-[#251B1D] border border-[#F3EBDD] py-3.5 font-mono text-xs uppercase font-bold tracking-[0.18em] vault-ivory-glow hover:bg-white transition-colors disabled:opacity-60"
            >
              {submitting
                ? 'Saving to JSON Server...'
                : isEditing
                ? 'Update Sneaker'
                : 'Publish Product'}
            </button>

            <Link
              to="/products"
              className="w-full text-center font-mono text-xs uppercase text-[#D6CBBB]/70 hover:text-[#F3EBDD]"
            >
              Cancel &amp; Return to Products
            </Link>
          </section>
        </aside>
      </form>
    </AdminLayout>
  );
}
