export type BillingInterval = "monthly" | "annual";

export type PricingMetric = {
  label: string;
  value: string;
};

export type PricingTier = {
  key: string;
  executions: string;
  monthlyPrice: number;
  annualPrice: number;
  gas: string;
};

/** Context handed to a card's cta handler so the consumer knows what to act on. */
export type PricingCtaContext = {
  cardId: string;
  interval: BillingInterval;
  tierKey?: string;
};

export type PricingCardCta = {
  label: string;
  /** Render as a link. Ignored when onClick is provided. */
  href?: string;
  /** Render as a button. Receives the card's current selection. */
  onClick?: (context: PricingCtaContext) => void;
  target?: string;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

export type PricingCard = {
  id: string;
  name: string;
  /** Draws the highlighted (green) border. */
  highlight?: boolean;
  /** Small badge in the top-right corner, e.g. "CURRENT". */
  badgeText?: string;
  /** Label above the metrics box, e.g. "Includes per month". */
  metricsLabel?: string;
  /** Fixed headline price, e.g. "$0.01" or "Custom". Omit when tiers are set. */
  fixedPrice?: string;
  fixedSubtitle?: string;
  /** Metrics shown for a fixed-price card (free / enterprise). */
  fixedMetrics?: PricingMetric[];
  /** Tiered pricing; the card shows a selector and derives price + metrics. */
  tiers?: PricingTier[];
  /**
   * Controlled selected tier key. When set, the card renders this tier and
   * defers selection to the consumer (pair with PricingCards' onTierChange).
   * When omitted, the card manages its own selection, defaulting to the first
   * tier.
   */
  tierKey?: string;
  cta: PricingCardCta;
  footnote?: string;
};

export type ComparisonCell =
  | string
  | { value: string; gain?: string; muted?: boolean };

export type ComparisonColumn = {
  key: string;
  label: string;
  highlight?: boolean;
};

export type ComparisonRow = {
  label: string;
  /** Optional tooltip text on the row label. */
  hint?: string;
  /** Cell content keyed by column key. */
  cells: Record<string, ComparisonCell>;
};

export type PricingData = {
  cards: PricingCard[];
  comparison: {
    columns: ComparisonColumn[];
    rows: ComparisonRow[];
  };
};

export type PricingCardsProps = {
  /** Defaults to the bundled canonical cards. */
  cards?: PricingCard[];
  /** Controlled billing interval. */
  interval?: BillingInterval;
  /** Initial interval when uncontrolled. */
  defaultInterval?: BillingInterval;
  onIntervalChange?: (interval: BillingInterval) => void;
  /** Show the monthly/annual toggle. Defaults to true. */
  showIntervalToggle?: boolean;
  /** Notified whenever a card's tier selection changes. */
  onTierChange?: (cardId: string, tierKey: string) => void;
  className?: string;
};

export type PricingComparisonTableProps = {
  /** Defaults to the bundled canonical columns. */
  columns?: ComparisonColumn[];
  /** Defaults to the bundled canonical rows. */
  rows?: ComparisonRow[];
  /** Highlights a column and marks it as the current plan. */
  currentColumnKey?: string;
  /** Wrap the table in a show/hide toggle. Defaults to true. */
  collapsible?: boolean;
  /** Initial open state when uncontrolled. Defaults to true. */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onToggle?: (open: boolean) => void;
  className?: string;
};
