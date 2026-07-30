import rawData from "../pricing-data.json";
import type {
  ComparisonColumn,
  ComparisonRow,
  PricingCard,
  PricingData,
} from "./types";

/** Canonical pricing data bundled as the offline fallback. */
export const defaultPricingData: PricingData = rawData as PricingData;

export const defaultPricingCards: PricingCard[] = defaultPricingData.cards;

export const defaultComparisonColumns: ComparisonColumn[] =
  defaultPricingData.comparison.columns;

export const defaultComparisonRows: ComparisonRow[] =
  defaultPricingData.comparison.rows;
