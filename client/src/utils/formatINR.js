// src/utils/formatINR.js
// Keeps old function name but supports any currency via Intl

export function formatINR(amount, currency = "INR") {
  if (amount === undefined || amount === null) return currency === "INR" ? "₹0" : `${currency}0`;
  const num = Number(amount) || 0;

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch (error) {
    console.error("Currency format error:", error);
    // fallback basic formatting
    return `${currency} ${num.toFixed(2)}`;
  }
}
