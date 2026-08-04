import { type ReactElement, useEffect, useRef, useState } from "react";
import { Chevron } from "./chevron";
import { cx } from "./cx";
import { defaultPricingCards } from "./default-data";
import type {
  BillingInterval,
  PricingCard,
  PricingCardsProps,
  PricingMetric,
  PricingTier,
} from "./types";

type Derived = {
  priceAmount: string;
  priceSuffix?: string;
  subtitle?: string;
  metrics: PricingMetric[];
};

const MONTHS_PER_YEAR = 12;

/**
 * The subtitle under a tiered card's headline price. The toggle already states
 * which interval is selected, so this says what the customer is charged for it:
 * on annual, the yearly total that lands on the card; on monthly, the cheaper
 * annual rate as a reason to switch. It never advertises the price of the
 * interval that is not selected.
 */
function tierSubtitle(tier: PricingTier, interval: BillingInterval): string {
  if (interval === "annual") {
    const yearly = tier.annualPrice * MONTHS_PER_YEAR;
    return `billed annually at $${yearly.toLocaleString("en-US")}`;
  }
  return `$${tier.annualPrice}/mo billed annually`;
}

function derive(
  card: PricingCard,
  tier: PricingTier | undefined,
  interval: BillingInterval
): Derived {
  if (tier) {
    const main = interval === "annual" ? tier.annualPrice : tier.monthlyPrice;
    return {
      priceAmount: `$${main}`,
      priceSuffix: "/mo",
      subtitle: tierSubtitle(tier, interval),
      metrics: [
        { label: "Executions", value: tier.executions },
        { label: "Gas credits", value: tier.gas },
      ],
    };
  }
  return {
    priceAmount: card.fixedPrice ?? "",
    subtitle: card.fixedSubtitle,
    metrics: card.fixedMetrics ?? [],
  };
}

function IntervalToggle({
  interval,
  onChange,
}: {
  interval: BillingInterval;
  onChange: (next: BillingInterval) => void;
}): ReactElement {
  return (
    <div className="khp-interval">
      <div className="khp-interval-group">
        <button
          className={cx(
            "khp-interval-btn",
            interval === "monthly" && "khp-interval-btn--active"
          )}
          onClick={() => onChange("monthly")}
          type="button"
        >
          Monthly
        </button>
        <button
          className={cx(
            "khp-interval-btn",
            interval === "annual" && "khp-interval-btn--active"
          )}
          onClick={() => onChange("annual")}
          type="button"
        >
          Annual
        </button>
      </div>
      <span className="khp-save-badge">Save 20%</span>
    </div>
  );
}

function TierSelect({
  tiers,
  value,
  interval,
  onChange,
}: {
  tiers: PricingTier[];
  value: string;
  interval: BillingInterval;
  onChange: (key: string) => void;
}): ReactElement | null {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    function onDocMouseDown(event: MouseEvent): void {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, [open]);

  const selected = tiers.find((tier) => tier.key === value) ?? tiers[0];
  if (!selected) {
    return null;
  }

  return (
    <div className="khp-select" ref={ref}>
      <button
        aria-expanded={open}
        aria-haspopup="listbox"
        className="khp-select-btn"
        onClick={() => setOpen((prev) => !prev)}
        type="button"
      >
        <span>{selected.executions} executions</span>
        <Chevron open={open} />
      </button>
      {open ? (
        <div className="khp-select-menu" role="listbox">
          {tiers.map((tier) => {
            const active = tier.key === selected.key;
            const price =
              interval === "annual" ? tier.annualPrice : tier.monthlyPrice;
            return (
              <button
                aria-selected={active}
                className={cx(
                  "khp-select-option",
                  active && "khp-select-option--active"
                )}
                key={tier.key}
                onClick={() => {
                  onChange(tier.key);
                  setOpen(false);
                }}
                type="button"
              >
                <span>{tier.executions} executions</span>
                <span className="khp-select-option-price">${price}/mo</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function Cta({
  card,
  interval,
  tierKey,
}: {
  card: PricingCard;
  interval: BillingInterval;
  tierKey?: string;
}): ReactElement {
  const { cta } = card;
  const className = cx(
    "khp-cta",
    cta.variant === "primary" ? "khp-cta--primary" : "khp-cta--secondary"
  );

  if (cta.onClick) {
    const { onClick } = cta;
    return (
      <button
        className={className}
        disabled={cta.disabled}
        onClick={() => onClick({ cardId: card.id, interval, tierKey })}
        type="button"
      >
        {cta.label}
      </button>
    );
  }

  return (
    <a
      aria-disabled={cta.disabled ? true : undefined}
      className={className}
      href={cta.href}
      rel={cta.target === "_blank" ? "noopener noreferrer" : undefined}
      target={cta.target}
    >
      {cta.label}
    </a>
  );
}

function Card({
  card,
  interval,
  onTierChange,
}: {
  card: PricingCard;
  interval: BillingInterval;
  onTierChange?: (cardId: string, tierKey: string) => void;
}): ReactElement {
  const hasTiers = Boolean(card.tiers && card.tiers.length > 0);
  const [internalTierKey, setInternalTierKey] = useState<string | undefined>(
    card.tiers?.[0]?.key
  );
  // Controlled when card.tierKey is set; otherwise self-managed.
  const tierKey = card.tierKey ?? internalTierKey;

  const selectedTier =
    card.tiers?.find((tier) => tier.key === tierKey) ?? card.tiers?.[0];
  const { priceAmount, priceSuffix, subtitle, metrics } = derive(
    card,
    selectedTier,
    interval
  );
  const subtitleAccent = Boolean(card.highlight) && !hasTiers;

  function changeTier(key: string): void {
    if (card.tierKey === undefined) {
      setInternalTierKey(key);
    }
    onTierChange?.(card.id, key);
  }

  return (
    <div className={cx("khp-card", card.highlight && "khp-card--highlight")}>
      {card.badgeText ? (
        <span className="khp-card-badge">{card.badgeText}</span>
      ) : null}

      <div className="khp-card-header">
        <h3 className="khp-card-name">{card.name}</h3>
        <div className="khp-price">
          <span className="khp-price-amount">{priceAmount}</span>
          {priceSuffix ? (
            <span className="khp-price-suffix">{priceSuffix}</span>
          ) : null}
        </div>
        {subtitle ? (
          <p
            className={cx(
              "khp-card-subtitle",
              subtitleAccent && "khp-card-subtitle--accent"
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className="khp-metrics">
        {card.metricsLabel ? (
          <p className="khp-metrics-label">{card.metricsLabel}</p>
        ) : null}
        <div
          className={cx(
            "khp-metrics-box",
            metrics.length === 1 && "khp-metrics-box--single"
          )}
        >
          {metrics.map((metric) => (
            <div className="khp-metric" key={metric.label}>
              <p className="khp-metric-label">{metric.label}</p>
              <p className="khp-metric-value">{metric.value}</p>
            </div>
          ))}
        </div>
      </div>

      {hasTiers && selectedTier ? (
        <TierSelect
          interval={interval}
          onChange={changeTier}
          tiers={card.tiers ?? []}
          value={selectedTier.key}
        />
      ) : null}

      <div className="khp-card-footer">
        <Cta card={card} interval={interval} tierKey={selectedTier?.key} />
        {card.footnote ? (
          <span className="khp-footnote">{card.footnote}</span>
        ) : null}
      </div>
    </div>
  );
}

export function PricingCards({
  cards = defaultPricingCards,
  interval,
  defaultInterval = "monthly",
  onIntervalChange,
  showIntervalToggle = true,
  onTierChange,
  className,
}: PricingCardsProps): ReactElement {
  const [internalInterval, setInternalInterval] =
    useState<BillingInterval>(defaultInterval);
  const activeInterval = interval ?? internalInterval;
  const isControlled = interval !== undefined;
  const anyTiers = cards.some((card) => card.tiers && card.tiers.length > 0);

  function changeInterval(next: BillingInterval): void {
    if (!isControlled) {
      setInternalInterval(next);
    }
    onIntervalChange?.(next);
  }

  return (
    <div className={cx("khp", className)}>
      {showIntervalToggle && anyTiers ? (
        <IntervalToggle interval={activeInterval} onChange={changeInterval} />
      ) : null}
      <div className="khp-cards">
        {cards.map((card) => (
          <Card
            card={card}
            interval={activeInterval}
            key={card.id}
            onTierChange={onTierChange}
          />
        ))}
      </div>
    </div>
  );
}
