import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  applyPresetFilter,
  selectCategoryCounts,
  selectCategoryNames,
} from '../store/slices/catalogSlice';

const FALLBACK_CATEGORIES = [
  { name: 'Lifestyle', count: 57 },
  { name: 'Running', count: 30 },
  { name: 'Basketball', count: 6 },
  { name: 'Training', count: 2 },
  { name: 'Walking', count: 2 },
  { name: 'Clogs', count: 3 },
];

export default function Footer({ variant = 'compact' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const categoryNames = useSelector(selectCategoryNames);
  const categoryCounts = useSelector(selectCategoryCounts);

  const handleShopLink = (preset, queryStr = '') => {
    dispatch(applyPresetFilter(preset));
    navigate(`/shop${queryStr}`);
  };

  const scrollHomeSection = (id) => {
    if (location.pathname === '/') {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${id}`);
  };

  const handleHomeNav = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (variant === 'compact') {
    return (
      <footer className="text-light-on-surface border-t border-light-outline-variant">
        <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-6 flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <Link to="/" onClick={handleHomeNav} aria-label="SNEAKERX Home" className="flex items-center shrink-0">
            <img
              src="/images/sneakerx-logo.png"
              alt="SNEAKERX — Step Into Style"
              className="h-11 w-auto object-contain rounded-none block"
            />
          </Link>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            © 2026 SNEAKER X
          </span>
        </div>
      </footer>
    );
  }

  const footwearCategories =
    categoryNames.length > 0
      ? categoryNames.map((name) => ({
          name,
          count: categoryCounts[name] ?? 0,
        }))
      : FALLBACK_CATEGORIES;

  return (
    <footer className="text-light-on-surface">
      <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-section-sm sm:py-section grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
        <div className="md:col-span-5 flex flex-col gap-gutter-sm">
          <Link
            to="/"
            onClick={handleHomeNav}
            className="w-fit font-headline text-headline-lg text-light-on-surface uppercase hover:text-light-primary transition-colors"
          >
            Sneaker x
          </Link>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            &ldquo;LET&apos;S TALK SNEAKERS.&rdquo;
          </p>
        </div>

        <div className="md:col-span-7 grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface uppercase">
              Footwear
            </span>
            {footwearCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() =>
                  handleShopLink({ category: cat.name }, `?category=${encodeURIComponent(cat.name)}`)
                }
                className="text-left py-0.5 font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors"
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface uppercase">
              Support
            </span>
            <button
              type="button"
              onClick={() => handleShopLink({})}
              className="text-left py-0.5 font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Sizing Guide
            </button>
            <button
              type="button"
              onClick={() => scrollHomeSection('bag-section')}
              className="text-left py-0.5 font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              30-Day Trail Trial
            </button>
            <button
              type="button"
              onClick={() => scrollHomeSection('contact')}
              className="text-left py-0.5 font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Shipping &amp; Returns
            </button>
            <Link
              to="/wishlist"
              className="py-0.5 font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Saved Wishlist
            </Link>
            <Link
              to="/profile"
              className="py-0.5 font-body text-body-md text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Order Tracking
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-light-outline-variant">
        <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-gutter-lg lg:px-page-margin py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            © 2026 SNEAKER X
          </span>
        </div>
      </div>
    </footer>
  );
}
