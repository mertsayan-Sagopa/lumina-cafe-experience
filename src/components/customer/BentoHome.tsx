"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Coffee,
  Gift,
  Instagram,
  MapPin,
  Music2,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import {
  getDemoOrder,
  getLiveOrder,
  getSharedCart,
  subscribeRealtime,
} from "@/lib/realtime-store";
import { LiveOrderStatus, SharedCartItem, Venue } from "@/lib/types";
import FlavorWheelModal from "./FlavorWheelModal";
import LiveOrderBanner from "./LiveOrderBanner";
import RatingShieldModal from "./RatingShieldModal";
import SharedCartSheet from "./SharedCartSheet";
import TableActionsMenu from "./TableActionsMenu";
import WaiterCallSheet from "./WaiterCallSheet";

interface BentoHomeProps {
  venue: Venue;
  tableNumber: number;
  tableSlug: string;
}

export default function BentoHome({
  venue,
  tableNumber,
  tableSlug,
}: BentoHomeProps) {
  const [tableMenuOpen, setTableMenuOpen] = useState(false);
  const [waiterSheetOpen, setWaiterSheetOpen] = useState(false);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [remainingBill, setRemainingBill] = useState<number>(1095);
  const [sharedCart, setSharedCart] = useState<SharedCartItem[]>([]);
  const [liveOrder, setLiveOrder] = useState<LiveOrderStatus | null>(null);

  const syncAll = useCallback(() => {
    const order = getDemoOrder(venue.id, tableNumber);
    const total = Math.max(
      0,
      order.items.filter((i) => !i.is_paid).reduce((s, i) => s + i.price, 0)
    );
    setRemainingBill(total);
    setSharedCart(getSharedCart(venue.id, tableNumber));
    setLiveOrder(getLiveOrder(venue.id, tableNumber));
  }, [venue.id, tableNumber]);

  useEffect(() => {
    syncAll();
    return subscribeRealtime(syncAll);
  }, [syncAll]);

  const cartCount = sharedCart.reduce((acc, item) => acc + item.qty, 0);
  const basePath = `/${venue.slug}/${tableSlug}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${venue.name} ${venue.address}`
  )}`;

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col justify-between bg-[var(--bg-base)] px-4 pb-8 pt-5 transition-colors duration-300">
      <div>
        {/* Header: Centered Venue Logo + Compact Masa 12 Badge */}
        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative z-20 mb-6 grid grid-cols-3 items-center"
        >
          <div />

          {/* Center: Venue Logo & Serif Brand Name */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-sm">
              <Coffee className="h-5 w-5" />
            </div>
            <h1 className="font-serif-display mt-1.5 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {venue.name}
            </h1>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Roastery &amp; Bistro
            </p>
          </div>

          {/* Right: Compact Prominent Masa 12 Pill */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                triggerHaptic("light");
                setTableMenuOpen(true);
              }}
              className="relative flex items-center gap-1 rounded-full bg-[var(--brand-primary)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-inverse)] shadow-sm ring-1 ring-[var(--brand-accent)]/40"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              <span>Masa {tableNumber}</span>
              <ChevronDown className="h-3 w-3 opacity-80" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--brand-accent)] px-1 text-[9px] font-bold text-white shadow">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </motion.header>

        {/* Live Order Status Banner (if active) */}
        <LiveOrderBanner order={liveOrder} />

        {/* Clean Menu-Focused Hero Card (Still Image, No Motion) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link
            href={`${basePath}/menu`}
            onClick={() => triggerHaptic("medium")}
            className="group relative block h-64 overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-[var(--shadow-card)]"
          >
            <img
              src="/images/products/latte-3d.jpg"
              alt="Lumina 3D Menü"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1f1510]/90 via-[#1f1510]/30 to-transparent" />

            <div className="relative flex h-full flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-medium text-[#f7f3ec] backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-[#e5d4b8]" />
                  360° 3D Menü
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <div>
                <div className="mb-1 flex items-center gap-2 text-xs text-[#e8dfd3]">
                  <UtensilsCrossed className="h-3.5 w-3.5 text-[#d6c3a5]" />
                  <span>Önerilen İmza Ürünler · Tüm Kategoriler</span>
                </div>
                <h2 className="font-serif-display text-2xl font-semibold tracking-tight text-white">
                  Menüyü Keşfet
                </h2>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Compact Single-Row Action Bar: Lezzet Çarkı, Hediye Çeki, Bizi Puanla */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setWheelOpen(true);
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-3 text-center shadow-sm"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-accent)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-primary)]">
              Lezzet Çarkı
            </span>
          </button>

          <Link
            href={`${basePath}/hediye-ceki`}
            onClick={() => triggerHaptic("light")}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-3 text-center shadow-sm"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--brand-accent)]">
              <Gift className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-primary)]">
              Hediye Çeki
            </span>
          </Link>

          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setRatingModalOpen(true);
            }}
            className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-3 text-center shadow-sm"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--brand-accent)]">
              <Star className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-primary)]">
              Bizi Puanla
            </span>
          </button>
        </div>
      </div>

      {/* Bottom Compact Mini Social & Location Icons */}
      <footer className="mt-8 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-3">
          <a
            href={venue.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic("light")}
            aria-label="Instagram"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
          >
            <Instagram className="h-4 w-4 text-[var(--brand-accent)]" />
          </a>
          <a
            href={venue.tiktok_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic("light")}
            aria-label="TikTok"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
          >
            <Music2 className="h-4 w-4 text-[var(--brand-accent)]" />
          </a>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic("light")}
            aria-label="Konum"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
          >
            <MapPin className="h-4 w-4 text-[var(--brand-accent)]" />
          </a>
        </div>
        <p className="text-center text-[10px] text-[var(--text-muted)]">
          Garson, Hesap ve Sepet için sağ üstteki Masa {tableNumber} rozetine dokunun
        </p>
      </footer>

      {/* Masa 12 Aksiyon Menüsü */}
      <TableActionsMenu
        venue={venue}
        tableNumber={tableNumber}
        tableSlug={tableSlug}
        remainingBill={remainingBill}
        cartCount={cartCount}
        open={tableMenuOpen}
        onClose={() => setTableMenuOpen(false)}
        onOpenWaiter={() => setWaiterSheetOpen(true)}
        onOpenCart={() => setCartSheetOpen(true)}
      />

      <SharedCartSheet
        venueId={venue.id}
        tableNumber={tableNumber}
        items={sharedCart}
        open={cartSheetOpen}
        onClose={() => setCartSheetOpen(false)}
        onOrderSubmitted={syncAll}
      />

      <WaiterCallSheet
        venueId={venue.id}
        tableNumber={tableNumber}
        open={waiterSheetOpen}
        onClose={() => setWaiterSheetOpen(false)}
      />

      <RatingShieldModal
        venue={venue}
        tableNumber={tableNumber}
        open={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
      />

      <FlavorWheelModal
        open={wheelOpen}
        onClose={() => setWheelOpen(false)}
      />
    </div>
  );
}
