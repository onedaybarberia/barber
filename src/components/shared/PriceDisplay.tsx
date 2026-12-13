interface PriceDisplayProps {
  amount: number | string;
  currency?: string;
  className?: string;
}

export function PriceDisplay({
  amount,
  currency = "MXN",
  className,
}: PriceDisplayProps) {
  const formatted = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount));

  return (
    <span className={className ?? "price"}>
      {formatted}
    </span>
  );
}
