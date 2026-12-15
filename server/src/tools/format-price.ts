const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  trailingZeroDisplay: "stripIfInteger",
});

export function formatRupees(paise: number): string {
  return inr.format(paise / 100);
}
