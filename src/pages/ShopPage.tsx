import { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { ARTISAN_PRODUCTS, PRODUCT_CATEGORIES, formatINR } from '../data/foundation';
import { useCart } from '../context/CartContext';
import type { ArtisanProduct, ProductCategory } from '../types';
import { SafeImage } from '../components/SafeImage';

export function ShopPage() {
  const [category, setCategory] = useState<ProductCategory>('All');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const { addToCart, updateQuantity, getItemQuantity, totalItems, grandTotal, openDrawer } =
    useCart();

  const filtered =
    category === 'All'
      ? ARTISAN_PRODUCTS
      : ARTISAN_PRODUCTS.filter((p) => p.category === category);

  const handleAdd = (product: ArtisanProduct) => {
    addToCart(product);
    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  return (
    <div className="bg-[#F6F3EF] min-h-screen">
      <section className="bg-[#FCE9E3] border-b border-[#E7E0D8] py-12 sm:py-16">
        <div className="wrap flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#B8432D]">
              Livelihood Marketplace · Direct From Artisans
            </p>
            <h1 className="mt-2.5 font-hd text-3xl sm:text-5xl font-extrabold text-[#231C19] leading-tight">
              Crafted with dignity. Purchased with purpose.
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-[#6B605A]">
              Every product is handcrafted or organically harvested by women’s self-help groups,
              rural artisans, smallholder farmers, and veterans’ families. Order seamlessly via
              WhatsApp with direct coordinator support.
            </p>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            className="btn-base bg-white border-[#231C19] shrink-0 self-start lg:self-auto"
          >
            <ShoppingBag className="w-4 h-4 text-[#E8684E]" aria-hidden="true" />
            <span>View Cart</span>
            <span className="text-[#E7E0D8]" aria-hidden="true">
              |
            </span>
            <span className="tabular-nums text-[#1E6A41]">
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
              {grandTotal > 0 ? ` · ${formatINR(grandTotal)}` : ''}
            </span>
          </button>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="wrap">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#E7E0D8]">
            <div
              role="group"
              aria-label="Filter products by category"
              className="flex flex-wrap items-center gap-2"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#E8684E] text-white'
                      : 'bg-white border border-[#E7E0D8] text-[#231C19] hover:border-[#231C19]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#6B605A] tabular-nums shrink-0">
              Showing {filtered.length} of {ARTISAN_PRODUCTS.length} items
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {filtered.map((product) => {
              const qty = getItemQuantity(product.id);
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-[#E7E0D8] rounded-[20px] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F3EF]">
                    <SafeImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B605A]">
                      {product.category}
                    </p>
                    <h2 className="mt-1.5 font-hd text-lg font-bold text-[#231C19] leading-snug">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-xs text-[#6B605A]">{product.unit}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#1E6A41] font-medium flex-1">
                      {product.makerNote}
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#E7E0D8] flex items-center justify-between gap-3">
                      <span className="font-hd text-xl font-bold text-[#231C19] tabular-nums">
                        {formatINR(product.price)}
                      </span>
                      {qty > 0 ? (
                        <div className="inline-flex items-center border-2 border-[#2F8F5B] rounded-full overflow-hidden bg-[#E3F1E8]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            aria-label={`Remove one ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#1E6A41] hover:bg-white/60 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-[#231C19] tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            aria-label={`Add one more ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#1E6A41] hover:bg-white/60 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          className={`btn-base !py-2 !px-4 !text-xs ${
                            isAdded ? 'btn-green' : 'btn-fill'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            'Add to Cart'
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-14 rounded-[20px] bg-[#E3F1E8] border border-[#E7E0D8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-hd text-xl font-bold text-[#231C19]">
                How WhatsApp checkout works
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#231C19]/80">
                Add your favourite artisan goods to the cart, enter your delivery address in the
                slide-over cart drawer, and tap <strong>Order via WhatsApp</strong>. Your itemised
                order opens directly with our livelihood coordinator for quick UPI/COD confirmation
                and pan-India dispatch.
              </p>
            </div>
            <button
              type="button"
              onClick={openDrawer}
              className="btn-base btn-green shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              Open Cart Drawer ({totalItems})
            </button>
          </div>
        </div>
      </section>

      {totalItems > 0 && (
        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Open cart with ${totalItems} items totalling ${formatINR(grandTotal)}`}
          className="fixed bottom-5 right-5 z-30 btn-base btn-green shadow-lg"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span className="tabular-nums">
            {totalItems} {totalItems === 1 ? 'Item' : 'Items'} · {formatINR(grandTotal)}
          </span>
        </button>
      )}
    </div>
  );
}
