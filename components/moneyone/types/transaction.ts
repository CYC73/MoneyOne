
export type TransactionType =
  | "income"
  | "expense"
  | "transfer"
  | "refund";

export type Transaction = {
  id?: string;

  type: TransactionType;

  amount: number;

  merchant: string;

  description: string;

  category: string;

  date: string;

  confidence?: number;
};
