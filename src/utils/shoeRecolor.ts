import { ProductColor } from '../types/product';

export const STANDARD_SHOE_COLORS: readonly ProductColor[] = [
  { name: 'Black', hex: '#171717' },
  { name: 'White', hex: '#F4F4F6' },
  { name: 'Charcoal', hex: '#363A42' },
  { name: 'Grey', hex: '#71717A' },
  { name: 'Orange', hex: '#EA580C' },
] as const;

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [isNaN(r) ? 128 : r, isNaN(g) ? 128 : g, isNaN(b) ? 128 : b];
  }
  const full = clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return [isNaN(r) ? 128 : r, isNaN(g) ? 128 : g, isNaN(b) ? 128 : b];
}

export function mapToStandardColor(color?: ProductColor): ProductColor {
  if (!color) return STANDARD_SHOE_COLORS[0];
  const lower = color.name.toLowerCase();

  if (lower.includes('charcoal') || lower.includes('anthracite')) {
    return STANDARD_SHOE_COLORS[2]; // Charcoal
  }
  if (
    lower.includes('black') ||
    lower.includes('obsidian') ||
    lower.includes('onyx') ||
    lower.includes('midnight')
  ) {
    return STANDARD_SHOE_COLORS[0]; // Black
  }
  if (
    lower.includes('white') ||
    lower.includes('chalk') ||
    lower.includes('ivory') ||
    lower.includes('bone') ||
    lower.includes('mist')
  ) {
    return STANDARD_SHOE_COLORS[1]; // White
  }
  if (
    lower.includes('orange') ||
    lower.includes('ember') ||
    lower.includes('amber') ||
    lower.includes('volt') ||
    lower.includes('clay') ||
    lower.includes('terracotta') ||
    lower.includes('sand')
  ) {
    return STANDARD_SHOE_COLORS[4]; // Orange
  }
  if (
    lower.includes('grey') ||
    lower.includes('gray') ||
    lower.includes('slate') ||
    lower.includes('graphite') ||
    lower.includes('pewter') ||
    lower.includes('silver') ||
    lower.includes('steel') ||
    lower.includes('titanium') ||
    lower.includes('stone') ||
    lower.includes('ash')
  ) {
    return STANDARD_SHOE_COLORS[3]; // Grey
  }

  return STANDARD_SHOE_COLORS[0];
}
