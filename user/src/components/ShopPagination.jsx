import React from 'react';

export default function ShopPagination({ page, totalPages, changePage }) {
  if (totalPages < 2) return null;

  return (
    <nav aria-label="Shop pages" className="flex flex-wrap items-center justify-center gap-2 font-label text-label-md">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => changePage(page - 1)}
        className="h-10 px-2 hover:underline disabled:opacity-40 disabled:no-underline"
      >
        Previous
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
        <button
          key={number}
          type="button"
          aria-label={`Page ${number}`}
          aria-current={page === number ? 'page' : undefined}
          onClick={() => changePage(number)}
          className={`h-10 min-w-10 rounded-full border transition-colors ${
            page === number
              ? 'bg-primary text-on-primary border-primary'
              : 'border-outline-variant hover:border-primary'
          }`}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        disabled={page === totalPages}
        onClick={() => changePage(page + 1)}
        className="h-10 px-2 hover:underline disabled:opacity-40 disabled:no-underline"
      >
        Next
      </button>
    </nav>
  );
}
