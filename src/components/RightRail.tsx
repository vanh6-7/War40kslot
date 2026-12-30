import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHARM_MAP, RARITY_META } from '../data/charms';
import { maskDeityNamesInText } from '../data/deities';
import { DeathwatchSoftWarnings } from '../data/deathwatchQuests';
import { TRAITS } from '../data/traits';
import {
  BEAST_DEITY_MAX_LEVEL,
  BEAST_MAX_BASE_LEVEL,
  BEAST_XP_PER_LEVEL,
  formatMoney,
  getBeastDisplayName,
  getBeastIconKey,
  getEffectiveHpCost,
  getMaxEnergyForCharm,
  getTidalReleaseMultiplier,
  isBeastCharmId,
} from '../engine/slotEngine';
import { audioEngine } from '../engine/audio';
import { BeastId, BeastState, ChaosRunState, ComputedStats, OwnedCharm, ShopSlot, TraitId } from '../types/game';
import { HologramAnchor, HologramTone } from './HologramPopover';
import { CharmPixelAvatar } from './PixelAvatars';
import { ReadableDescription } from './ReadableText';
import { ArmoryCrateFrame, RelicsCaseFrame } from './PanelFrames';
import {
  RelicPurchaseBurst,
  RelicPurchaseFxOverlay,
  RelicSellBurst,
} from './RelicPurchaseFxOverlay';
import {
  Lock,
  Unlock,
  RefreshCw,
  Zap,
  Trash2,
  Sparkles,
  PackageOpen,
  Check,
  Heart,
  LayoutGrid,
  List,
  AlertTriangle,
  Target,
} from 'lucide-react';

interface RightRailProps {
  ownedCharms: OwnedCharm[];
  maxSlots: number;
  shopSlots: ShopSlot[];
  shopLocked: boolean;
  tickets: number;
  coins: number;
  hp: number;
  rerollCost: number;
  deadline: number;
  stats: ComputedStats;
  beastState?: BeastState;
  chaosState?: ChaosRunState;
  beastChompSeq?: number;
  beastChompXp?: number;
  beastChompAccentHex?: string;
  beastIdleCryFx?: { seq: number; text: string; accentHex: string } | null;
  discoveredCharmIds?: string[];
  awakenedDeityIds?: string[];
  pinnedShopTraits?: TraitId[];
  disabled: boolean;
  onBuyCharm: (slotUid: string) => void;
  onSellCharm: (ownedUid: string) => void;
  onRerollShop: () => void;
  onToggleLockShop: () => void;
  shopRollSeq?: number;
  shopRollHighlightUids?: string[];
  redButtonPulseSeq?: number;
  redButtonPulseUids?: string[];
  deathwatchWarnings?: DeathwatchSoftWarnings;
}

export function getSellRefund(
  charmId: string,
  deadline: number,
  sellRefundBonus: number,
): { tickets: number; coins: number } {
  const def = CHARM_MAP[charmId];
  if (!def) return { tickets: 0, coins: 0 };
  if (def.cost <= 0) {
    // Bùa mua 100% bằng Máu: hoàn 0 Ticket để tránh lỗi đổi Máu lấy Ticket vô hạn (hoàn 60% Xu)
    const hpBase = Math.max(4, Math.round((def.hpCost ?? 6) * 0.65));
    const coins = Math.round(hpBase * (3 + deadline * deadline * 2) * (1 + sellRefundBonus) * 0.6);
    return { tickets: 0, coins };
  }
  const tickets = Math.max(0, def.cost - 1);
  const coinBase = def.cost + Math.round((def.hpCost ?? 0) * 0.4);
  const coins = Math.round(coinBase * (3 + deadline * deadline * 2) * (1 + sellRefundBonus) * 0.6);
  return { tickets, coins };
}

function rarityToHoloTone(rarity: string): HologramTone {
  if (rarity === 'legendary') return 'amber';
  if (rarity === 'epic') return 'magenta';
  if (rarity === 'rare') return 'cyan';
  if (rarity === 'uncommon') return 'emerald';
  return 'cyan';
}

export const RightRail: React.FC<RightRailProps> = React.memo(({
  ownedCharms,
  maxSlots,
  shopSlots,
  shopLocked,
  tickets,
  coins,
  hp,
  rerollCost,
  deadline,
  stats,
  beastState,
  chaosState,
  beastChompSeq = 0,
  beastChompXp = 0,
  beastChompAccentHex,
  beastIdleCryFx = null,
  discoveredCharmIds = [],
  awakenedDeityIds = [],
  pinnedShopTraits = [],
  disabled,
  onBuyCharm,
  onSellCharm,
  onRerollShop,
  onToggleLockShop,
  shopRollSeq = 0,
  shopRollHighlightUids = [],
  redButtonPulseSeq = 0,
  redButtonPulseUids = [],
  deathwatchWarnings,
}) => {
  const [rackView, setRackView] = useState<'list' | 'grid'>('list');
  const asideRef = useRef<HTMLElement | null>(null);
  const rackScrollRef = useRef<HTMLDivElement | null>(null);
  const purchaseSeqRef = useRef(0);
  const sellSeqRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const prevOwnedUidsRef = useRef<Set<string> | null>(null);
  const prevShopSigRef = useRef<string | null>(null);
  const [purchaseBursts, setPurchaseBursts] = useState<RelicPurchaseBurst[]>([]);
  const [sellBursts, setSellBursts] = useState<RelicSellBurst[]>([]);
  const [rerollAnimSeq, setRerollAnimSeq] = useState(0);
  const [recentSoldSlots, setRecentSoldSlots] = useState<
    Record<string, { colorHex: string; label: string }>
  >({});
  const [recentEquippedUids, setRecentEquippedUids] = useState<Record<string, number>>({});
  const [rackPulseSeq, setRackPulseSeq] = useState(0);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Detect any Armory refresh (click, keyboard D, or new campaign) via slot UID signature
  const shopUidSig = useMemo(() => shopSlots.map((s) => s.uid).join('|'), [shopSlots]);
  useEffect(() => {
    if (prevShopSigRef.current === null) {
      prevShopSigRef.current = shopUidSig;
      return;
    }
    if (shopUidSig && shopUidSig !== prevShopSigRef.current) {
      prevShopSigRef.current = shopUidSig;
      setRerollAnimSeq((s) => s + 1);
    }
  }, [shopUidSig]);

  // Detect newly equipped Relics so they animate in with a golden consecration sweep
  useEffect(() => {
    const currentSet = new Set(ownedCharms.map((c) => c.uid));
    if (prevOwnedUidsRef.current === null) {
      prevOwnedUidsRef.current = currentSet;
      return;
    }
    const added: string[] = [];
    for (const c of ownedCharms) {
      if (!prevOwnedUidsRef.current.has(c.uid)) {
        added.push(c.uid);
      }
    }
    prevOwnedUidsRef.current = currentSet;

    if (added.length > 0 && added.length <= 2) {
      const seq = Date.now();
      setRecentEquippedUids((prev) => {
        const next = { ...prev };
        for (const uid of added) next[uid] = seq;
        return next;
      });
      setRackPulseSeq((s) => s + 1);
      // Scroll rack to show the freshly equipped Relic
      window.requestAnimationFrame(() => {
        const el = rackScrollRef.current;
        if (el && el.scrollHeight > el.clientHeight + 8) {
          el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        }
      });
      const tId = window.setTimeout(() => {
        setRecentEquippedUids((prev) => {
          const next = { ...prev };
          for (const uid of added) {
            if (next[uid] === seq) delete next[uid];
          }
          return next;
        });
      }, 950);
      timersRef.current.push(tId);
    }
  }, [ownedCharms]);

  const handleBuyWithFx = (
    slotUid: string,
    charmId: string,
    effectiveHpCost: number,
    cardEl: HTMLElement | null
  ) => {
    const def = CHARM_MAP[charmId];
    const asideEl = asideRef.current;
    if (def && asideEl) {
      const rarityMeta = RARITY_META[def.rarity];
      const asideRect = asideEl.getBoundingClientRect();
      const scale =
        asideEl.offsetWidth > 0 ? asideRect.width / asideEl.offsetWidth : 1;

      let fromX = asideEl.offsetWidth * 0.5;
      let fromY = asideEl.offsetHeight * 0.68;
      if (cardEl) {
        const r = cardEl.getBoundingClientRect();
        fromX = (r.left + Math.min(r.width * 0.28, 56) - asideRect.left) / scale;
        fromY = (r.top + r.height * 0.5 - asideRect.top) / scale;
      }

      let toX = asideEl.offsetWidth * 0.5;
      let toY = def.consumable ? Math.max(48, fromY - 82) : asideEl.offsetHeight * 0.24;
      if (!def.consumable && rackScrollRef.current) {
        const rackRect = rackScrollRef.current.getBoundingClientRect();
        toX = (rackRect.left + rackRect.width * 0.5 - asideRect.left) / scale;
        const fillBias = Math.min(0.84, 0.24 + ownedCharms.length * 0.14);
        toY = (rackRect.top + rackRect.height * fillBias - asideRect.top) / scale;
      }

      const costParts: string[] = [];
      if (def.cost > 0) costParts.push(`-${def.cost} Ấn`);
      if (effectiveHpCost > 0) costParts.push(`-${effectiveHpCost} HP`);
      const costLabel = costParts.join(' · ');

      const id = (purchaseSeqRef.current += 1);
      const burst: RelicPurchaseBurst = {
        id,
        charmName: def.name,
        iconKey: def.iconKey,
        rarity: def.rarity,
        accentHex: def.isBeast ? '#A3E635' : rarityMeta.colorHex,
        fromX,
        fromY,
        toX,
        toY,
        consumable: Boolean(def.consumable),
        isBeast: Boolean(def.isBeast),
        isBloodPact: effectiveHpCost > 0,
        costLabel,
      };
      setPurchaseBursts((prev) => [...prev.slice(-5), burst]);
      setRecentSoldSlots((prev) => ({
        ...prev,
        [slotUid]: {
          colorHex: burst.accentHex,
          label: def.consumable ? 'ĐÃ KÍCH HOẠT' : 'ĐÃ TRƯNG DỤNG',
        },
      }));

      const tBurst = window.setTimeout(() => {
        setPurchaseBursts((prev) => prev.filter((item) => item.id !== id));
      }, 980);
      const tSold = window.setTimeout(() => {
        setRecentSoldSlots((prev) => {
          if (!prev[slotUid]) return prev;
          const next = { ...prev };
          delete next[slotUid];
          return next;
        });
      }, 900);
      timersRef.current.push(tBurst, tSold);
    }

    onBuyCharm(slotUid);
  };

  const handleSellWithFx = (
    ownedUid: string,
    charmId: string,
    refund: { tickets: number; coins: number },
    cardEl: HTMLElement | null
  ) => {
    const def = CHARM_MAP[charmId];
    const asideEl = asideRef.current;
    if (asideEl) {
      const rarityMeta = def ? RARITY_META[def.rarity] : null;
      const asideRect = asideEl.getBoundingClientRect();
      const scale =
        asideEl.offsetWidth > 0 ? asideRect.width / asideEl.offsetWidth : 1;

      let fromX = asideEl.offsetWidth * 0.5;
      let fromY = asideEl.offsetHeight * 0.22;
      if (cardEl) {
        const r = cardEl.getBoundingClientRect();
        fromX = (r.left + r.width * 0.5 - asideRect.left) / scale;
        fromY = (r.top + r.height * 0.5 - asideRect.top) / scale;
      }

      const refundLabel =
        refund.tickets > 0
          ? `+${refund.tickets} Ấn · +${formatMoney(refund.coins)} Φ`
          : `+${formatMoney(refund.coins)} Φ`;

      const id = (sellSeqRef.current += 1);
      const burst: RelicSellBurst = {
        id,
        accentHex: def?.isBeast ? '#A3E635' : (rarityMeta?.colorHex ?? '#FBBF24'),
        fromX,
        fromY,
        refundCoins: refund.coins,
        refundTickets: refund.tickets,
        refundLabel,
      };
      setSellBursts((prev) => [...prev.slice(-5), burst]);
      const tSell = window.setTimeout(() => {
        setSellBursts((prev) => prev.filter((item) => item.id !== id));
      }, 880);
      timersRef.current.push(tSell);
    }

    onSellCharm(ownedUid);
  };

  const rollHighlightSet = useMemo(
    () => new Set(shopRollHighlightUids),
    [shopRollHighlightUids]
  );
  const canReroll = !disabled && coins >= rerollCost;
  const slotsFull = ownedCharms.length >= maxSlots;
  const ownedCharmCounts: Record<string, number> = {};
  let ownsAnyBeast = Boolean(beastState?.beastId);
  for (const oc of ownedCharms) {
    ownedCharmCounts[oc.charmId] = (ownedCharmCounts[oc.charmId] || 0) + 1;
    if (isBeastCharmId(oc.charmId)) ownsAnyBeast = true;
  }
  const seenEquippedIds = new Set<string>();
  const discoveredCharmSet = useMemo(
    () => new Set([...discoveredCharmIds, ...ownedCharms.map((c) => c.charmId)]),
    [discoveredCharmIds, ownedCharms]
  );
  const awakenedDeitySet = useMemo(
    () => new Set(awakenedDeityIds),
    [awakenedDeityIds]
  );
  const pinnedShopTraitSet = useMemo(
    () => new Set(pinnedShopTraits),
    [pinnedShopTraits]
  );

  // Map current trait count for instant Shop Synergy Hologram previews
  const traitStateMap = new Map(stats.activeTraits.map((t) => [t.trait.id, t]));

  const renderTraitSynergyPreview = (traitIds: TraitId[], isDuplicate: boolean) => {
    if (traitIds.length === 0) return null;
    return (
      <div className="space-y-1 border-t border-amber-500/20 pt-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
          Cộng hưởng Binh Chủng
        </div>
        {traitIds.map((tId) => {
          const def = TRAITS[tId];
          const cur = traitStateMap.get(tId);
          const curCount = cur?.count ?? 0;
          const nextCount = isDuplicate ? curCount : curCount + 1;
          const willUnlockTier =
            !isDuplicate &&
            def.breakpoints.some(
              (bp) =>
                (!bp.capstone || stats.unlockedDeities.includes(tId)) &&
                curCount < bp.count &&
                nextCount >= bp.count
            );
          const nextBp =
            def.breakpoints.find((bp) => nextCount <= bp.count) ??
            def.breakpoints[def.breakpoints.length - 1];

          return (
            <div
              key={tId}
              className={`rounded px-2 py-1 text-[11px] border ${
                willUnlockTier
                  ? 'border-emerald-400/55 bg-emerald-950/45 text-emerald-100'
                  : 'border-white/10 bg-black/30 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold" style={{ color: def.accentHex }}>
                  {def.name}
                  {def.unique ? ' ★' : ''}
                </span>
                <span className="font-mono-num text-[10px] font-bold">
                  {isDuplicate ? (
                    <span className="text-amber-300">{curCount} (trùng tên)</span>
                  ) : (
                    <>
                      <span className="text-slate-400">{curCount}</span>
                      <span className="mx-1 text-cyan-300">→</span>
                      <span className={willUnlockTier ? 'text-emerald-300' : 'text-white'}>
                        {nextCount}
                      </span>
                      {willUnlockTier && (
                        <span className="ml-1 text-amber-300">★ KÍCH MỐC</span>
                      )}
                    </>
                  )}
                </span>
              </div>
              {nextBp && (
                <div className="mt-0.5 text-[10px] text-slate-400 leading-snug">
                  ({nextBp.count}) {maskDeityNamesInText(nextBp.summary, awakenedDeitySet)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <aside ref={asideRef} className="relative flex h-full flex-col gap-2.5 overflow-visible">
      <RelicPurchaseFxOverlay bursts={purchaseBursts} sellBursts={sellBursts} />
      {/* ── Equipped Relics Rack ── */}
      <section className="frame-relics-case relative flex min-h-0 flex-[0.95] flex-col p-3">
        <RelicsCaseFrame />
        {rackPulseSeq > 0 && (
          <div
            key={`rack-glow-${rackPulseSeq}`}
            aria-hidden="true"
            className="animate-relic-rack-pulse pointer-events-none absolute inset-0 z-[3] rounded-[inherit]"
          />
        )}
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="font-display text-sm font-bold text-amber-100 tracking-wide truncate">
              Thánh Tích Trang Bị
            </h2>
            <span
              key={`rack-cnt-${rackPulseSeq}`}
              className={`font-mono-num text-xs text-amber-300 shrink-0 ${
                rackPulseSeq > 0 ? 'animate-win-pop text-amber-200' : ''
              }`}
            >
              {ownedCharms.length}/{maxSlots}
            </span>
          </div>

          <button
            type="button"
            onMouseEnter={() => audioEngine.playUiHover()}
            onClick={() => {
              audioEngine.playUiClick();
              setRackView((v) => (v === 'list' ? 'grid' : 'list'));
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              rackView === 'grid'
                ? 'border-amber-400/60 bg-amber-950/55 text-amber-200'
                : 'border-stone-700 bg-[#1A1410] text-stone-300 hover:border-amber-400/45 hover:text-amber-100'
            }`}
            title={
              rackView === 'grid'
                ? 'Chuyển sang chế độ Danh sách chi tiết'
                : 'Chuyển sang chế độ Lưới gọn 4 cột (nhìn trọn tới 17+ Thánh Tích)'
            }
          >
            {rackView === 'grid' ? (
              <>
                <List className="h-3 w-3" />
                <span>Danh sách</span>
              </>
            ) : (
              <>
                <LayoutGrid className="h-3 w-3" />
                <span>Lưới 4 cột</span>
              </>
            )}
          </button>
        </div>

        <div
          ref={rackScrollRef}
          data-relics-rack
          className={`vault-scroll flex-1 overflow-y-auto pr-1 ${
            rackView === 'grid' && ownedCharms.length > 0
              ? 'grid grid-cols-4 auto-rows-max gap-1.5 content-start'
              : 'space-y-1.5'
          }`}
        >
          {ownedCharms.length === 0 ? (
            <div className="flex h-full min-h-[104px] flex-col items-center justify-center rounded-lg border border-dashed border-amber-500/20 bg-[#100C09] px-4 text-center">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/25 bg-[#1B140F] text-amber-400/75">
                <PackageOpen className="h-4 w-4" />
              </div>
              <p className="text-xs font-medium text-stone-300">Kệ Thánh Tích đang trống</p>
              <p className="mt-1 text-[11px] text-stone-500">
                Trưng dụng Thánh Tích ở Kho Quân Nhu bên dưới để trang bị.
              </p>
            </div>
          ) : (
            ownedCharms.map((owned) => {
              const def = CHARM_MAP[owned.charmId];
              if (!def) return null;
              const isDuplicateCopy = seenEquippedIds.has(owned.charmId);
              seenEquippedIds.add(owned.charmId);
              const rarityMeta = RARITY_META[def.rarity];
              const maxEnergy = getMaxEnergyForCharm(
                owned.charmId,
                stats.redButtonBonusCharges,
              );
              const refund = getSellRefund(
                owned.charmId,
                deadline,
                stats.sellRefundBonus,
              );

              const isActiveBeast =
                Boolean(def.isBeast) && beastState?.beastId === owned.charmId;
              const effectiveIconKey = isActiveBeast
                ? getBeastIconKey(beastState, owned.charmId as BeastId)
                : def.iconKey;
              const effectiveName = isActiveBeast
                ? getBeastDisplayName(beastState, owned.charmId as BeastId)
                : def.name;
              const beastCapLevel = stats.beastDeityUncapped
                ? BEAST_DEITY_MAX_LEVEL
                : BEAST_MAX_BASE_LEVEL;
              const beastMaxed =
                isActiveBeast && beastState!.level >= beastCapLevel;
              const beastXpPct = isActiveBeast
                ? beastMaxed
                  ? 100
                  : Math.min(100, Math.round((beastState!.xp / BEAST_XP_PER_LEVEL) * 100))
                : 0;

              const equippedHolo = (
                <div className="space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2.5 border-b border-white/15 pb-1.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CharmPixelAvatar
                        iconKey={effectiveIconKey}
                        rarity={def.rarity}
                        sizeClass="h-10 w-10"
                      />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-white leading-tight">
                          {effectiveName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px]">
                          <span className="font-bold" style={{ color: rarityMeta.colorHex }}>
                            {rarityMeta.label}
                          </span>
                          {def.traits.map((t) => (
                            <React.Fragment key={t}>
                              <span className="text-slate-600">·</span>
                              <span style={{ color: TRAITS[t].accentHex }}>
                                {TRAITS[t].name}
                                {TRAITS[t].unique ? ' ★' : ''}
                              </span>
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                    {isActiveBeast && beastState ? (
                      <span className="rounded bg-lime-500/20 border border-lime-400/40 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-lime-200 shrink-0">
                        Lv.{beastState.level}/{beastCapLevel}
                      </span>
                    ) : owned.stacks > 0 ? (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-emerald-300 shrink-0">
                        +{owned.stacks} tích lũy
                      </span>
                    ) : null}
                  </div>

                  {isActiveBeast && beastState && (
                    <div className="rounded border border-emerald-500/35 bg-emerald-950/35 px-2.5 py-1.5 space-y-1 text-[10px] font-mono-num text-emerald-100">
                      <div className="flex items-center justify-between">
                        <span>
                          {beastState.evolved ? 'Đã Thăng Hoa ★' : 'Chưa thăng hoa (Cấp 10)'}
                        </span>
                        <span className="text-amber-300">
                          {beastMaxed
                            ? `MAX Cấp ${beastCapLevel}`
                            : `${beastState.xp}/${BEAST_XP_PER_LEVEL} XP`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/55">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-300 transition-all duration-300"
                          style={{ width: `${beastXpPct}%` }}
                        />
                      </div>
                      <div className="text-emerald-200">
                        Đang cộng:{' '}
                        <strong className="text-amber-300">
                          +{stats.beastBonusSymMult.toFixed(2)}× Ký hiệu
                        </strong>
                        {' · '}
                        <strong className="text-sky-300">
                          +{stats.beastBonusPatMult.toFixed(2)}× Đội hình
                        </strong>
                        {' · '}
                        <strong className="text-emerald-300">
                          +{stats.beastBonusLuck} Phúc Đức
                        </strong>
                      </div>
                      <div className="text-stone-300/90 text-[9.5px] leading-snug">
                        Mỗi ô nạp: +{stats.beastPerEatSymScale.toFixed(3)}× Ký hiệu, +
                        {stats.beastPerEatPatScale.toFixed(3)}× Đội hình · Mỗi cấp: +
                        {stats.beastPerLvSymScale.toFixed(2)}× Ký hiệu, +
                        {stats.beastPerLvPatScale.toFixed(2)}× Đội hình, +
                        {stats.beastPerLvLuckScale} Phúc Đức
                      </div>
                      <div className="text-amber-200/95 text-[9.5px]">
                        Nhả Throne khi nạp:{' '}
                        <strong className="text-amber-300">
                          {Number((stats.beastSpitPercent * 100).toFixed(1))}% giá trị ô ×{' '}
                          {(stats.beastSpitLevelMult * stats.beastSpitCoinsMult).toFixed(2)}×
                        </strong>{' '}
                        <span className="text-stone-400">(hệ số tăng theo cấp)</span>
                      </div>
                      <div className="text-stone-200">
                        Đã nạp: <strong className="text-emerald-300">{beastState.totalEaten}</strong> ô{' '}
                        <span className="text-stone-400">
                          (tích lũy {Math.min(stats.beastMaxEatStacks, beastState.eatStatStacks)}/{stats.beastMaxEatStacks})
                        </span>
                        {beastState.permanentCloverBonus > 0 && (
                          <span> · Cơ Giáo +{beastState.permanentCloverBonus} giá trị</span>
                        )}
                        {beastState.dragonForm === 'water' && (
                          <span className="text-sky-300">
                            {' '}· Lò Tụ Plasma: {formatMoney(beastState.tidalPool)} Φ ({beastState.tidalStacks} tầng ×
                            {getTidalReleaseMultiplier(beastState.tidalStacks).toFixed(2)})
                          </span>
                        )}
                        {stats.beastOvercapLevels > 0 && (
                          <span className="text-amber-300">
                            {' '}· Phá trần ×{stats.beastOvercapFinalMult.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {isActiveBeast && beastState ? (
                    <div className="space-y-1.5">
                      <ReadableDescription
                        compact
                        className="text-stone-200"
                        text={
                          (owned.charmId === 'beast_deer'
                            ? 'Trước khi tính thưởng, Thiên Sứ Cherub ăn Đạn Bolter, Ấn Thanh Tẩy và Bánh Răng Cơ Giáo lẻ (không thuộc đội hình nào).\nMỗi ô ăn sẽ nhả một phần Throne và cộng +3 XP.'
                            : owned.charmId === 'beast_cat'
                              ? 'Trước khi tính thưởng, Chiến Ngao Arbites ăn Sọ Cơ Giới, Hòm Thánh Tích và Lõi Plasma lẻ (không thuộc đội hình nào).\nMỗi ô ăn sẽ nhả một phần Throne và cộng +4 XP.'
                              : 'Trước khi tính thưởng, Cơ Long Đúc Lò ăn Đại Bàng Aquila và Ngôi Sao Hỗn Mang lẻ (không ăn khi rơi đủ 3 Ngôi Sao).\nMỗi ô ăn sẽ nhả một phần Throne và cộng +11 XP.') +
                          (!beastState.evolved
                            ? owned.charmId === 'beast_dragon'
                              ? '\nĐạt Cấp 10 (2.250 XP) để chọn 1 trong 3 dạng Cơ Long Nâng Cấp.'
                              : '\nĐạt Cấp 10 (2.250 XP) sẽ tự Thăng Hoa.'
                            : '')
                        }
                      />
                      {beastState.evolved && (
                        <div className="rounded border border-amber-300/40 bg-amber-950/35 px-2.5 py-2 space-y-1 text-amber-100">
                          <div className="text-[10.5px] font-bold text-amber-300">
                            Kỹ năng Thăng Hoa ★
                          </div>
                          {owned.charmId === 'beast_deer' && (
                            <ReadableDescription
                              compact
                              className="text-[10.5px]"
                              text={'Cứ mỗi 3 ô Quân Nhu ăn được sẽ hồi +1 Sinh Lực.\nNếu đầy máu, tự đổi thành +1 Giáp hoặc +1 giá trị gốc vĩnh viễn cho Bánh Răng Cơ Giáo.'}
                            />
                          )}
                          {owned.charmId === 'beast_cat' && (
                            <ReadableDescription
                              compact
                              className="text-[10.5px]"
                              text={'Cứ mỗi 4 ô Thánh Vật ăn được sẽ thưởng +1 Lệnh Ấn.\nNếu đang bật Thuế Thập Phân hoặc Tòa Dị Giáo Đen, đổi sang tặng Điểm Cống Phẩm hoặc Lệnh Đen theo Binh Chủng mốc cao hơn.'}
                            />
                          )}
                          {owned.charmId === 'beast_dragon' && beastState.dragonForm === 'water' && (
                            <ReadableDescription
                              compact
                              className="text-[10.5px]"
                              text={'Khi ăn Ngôi Sao Hỗn Mang: biến ô đó thành ký hiệu giống ô kế bên.\nKhi ăn Aquila: tích thêm +1 tầng Plasma.\nMỗi lượt thường cất 30% thưởng vào Lò Tụ Plasma (miễn thuế và không mất khi rơi 3 Ngôi Sao).\nLượt cuối Đợt xả toàn bộ theo tầng (0 tầng ×0.65 · 1 tầng ×0.85 · 2 tầng ×1.00 · 3 tầng ×1.12 · +0.055× mỗi tầng thêm, tối đa ×1.40).'}
                            />
                          )}
                          {owned.charmId === 'beast_dragon' && beastState.dragonForm === 'ice' && (
                            <ReadableDescription
                              compact
                              className="text-[10.5px]"
                              text={'Sau khi ăn Aquila hoặc Ngôi Sao Hỗn Mang: đóng băng tối đa 1 ô ký hiệu mới có tỉ lệ xuất hiện cao nhất.\nGiữ tối đa 2 ô đóng băng sang lượt kế tiếp (tích tới 5 tầng, +25%×tầng và +15% lan ô kề bên).'}
                            />
                          )}
                          {owned.charmId === 'beast_dragon' && beastState.dragonForm === 'fire' && (
                            <ReadableDescription
                              compact
                              className="text-[10.5px]"
                              text={'Khi ăn Ngôi Sao Hỗn Mang: đốt 2 Sinh Lực và biến ô đó thành Aquila Rực Lửa.\nKhi ăn Aquila: thiêu cháy 1 ô giá trị thấp nhất thành Aquila Rực Lửa.\nAquila Rực Lửa ghép chung với Aquila thường, cộng +24% giá trị đội hình mỗi ô rực lửa và giảm 75% Throne mất khi rơi 3 Ngôi Sao Hỗn Mang.'}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <ReadableDescription text={def.description} compact className="text-stone-200" />
                  )}

                  {def.redButton && (
                    <div className="rounded bg-red-950/55 border border-red-400/35 px-2.5 py-1.5 space-y-1 text-[11px]">
                      <div className="flex items-center justify-between text-red-200 font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <Zap className="h-3.5 w-3.5 text-red-400" />
                          Kỹ năng Nút Khai Hỏa
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {owned.energy}/{maxEnergy} Năng lượng
                        </span>
                      </div>
                      <ReadableDescription
                        text={def.redButton.effectText}
                        compact
                        className="text-[10.5px] text-red-100/95"
                      />
                    </div>
                  )}

                  {isDuplicateCopy && (
                    <div className="rounded bg-amber-950/50 border border-amber-400/35 px-2 py-1 text-[10px] text-amber-200">
                      Bản sao trùng tên: vẫn cộng đầy đủ chỉ số riêng nhưng chỉ tính 1 lần cho mốc Binh Chủng.
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/10 pt-1.5 text-[10px] font-mono-num text-stone-300">
                    <span>Thanh lý thu hồi:</span>
                    <span className="font-bold text-amber-300">
                      {refund.tickets > 0 ? `+${refund.tickets} Lệnh Ấn · ` : ''}
                      +{formatMoney(refund.coins)} Φ
                    </span>
                  </div>
                </div>
              );

              if (rackView === 'grid') {
                const dotCount = Math.min(4, Math.max(0, maxEnergy));
                return (
                  <HologramAnchor
                    key={owned.uid}
                    placement="left"
                    tone={rarityToHoloTone(def.rarity)}
                    widthClass="w-80"
                    interactive
                    content={equippedHolo}
                  >
                    <div
                      data-equipped-card
                      data-charm-uid={owned.uid}
                      className={`group relative overflow-hidden flex flex-col items-center justify-center rounded-lg border ${
                        isActiveBeast ? 'border-lime-400/65 bg-[#0C1A12]' : `${rarityMeta.borderClass} bg-[#1A1410]`
                      } p-1.5 transition-colors hover:bg-[#231B15] ${
                        redButtonPulseSeq > 0 && redButtonPulseUids.includes(owned.uid)
                          ? 'ring-2 ring-rose-400/95 border-rose-300'
                          : recentEquippedUids[owned.uid]
                            ? 'animate-relic-equipped-arrive ring-1 ring-amber-300/80'
                            : ''
                      }`}
                    >
                      {redButtonPulseSeq > 0 && redButtonPulseUids.includes(owned.uid) && (
                        <span
                          key={`rb-pulse-g-${redButtonPulseSeq}`}
                          aria-hidden="true"
                          className="animate-relic-red-pulse pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
                        />
                      )}
                      {recentEquippedUids[owned.uid] && (
                        <span
                          aria-hidden="true"
                          className="animate-relic-arrive-sweep pointer-events-none absolute inset-y-0 left-0 z-20 w-2/3"
                          style={{
                            background: `linear-gradient(90deg, transparent 0%, ${rarityMeta.colorHex}66 48%, rgba(254,249,195,0.75) 62%, transparent 100%)`,
                          }}
                        />
                      )}
                      <div data-beast-target={isActiveBeast ? 'true' : undefined}>
                        <CharmPixelAvatar
                          iconKey={effectiveIconKey}
                          rarity={def.rarity}
                          sizeClass="h-10 w-10"
                          chompSeq={isActiveBeast ? beastChompSeq : 0}
                          chompAccentHex={isActiveBeast ? beastChompAccentHex : undefined}
                          chompXp={isActiveBeast ? beastChompXp : undefined}
                          idleCrySeq={isActiveBeast && beastIdleCryFx ? beastIdleCryFx.seq : 0}
                          idleCryText={isActiveBeast && beastIdleCryFx ? beastIdleCryFx.text : undefined}
                          idleCryAccentHex={
                            isActiveBeast && beastIdleCryFx ? beastIdleCryFx.accentHex : undefined
                          }
                        />
                      </div>

                      {/* Stack count / Beast Level top-left */}
                      {isActiveBeast && beastState ? (
                        <span className="pointer-events-none absolute top-0.5 left-0.5 rounded bg-lime-950/95 border border-lime-400/55 px-1 font-mono-num text-[8px] font-bold leading-tight text-lime-200">
                          L{beastState.level}
                        </span>
                      ) : owned.stacks > 0 ? (
                        <span className="pointer-events-none absolute top-0.5 left-0.5 rounded bg-emerald-950/90 border border-emerald-400/50 px-1 font-mono-num text-[9px] font-bold leading-tight text-emerald-300">
                          +{owned.stacks}
                        </span>
                      ) : null}

                      {/* Duplicate marker bottom-right */}
                      {isDuplicateCopy && (
                        <span className="pointer-events-none absolute bottom-0.5 right-0.5 rounded bg-amber-950/90 px-1 font-mono-num text-[8px] font-bold leading-tight text-amber-300">
                          2×
                        </span>
                      )}

                      {/* Red Button energy dots bottom-left */}
                      {def.redButton && dotCount > 0 && (
                        <div className="pointer-events-none mt-1 flex items-center justify-center gap-0.5">
                          {Array.from({ length: dotCount }).map((_, dIdx) => (
                            <span
                              key={dIdx}
                              className={`h-1.5 w-1.5 rounded-full ${
                                dIdx < owned.energy
                                  ? 'bg-rose-400 shadow-[0_0_5px_rgba(251,113,133,0.9)]'
                                  : 'bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      )}

                      {/* Quick-sell overlay button on hover/focus */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const cardEl = e.currentTarget.closest(
                            '[data-equipped-card]'
                          ) as HTMLElement | null;
                          handleSellWithFx(
                            owned.uid,
                            owned.charmId,
                            refund,
                            cardEl ?? e.currentTarget
                          );
                        }}
                        disabled={disabled}
                        aria-label={`Thanh lý ${def.name}`}
                        title={`Thanh lý ${def.name} (${refund.tickets > 0 ? `+${refund.tickets} Ấn · ` : ''}+${formatMoney(refund.coins)} Φ)`}
                        className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded border border-rose-500/60 bg-[#100C09]/95 text-rose-300 opacity-65 sm:opacity-0 transition-opacity sm:group-hover:opacity-100 focus:opacity-100 hover:bg-rose-950 hover:text-rose-100 disabled:opacity-0 cursor-pointer"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </HologramAnchor>
                );
              }

              return (
                <HologramAnchor
                  key={owned.uid}
                  placement="left"
                  tone={rarityToHoloTone(def.rarity)}
                  widthClass="w-80"
                  interactive
                  content={equippedHolo}
                >
                  <div
                    data-equipped-card
                    data-charm-uid={owned.uid}
                    className={`relative overflow-hidden rounded-lg border ${
                      isActiveBeast
                        ? 'border-lime-400/55 bg-gradient-to-r from-lime-950/35 to-[#1A1410]'
                        : `${rarityMeta.borderClass} bg-[#1A1410]`
                    } p-2 transition-colors hover:bg-[#231B15] ${
                      redButtonPulseSeq > 0 && redButtonPulseUids.includes(owned.uid)
                        ? 'ring-2 ring-rose-400/95 border-rose-300'
                        : recentEquippedUids[owned.uid]
                          ? 'animate-relic-equipped-arrive ring-1 ring-amber-300/85'
                          : ''
                    }`}
                  >
                    {redButtonPulseSeq > 0 && redButtonPulseUids.includes(owned.uid) && (
                      <span
                        key={`rb-pulse-l-${redButtonPulseSeq}`}
                        aria-hidden="true"
                        className="animate-relic-red-pulse pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
                      />
                    )}
                    {recentEquippedUids[owned.uid] && (
                      <span
                        aria-hidden="true"
                        className="animate-relic-arrive-sweep pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2"
                        style={{
                          background: `linear-gradient(90deg, transparent 0%, ${rarityMeta.colorHex}66 46%, rgba(254,249,195,0.78) 60%, transparent 100%)`,
                        }}
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="shrink-0"
                          data-beast-target={isActiveBeast ? 'true' : undefined}
                        >
                          <CharmPixelAvatar
                            iconKey={effectiveIconKey}
                            rarity={def.rarity}
                            sizeClass="h-9 w-9"
                            chompSeq={isActiveBeast ? beastChompSeq : 0}
                            chompAccentHex={isActiveBeast ? beastChompAccentHex : undefined}
                            chompXp={isActiveBeast ? beastChompXp : undefined}
                            idleCrySeq={isActiveBeast && beastIdleCryFx ? beastIdleCryFx.seq : 0}
                            idleCryText={
                              isActiveBeast && beastIdleCryFx ? beastIdleCryFx.text : undefined
                            }
                            idleCryAccentHex={
                              isActiveBeast && beastIdleCryFx
                                ? beastIdleCryFx.accentHex
                                : undefined
                            }
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="truncate text-xs font-bold text-slate-100">
                              {effectiveName}
                            </span>
                            {isActiveBeast && beastState && (
                              <span className="rounded border border-lime-400/45 bg-lime-950/70 px-1 py-px font-mono-num text-[9px] font-bold text-lime-200">
                                Lv.{beastState.level}
                                {beastState.evolved ? '★' : ''}
                              </span>
                            )}
                            {!isActiveBeast && owned.stacks > 0 && (
                              <span className="font-mono-num text-[10px] font-bold text-emerald-300">
                                +{owned.stacks}
                              </span>
                            )}
                            {isDuplicateCopy && (
                              <span className="text-[10px] font-semibold text-amber-400">
                                (Bản sao)
                              </span>
                            )}
                          </div>
                          {isActiveBeast && beastState ? (
                            <div className="mt-1 space-y-0.5">
                              <div className="flex items-center gap-1.5">
                                <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/60">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-lime-400 to-amber-300 transition-all duration-300"
                                    style={{ width: `${beastXpPct}%` }}
                                  />
                                </div>
                                <span className="font-mono-num text-[9px] text-lime-200/90 shrink-0">
                                  {beastMaxed ? 'MAX' : `${beastState.xp}/${BEAST_XP_PER_LEVEL}`}
                                </span>
                              </div>
                              {beastState.dragonForm === 'water' && beastState.tidalPool > 0 && (
                                <div className="font-mono-num text-[9px] text-sky-300">
                                  Lò Tụ: {formatMoney(beastState.tidalPool)}Φ · {beastState.tidalStacks} tầng
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-slate-400">
                              <span style={{ color: rarityMeta.colorHex }}>
                                {rarityMeta.label}
                              </span>
                              {def.traits.map((t) => (
                                <React.Fragment key={t}>
                                  <span aria-hidden="true">·</span>
                                  <span style={{ color: TRAITS[t].accentHex }}>
                                    {TRAITS[t].name}
                                    {TRAITS[t].unique ? ' ★' : ''}
                                  </span>
                                </React.Fragment>
                              ))}
                              {def.redButton && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-0.5 font-mono-num text-rose-300">
                                    <Zap className="h-2.5 w-2.5 text-rose-400" />
                                    {owned.energy}/{maxEnergy}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          const cardEl = e.currentTarget.closest(
                            '[data-equipped-card]'
                          ) as HTMLElement | null;
                          handleSellWithFx(
                            owned.uid,
                            owned.charmId,
                            refund,
                            cardEl ?? e.currentTarget
                          );
                        }}
                        disabled={disabled}
                        className="inline-flex items-center gap-1 rounded-md border border-stone-700 bg-[#100C09] px-1.5 py-1 text-[10px] font-medium text-stone-300 transition-colors hover:border-rose-400/70 hover:text-rose-300 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                        title={`Thanh lý thu hồi ${refund.tickets > 0 ? `+${refund.tickets} Ấn & ` : ''}+${formatMoney(refund.coins)} Φ`}
                      >
                        <Trash2 className="h-3 w-3" />
                        <span className="font-mono-num">
                          {refund.tickets > 0
                            ? `+${refund.tickets} Ấn·${formatMoney(refund.coins)}Φ`
                            : `+${formatMoney(refund.coins)}Φ`}
                        </span>
                      </button>
                    </div>
                  </div>
                </HologramAnchor>
              );
            })
          )}
        </div>
      </section>

      {/* ── 8-Slot Imperial Requisition Armory ── */}
      <section className="frame-armory-crate relative flex min-h-0 flex-[1.25] flex-col p-3">
        <ArmoryCrateFrame />
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-amber-100 tracking-wide">
              Kho Quân Nhu (8 Ô)
            </h2>
            <div className="text-[10px] text-stone-400">
              {pinnedShopTraits.length > 0
                ? `Đang lọc mục tiêu: ${pinnedShopTraits.map((t) => TRAITS[t]?.name).filter(Boolean).join(', ')}`
                : 'Đổi bằng Lệnh Ấn / Sinh Lực · Làm mới bằng Throne (D)'}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <HologramAnchor
              placement="top"
              tone="amber"
              widthClass="w-56"
              content={
                <div className="text-[11px] text-stone-200 leading-relaxed">
                  <div className="font-display font-bold text-amber-200 mb-0.5">
                    {shopLocked ? 'Kho Quân Nhu Đang Khóa' : 'Khóa Kho Quân Nhu'}
                  </div>
                  Giữ nguyên 8 Thánh Tích hiện tại sang Chiến Dịch kế tiếp (không tự động đổi mới).
                </div>
              }
            >
              <button
                type="button"
                onMouseEnter={() => audioEngine.playUiHover()}
                onClick={() => {
                  audioEngine.playShopLock(!shopLocked);
                  onToggleLockShop();
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  shopLocked
                    ? 'border-amber-400/70 bg-amber-950/55 text-amber-200'
                    : 'border-stone-700 bg-[#1B1511] text-stone-300 hover:border-amber-400/50 hover:text-white'
                }`}
              >
                {shopLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                <span>{shopLocked ? 'Khóa' : 'Giữ'}</span>
              </button>
            </HologramAnchor>

            <HologramAnchor
              placement="top"
              tone="amber"
              widthClass="w-56"
              content={
                <div className="text-[11px] text-stone-200 leading-relaxed">
                  <div className="font-display font-bold text-amber-200 mb-0.5">
                    Làm Mới Kho Quân Nhu (Phím D)
                  </div>
                  Chi <strong className="font-mono-num text-amber-300">{formatMoney(rerollCost)} Φ</strong> để triệu tập 8 Thánh Tích mới theo tỉ lệ Quân Hàm hiện tại.
                  {stats.slaaneshCostPenalty > 0 && (
                    <div className="mt-1 text-[10px] text-pink-300">
                      Cực Lạc Slaanesh: +{Math.round(stats.slaaneshCostPenalty * 100)}% phí Đổi Quân Nhu
                      {stats.slaaneshTier >= 3
                        ? ` · +6% thưởng cuối (${Math.min(3, chaosState?.slaaneshDeadlineRerolls ?? 0)}/3) & +1 Hưng Phấn mỗi lần đổi.`
                        : '.'}
                    </div>
                  )}
                  {deathwatchWarnings?.warnReroll && (
                    <div className="mt-1.5 rounded border border-rose-500/70 bg-rose-950/75 px-2 py-1 text-[10.5px] font-semibold text-rose-200">
                      ⚠ {deathwatchWarnings.warnReroll}
                    </div>
                  )}
                </div>
              }
            >
              <button
                type="button"
                onMouseEnter={() => {
                  if (canReroll) audioEngine.playUiHover();
                }}
                onClick={onRerollShop}
                disabled={!canReroll}
                className={`relative inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  canReroll
                    ? deathwatchWarnings?.warnReroll
                      ? 'border-rose-400/90 bg-rose-950/75 text-rose-100 ring-1 ring-rose-500/65 hover:border-rose-300 hover:bg-rose-900/70 cursor-pointer'
                      : 'border-amber-400/60 bg-amber-950/55 text-amber-200 hover:border-amber-300 hover:bg-amber-900/55 cursor-pointer'
                    : 'border-stone-800 bg-[#120E0B] text-stone-600 cursor-not-allowed'
                }`}
              >
                {deathwatchWarnings?.warnReroll && (
                  <span
                    title={deathwatchWarnings.warnReroll}
                    className="pointer-events-none absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-rose-200 bg-rose-600 font-mono-num text-[9px] font-black text-white shadow"
                  >
                    !
                  </span>
                )}
                <RefreshCw
                  key={`reroll-ic-${rerollAnimSeq}`}
                  className={`h-3 w-3 ${rerollAnimSeq > 0 ? 'animate-shop-reroll-spin' : ''}`}
                />
                <span className="font-mono-num">Đổi · {formatMoney(rerollCost)} Φ</span>
              </button>
            </HologramAnchor>
          </div>
        </div>

        <div className="vault-scroll flex-1 space-y-1.5 overflow-y-auto pr-1">
          {shopSlots.map((slot, slotIdx) => {
            if (slot.sold) {
              const soldFx = recentSoldSlots[slot.uid];
              return (
                <div
                  key={slot.uid}
                  className={`relative overflow-hidden flex h-[52px] items-center justify-center gap-1.5 rounded-lg border border-dashed text-[11px] transition-colors ${
                    soldFx
                      ? 'border-amber-400/65 bg-gradient-to-r from-amber-950/45 via-[#18120B] to-amber-950/45 text-amber-200'
                      : 'border-stone-800/90 bg-[#100C09] text-stone-500'
                  }`}
                >
                  {soldFx ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="animate-relic-arrive-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2"
                        style={{
                          background: `linear-gradient(90deg, transparent 0%, ${soldFx.colorHex}55 50%, transparent 100%)`,
                        }}
                      />
                      <span
                        className="animate-relic-sold-stamp inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider"
                        style={{
                          borderColor: `${soldFx.colorHex}99`,
                          color: '#FEF3C7',
                          backgroundColor: 'rgba(26, 15, 9, 0.9)',
                          boxShadow: `0 0 12px ${soldFx.colorHex}55`,
                        }}
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                        <span>{soldFx.label}</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500/70" />
                      <span>Đã mua ô này</span>
                    </>
                  )}
                </div>
              );
            }

            const def = CHARM_MAP[slot.charmId];
            if (!def) return null;
            const isDiscovered = discoveredCharmSet.has(def.id);
            const showCharmInfo = isDiscovered || Boolean(def.consumable);
            const rarityMeta = RARITY_META[def.rarity];
            const needsSlot = !def.consumable;
            const alreadyOwned = !def.consumable && (ownedCharmCounts[def.id] || 0) > 0;
            const blockedByOwnedBeast = Boolean(def.isBeast) && ownsAnyBeast;
            const cannotFit = needsSlot && slotsFull;
            const effectiveHpCost = getEffectiveHpCost(def.hpCost, stats.hpCostDiscount);
            const hasTicketCost = def.cost > 0;
            const hasHpCost = effectiveHpCost > 0;
            const isPureHp = !hasTicketCost && hasHpCost;
            const isHybridCost = hasTicketCost && hasHpCost;
            const canAffordTickets = tickets >= def.cost;
            const canAffordHp = !hasHpCost || hp > effectiveHpCost;
            const canAfford = canAffordTickets && canAffordHp;
            const canBuy = !disabled && canAfford && !cannotFit && !blockedByOwnedBeast && !alreadyOwned;

            // Check if buying unlocks a new trait breakpoint for a subtle visual cue
            const unlocksTraitMilestone =
              !alreadyOwned &&
              def.traits.some((tId) => {
                const cur = traitStateMap.get(tId)?.count ?? 0;
                return TRAITS[tId].breakpoints.some(
                  (bp) =>
                    (!bp.capstone || stats.unlockedDeities.includes(tId)) &&
                    cur < bp.count &&
                    cur + 1 >= bp.count
                );
              });

            const shopHolo = (
              <div className="space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2.5 border-b border-white/15 pb-1.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CharmPixelAvatar
                      iconKey={def.iconKey}
                      rarity={def.rarity}
                      sizeClass="h-10 w-10"
                    />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-white leading-tight">
                        {def.name}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                        <span className="font-bold" style={{ color: rarityMeta.colorHex }}>
                          {rarityMeta.label}
                        </span>
                        {def.consumable && (
                          <span className="text-sky-300 font-semibold">· Tiêu hao (0 ô)</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono-num text-[11px] font-bold ${
                        !canAfford
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                          : isPureHp
                            ? 'bg-rose-500/20 text-rose-200 border border-rose-400/50'
                            : isHybridCost
                              ? 'bg-amber-500/20 text-amber-200 border border-rose-400/45'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      }`}
                    >
                      {hasTicketCost && <span>{def.cost} Ấn</span>}
                      {isHybridCost && <span className="text-slate-400">+</span>}
                      {hasHpCost && (
                        <span className="inline-flex items-center gap-0.5 text-rose-300">
                          <Heart className="h-3 w-3 fill-rose-400/60" />
                          {effectiveHpCost} HP
                        </span>
                      )}
                    </span>
                    {def.hpCost && effectiveHpCost < def.hpCost && (
                      <span className="font-mono-num text-[9px] text-rose-300/80 line-through">
                        Gốc {def.hpCost} HP (-{Math.round(stats.hpCostDiscount * 100)}%)
                      </span>
                    )}
                  </div>
                </div>

                {showCharmInfo ? (
                  <>
                    <ReadableDescription text={def.description} compact className="text-slate-200" />

                    {hasHpCost && (
                      <div className="rounded bg-red-950/45 border border-red-500/35 px-2 py-1 text-[10px] text-red-200 leading-snug">
                        Hiến tế trực tiếp <strong className="font-mono-num">{effectiveHpCost} Sinh Lực</strong> (bỏ qua Giáp, cần giữ tối thiểu 1 Sinh Lực).
                      </div>
                    )}

                    {def.redButton && (
                      <div className="rounded bg-red-950/55 border border-red-400/35 px-2.5 py-1.5 text-[11px]">
                        <div className="flex items-center justify-between text-red-200 font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Zap className="h-3.5 w-3.5 text-red-400" />
                            Kỹ năng Nút Khai Hỏa
                          </span>
                          <span className="font-mono-num text-amber-300">
                            {def.redButton.maxEnergy} Năng lượng
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-red-100/90 leading-snug">
                          {def.redButton.effectText}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-lg border border-amber-400/30 bg-[#140F0B] px-3 py-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-base font-bold text-amber-300">?</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-200/80">
                        Chưa từng trưng dụng
                      </span>
                    </div>
                    <p className="text-[10px] italic text-stone-400 leading-snug">
                      Trưng dụng Thánh Tích này lần đầu để giải mã công dụng.
                    </p>
                    {def.redButton && (
                      <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-1 text-[10px] text-red-200/80">
                        <span className="inline-flex items-center gap-1">
                          <Zap className="h-3 w-3 text-red-400" />
                          Nút Khai Hỏa: ?
                        </span>
                        <span className="font-mono-num text-amber-300">
                          {def.redButton.maxEnergy} Năng lượng
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {renderTraitSynergyPreview(def.traits, alreadyOwned)}

                <div className="flex items-center justify-between border-t border-white/10 pt-1 text-[10px]">
                  <span className="text-stone-400">
                    {alreadyOwned
                      ? 'Đã sở hữu Thánh Tích này'
                      : blockedByOwnedBeast
                        ? 'Đã triển khai Chiến Hồn'
                        : cannotFit
                          ? 'Kệ Thánh Tích đã đầy'
                          : !canAffordTickets
                            ? `Thiếu ${def.cost - tickets} Lệnh Ấn`
                            : !canAffordHp
                              ? `Cần > ${effectiveHpCost} Sinh Lực để mua`
                              : 'Sẵn sàng trang bị'}
                  </span>
                  <span className="font-mono-num text-amber-300">
                    {hasHpCost
                      ? `${hp}/${stats.maxHp} HP${hasTicketCost ? ` · ${tickets} Ấn` : ''}`
                      : `Lệnh Ấn: ${tickets}`}
                  </span>
                </div>
              </div>
            );

            const matchesPinnedTrait = def.traits.some((tId) =>
              pinnedShopTraitSet.has(tId)
            );
            const isUncollected = !isDiscovered;

            return (
              <HologramAnchor
                key={slot.uid}
                placement="left"
                tone={
                  unlocksTraitMilestone
                    ? 'emerald'
                    : hasHpCost
                      ? 'crimson'
                      : matchesPinnedTrait
                        ? 'amber'
                        : rarityToHoloTone(def.rarity)
                }
                widthClass="w-80"
                interactive
                content={shopHolo}
              >
                <div
                  data-shop-card
                  className={`relative overflow-hidden rounded-lg border ${
                    unlocksTraitMilestone
                      ? 'border-emerald-400/65 bg-gradient-to-r from-emerald-950/35 to-[#1A1410]'
                      : matchesPinnedTrait
                        ? 'border-amber-300/80 ring-1 ring-amber-300/40 bg-gradient-to-r from-amber-950/35 to-[#1A1410]'
                        : hasHpCost
                          ? 'border-rose-500/45 bg-gradient-to-r from-rose-950/25 to-[#1A1410]'
                          : `${rarityMeta.borderClass} bg-[#1A1410]`
                  } p-2 transition-all hover:bg-[#231B15] ${
                    rerollAnimSeq > 0 ? 'animate-shop-shutter-flip' : ''
                  }`}
                  style={
                    rerollAnimSeq > 0
                      ? { animationDelay: `${slotIdx * 24}ms` }
                      : undefined
                  }
                >
                  {shopRollSeq > 0 && rollHighlightSet.has(slot.uid) && (
                    <span
                      key={`glint-${shopRollSeq}-${slot.uid}`}
                      aria-hidden="true"
                      className="animate-shop-gold-shimmer pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2"
                      style={{
                        background:
                          def.rarity === 'legendary' || matchesPinnedTrait
                            ? 'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.68) 48%, rgba(251,191,36,0.38) 72%, transparent 100%)'
                            : 'linear-gradient(90deg, transparent 0%, rgba(240,171,252,0.58) 48%, rgba(217,70,239,0.28) 72%, transparent 100%)',
                      }}
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CharmPixelAvatar
                        iconKey={def.iconKey}
                        rarity={def.rarity}
                        sizeClass="h-10 w-10"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="truncate text-xs font-bold text-slate-100">
                            {def.name}
                          </span>
                          {matchesPinnedTrait && (
                            <span
                              className="inline-flex items-center text-amber-300 shrink-0"
                              title="Khớp Binh Chủng mục tiêu đã ghim"
                            >
                              <Target className="h-3 w-3" />
                            </span>
                          )}
                          {unlocksTraitMilestone && (
                            <Sparkles className="h-3 w-3 text-emerald-300 shrink-0" />
                          )}
                          {def.consumable && (
                            <span className="text-[10px] font-semibold text-sky-300">
                              Tiêu hao
                            </span>
                          )}
                          {alreadyOwned && (
                            <span className="text-[10px] font-semibold text-amber-400">
                              Đã có
                            </span>
                          )}
                          {isUncollected && (
                            <span
                              className="rounded border border-amber-400/50 bg-amber-950/60 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-amber-200"
                              title="Chưa từng sở hữu — giúp hoàn thành chiến công sưu tầm Binh Chủng"
                            >
                              Chưa sưu tầm
                            </span>
                          )}
                        </div>
                        {/* Front-face Risk Warning Tag (hidden until first purchase so mechanics aren't spoiled) */}
                        {showCharmInfo && (() => {
                          let riskLabel: string | null = null;
                          let riskClass =
                            'border-rose-500/55 bg-rose-950/70 text-rose-200';
                          if (def.id === 'soul_socket_pact') {
                            riskLabel = '-25 MAX HP';
                          } else if (def.traits.includes('four_horsemen')) {
                            riskLabel = 'CHỈ TÍNH CHỮ L';
                            riskClass =
                              'border-fuchsia-400/55 bg-fuchsia-950/65 text-fuchsia-200';
                          } else if (
                            def.description.includes('thuế') &&
                            def.description.includes('Ngôi Sao')
                          ) {
                            riskLabel = '+THUẾ & HỖN MANG';
                            riskClass =
                              'border-amber-400/55 bg-amber-950/65 text-amber-200';
                          } else if (def.description.includes('thuế')) {
                            riskLabel = '+THUẾ QUAY';
                            riskClass =
                              'border-amber-400/45 bg-amber-950/55 text-amber-200';
                          }
                          if (!riskLabel) return null;
                          return (
                            <div className="mt-0.5 flex items-center">
                              <span
                                className={`inline-flex items-center gap-1 rounded border px-1.5 py-px font-mono-num text-[9px] font-bold tracking-wide ${riskClass}`}
                              >
                                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                                <span>{riskLabel}</span>
                              </span>
                            </div>
                          );
                        })()}
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-stone-400">
                          <span style={{ color: rarityMeta.colorHex }}>
                            {rarityMeta.label}
                          </span>
                          {def.traits.map((t) => (
                            <React.Fragment key={t}>
                              <span aria-hidden="true">·</span>
                              <span style={{ color: TRAITS[t].accentHex }}>
                                {TRAITS[t].name}
                                {TRAITS[t].unique ? ' ★' : ''}
                              </span>
                            </React.Fragment>
                          ))}
                          {def.redButton && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 font-mono-num text-red-300">
                                <Zap className="h-2.5 w-2.5 text-red-400" />
                                {def.redButton.maxEnergy}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        const cardEl = e.currentTarget.closest('[data-shop-card]') as HTMLElement | null;
                        handleBuyWithFx(slot.uid, slot.charmId, effectiveHpCost, cardEl ?? e.currentTarget);
                      }}
                      disabled={!canBuy}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono-num text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 ${
                        canBuy
                          ? isPureHp
                            ? 'bg-gradient-to-b from-red-600 to-red-800 text-red-50 shadow-[0_0_12px_rgba(220,38,38,0.35)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                            : isHybridCost
                              ? 'bg-gradient-to-r from-amber-500 via-orange-600 to-red-700 text-white shadow-[0_0_12px_rgba(220,38,38,0.3)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                              : 'bg-gradient-to-b from-amber-400 to-amber-600 text-[#1A0E03] shadow-[0_0_12px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.97] cursor-pointer'
                          : 'bg-[#1D1612] text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      {alreadyOwned ? (
                        'Đã có'
                      ) : blockedByOwnedBeast ? (
                        'Đã có Hồn'
                      ) : cannotFit ? (
                        'Đầy ô'
                      ) : isPureHp ? (
                        <>
                          <Heart className="h-3 w-3 fill-current" />
                          <span>{effectiveHpCost} HP</span>
                        </>
                      ) : isHybridCost ? (
                        <>
                          <span>{def.cost} Ấn+</span>
                          <Heart className="h-3 w-3 fill-current" />
                          <span>{effectiveHpCost}</span>
                        </>
                      ) : (
                        `${def.cost} Ấn`
                      )}
                    </button>
                  </div>
                </div>
              </HologramAnchor>
            );
          })}
        </div>
      </section>
    </aside>
  );
});
RightRail.displayName = 'RightRail';
