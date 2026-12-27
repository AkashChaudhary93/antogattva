import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { FOUNDATION_INFO, formatINR } from '../data/foundation';
import { useCart } from '../context/CartContext';
import { saveShopOrder } from '../lib/supabase';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    items,
    totalItems,
    grandTotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    address?: string;
  }>({});
  const [orderSummary, setOrderSummary] = useState<{
    whatsappUrl: string;
    messageText: string;
    orderTotal: number;
    customerName: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const validate = () => {
    const next: { name?: string; phone?: string; address?: string } = {};
    if (!customer.name.trim() || customer.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    const cleanPhone = customer.phone.replace(/[\s\-+()]/g, '');
    if (!cleanPhone || cleanPhone.length < 10 || !/^\d{10,13}$/.test(cleanPhone)) {
      next.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (!customer.address.trim() || customer.address.trim().length < 10) {
      next.address = 'Please enter your complete delivery address and PIN code.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !validate()) return;

    const lines = items.map(
      (item, idx) =>
        `${idx + 1}. ${item.product.name} x ${item.quantity} = ${formatINR(
          item.product.price * item.quantity
        )}`
    );

    const messageParts = [
      `Namaste ${FOUNDATION_INFO.name} Team!`,
      'I would like to place an artisan shop order:',
      '',
      '*Order Items:*',
      ...lines,
      '',
      `*Grand Total:* ${formatINR(grandTotal)}`,
      '',
      '*Customer Details:*',
      `Name: ${customer.name.trim()}`,
      `Phone: ${customer.phone.trim()}`,
      `Delivery Address: ${customer.address.trim()}`,
    ];

    if (customer.notes.trim()) {
      messageParts.push(`Order Notes: ${customer.notes.trim()}`);
    }

    const messageText = messageParts.join('\n');
    const whatsappUrl = `https://wa.me/${FOUNDATION_INFO.whatsappNumber}?text=${encodeURIComponent(
      messageText
    )}`;

    void saveShopOrder({
      customerName: customer.name.trim(),
      customerPhone: customer.phone.trim(),
      customerAddress: customer.address.trim(),
      notes: customer.notes.trim() || undefined,
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
      })),
      grandTotal,
    });

    const a = document.createElement('a');
    a.href = whatsappUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setOrderSummary({
      whatsappUrl,
      messageText,
      orderTotal: grandTotal,
      customerName: customer.name.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#231C19]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart and WhatsApp Checkout"
      onClick={closeDrawer}
    >
      <div
        className="w-full max-w-md bg-[#F6F3EF] h-full flex flex-col shadow-2xl border-l border-[#E7E0D8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-white border-b border-[#E7E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E8684E]" aria-hidden="true" />
            <h2 className="font-hd text-xl font-bold text-[#231C19]">Your Artisan Cart</h2>
            <span className="text-xs font-semibold text-[#6B605A] tabular-nums">
              ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B605A] hover:bg-[#F6F3EF] hover:text-[#231C19] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {orderSummary && (
            <div
              className="rounded-[20px] border border-[#2F8F5B]/40 bg-[#E3F1E8] p-4 space-y-3"
              role="status"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-[#1E6A41] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm text-[#1E6A41]">
                  <p className="font-bold">
                    WhatsApp Order Ready, {orderSummary.customerName}!
                  </p>
                  <p className="mt-1 text-xs leading-relaxed">
                    Your order summary for{' '}
                    <span className="font-semibold tabular-nums">
                      {formatINR(orderSummary.orderTotal)}
                    </span>{' '}
                    has been prepared for WhatsApp. Send the pre-filled message to confirm delivery
                    with our artisan collective coordinator.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={orderSummary.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-base btn-green !py-2 !px-4 !text-xs"
                >
                  Open WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(orderSummary.messageText);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    } catch {
                      // ignore clipboard error
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#231C19]/30 bg-white hover:bg-[#F6F3EF] text-[#231C19] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2F8F5B]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Order Text
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setOrderSummary(null);
                    setCustomer({ name: '', phone: '', address: '', notes: '' });
                    setErrors({});
                  }}
                  className="text-xs font-semibold text-[#6B605A] hover:text-[#B8432D] underline ml-auto cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#FCE9E3] flex items-center justify-center text-[#E8684E]">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="font-hd text-xl font-bold text-[#231C19]">
                Your cart is currently empty
              </p>
              <p className="text-sm text-[#6B605A] max-w-xs mx-auto">
                Explore handcrafted textiles, heritage lamps, pure honey, and organic millets
                supporting rural livelihoods.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="mt-2 btn-base btn-fill !py-2.5 !px-6 !text-sm"
              >
                Browse Artisan Products
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-[#E7E0D8] bg-white rounded-[20px] border border-[#E7E0D8] px-4">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 flex gap-3.5">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F6F3EF] shrink-0">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-hd text-sm font-bold text-[#231C19] leading-snug">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#6B605A] hover:text-[#E8684E] p-1 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6B605A] mt-0.5 tabular-nums">
                        {formatINR(product.price)} each
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E7E0D8] rounded-full bg-[#F6F3EF]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-8 h-7 flex items-center justify-center text-[#6B605A] hover:text-[#231C19] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-[#231C19] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="w-8 h-7 flex items-center justify-center text-[#6B605A] hover:text-[#231C19] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-hd text-sm font-bold text-[#231C19] tabular-nums">
                          {formatINR(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="bg-white border border-[#E7E0D8] rounded-[20px] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#6B605A] uppercase tracking-wider">
                    Grand Total
                  </p>
                  <p className="text-xs text-[#6B605A] mt-0.5">
                    100% supports artisan &amp; SHG livelihoods
                  </p>
                </div>
                <span className="font-hd text-2xl font-bold text-[#231C19] tabular-nums">
                  {formatINR(grandTotal)}
                </span>
              </div>

              <form
                id="whatsapp-checkout-form"
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4 bg-white border border-[#E7E0D8] rounded-[20px] p-5"
              >
                <div>
                  <h3 className="font-hd text-sm font-bold uppercase tracking-wider text-[#231C19]">
                    Delivery Details
                  </h3>
                  <p className="text-xs text-[#6B605A] mt-1">
                    Complete your details below to send your order directly via WhatsApp.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="wa-customer-name"
                    className="block text-xs font-semibold text-[#231C19] mb-1.5"
                  >
                    Customer Name <span className="text-[#E8684E]">*</span>
                  </label>
                  <input
                    id="wa-customer-name"
                    type="text"
                    required
                    value={customer.name}
                    onChange={(e) => {
                      setCustomer({ ...customer, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: undefined });
                    }}
                    placeholder="e.g. Priya Sharma"
                    className={`w-full px-4 py-2.5 text-sm rounded-full border bg-[#F6F3EF]/60 text-[#231C19] transition-colors ${
                      errors.name ? 'border-[#E8684E]' : 'border-[#E7E0D8] focus:border-[#2F8F5B]'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#B8432D]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="wa-customer-phone"
                    className="block text-xs font-semibold text-[#231C19] mb-1.5"
                  >
                    Phone Number (WhatsApp) <span className="text-[#E8684E]">*</span>
                  </label>
                  <input
                    id="wa-customer-phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => {
                      setCustomer({ ...customer, phone: e.target.value });
                      if (errors.phone) setErrors({ ...errors, phone: undefined });
                    }}
                    placeholder="e.g. 98765 43210"
                    className={`w-full px-4 py-2.5 text-sm rounded-full border bg-[#F6F3EF]/60 text-[#231C19] transition-colors tabular-nums ${
                      errors.phone ? 'border-[#E8684E]' : 'border-[#E7E0D8] focus:border-[#2F8F5B]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#B8432D]">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="wa-customer-address"
                    className="block text-xs font-semibold text-[#231C19] mb-1.5"
                  >
                    Delivery Address &amp; Pin Code <span className="text-[#E8684E]">*</span>
                  </label>
                  <textarea
                    id="wa-customer-address"
                    rows={3}
                    required
                    value={customer.address}
                    onChange={(e) => {
                      setCustomer({ ...customer, address: e.target.value });
                      if (errors.address) setErrors({ ...errors, address: undefined });
                    }}
                    placeholder="House/Flat No., Street, City, State – 110003"
                    className={`w-full px-4 py-2.5 text-sm rounded-2xl border bg-[#F6F3EF]/60 text-[#231C19] transition-colors resize-none ${
                      errors.address ? 'border-[#E8684E]' : 'border-[#E7E0D8] focus:border-[#2F8F5B]'
                    }`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-[#B8432D]">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="wa-customer-notes"
                    className="block text-xs font-semibold text-[#231C19] mb-1.5"
                  >
                    Order Notes <span className="font-normal text-[#6B605A]">(Optional)</span>
                  </label>
                  <input
                    id="wa-customer-notes"
                    type="text"
                    value={customer.notes}
                    onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                    placeholder="Gift wrap request or preferred delivery timing"
                    className="w-full px-4 py-2.5 text-sm rounded-full border border-[#E7E0D8] bg-[#F6F3EF]/60 text-[#231C19] focus:border-[#2F8F5B] transition-colors"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E7E0D8] bg-white">
            <button
              type="submit"
              form="whatsapp-checkout-form"
              className="btn-base btn-green w-full !py-3.5"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              Order via WhatsApp ({formatINR(grandTotal)})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
