import { throwFeatureNotSupported } from "@/lib/api/not-supported";

export type InvoiceDto = {
  id: string;
  amount: number;
  currency?: string;
  status?: string;
  createdAt?: string;
  dueAt?: string;
  paidAt?: string;
};

export const invoicesApi = {
  listInvoices: () => throwFeatureNotSupported("invoices.list"),
  getInvoiceById: (_invoiceId: string) => throwFeatureNotSupported("invoices.getById"),
  downloadInvoice: (_invoiceId: string) => throwFeatureNotSupported("invoices.download"),
};
