
type MoneyCardProps = {
  title: string;
  amount: string;
  description: string;
  variant?: "peach" | "sage" | "lavender" | "butter";
};

const cardStyles = {
  peach: "mo-card-peach",
  sage: "mo-card-sage",
  lavender: "mo-card-lavender",
  butter: "bg-[var(--mo-butter)]",
};

export function MoneyCard({
  title,
  amount,
  description,
  variant = "peach",
}: MoneyCardProps) {
  return (
    <div className={cardStyles[variant]}>
      <p className="text-xs font-bold text-[#938983]">
        {title}
      </p>

      <h2 className="mt-2 text-2xl font-extrabold text-[#34302E]">
        {amount}
      </h2>

      <p className="mt-1 text-xs text-[#938983]">
        {description}
      </p>
    </div>
  );
}
