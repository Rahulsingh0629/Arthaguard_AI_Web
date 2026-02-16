export function getStockLogo(symbol) {
  if (!symbol) return null;

  // NSE symbols are uppercase
  const cleanSymbol = symbol.toUpperCase();

  // Option 1: Tickertape CDN (works for most Indian stocks)
  return `https://assets.tickertape.in/stocks/${cleanSymbol}.png`;
}
