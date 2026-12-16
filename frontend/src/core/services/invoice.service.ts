import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { Invoice, InvoiceStatus, PaymentMethod } from "../../types";

export interface CreateInvoicePayload {
  recipientName: string;
  expectedTotal: number;
  couponCode?: string;
  items: Array<{
    productId: string;
    size: string;
    quantity: number;
  }>;
  address: string;
  phoneNumber: string;
  paymentMethod: PaymentMethod;
}

export interface CreateInvoiceResponse {
  message: string;
  invoice: Invoice;
  clientSecret?: string;
}

export interface InvoiceQueryParams {
  status?: InvoiceStatus;
  search?: string;
}

export const invoiceService = {
  getPaymentOptions: (signal?: AbortSignal) =>
    api.get<{ stripeMode: "test" | "live" | null }>(
      `${API_ENDPOINTS.INVOICES}/payment-options`, { signal }
    ),

  create: (payload: CreateInvoicePayload) =>
    api.post<CreateInvoiceResponse>(API_ENDPOINTS.INVOICES, payload),

  getMyInvoices: (signal?: AbortSignal) =>
    api.get<{ invoices: Invoice[] }>(`${API_ENDPOINTS.INVOICES}/my`, { signal }),

  syncPayment: (id: string, signal?: AbortSignal) =>
    api.put<{ invoice: Invoice; clientSecret?: string }>(
      `${API_ENDPOINTS.INVOICES}/${encodeURIComponent(id)}/pay`, {}, { signal }
    ),

  cancel: (id: string) =>
    api.put<{ message: string; invoice: Invoice }>(
      `${API_ENDPOINTS.INVOICES}/${id}/cancel`
    ),

  getAll: (params?: InvoiceQueryParams) =>
    api.get<{ invoices: Invoice[] }>(API_ENDPOINTS.INVOICES, { params }),

  getById: (id: string) =>
    api.get<{ invoice: Invoice }>(`${API_ENDPOINTS.INVOICES}/${id}`),

  updateStatus: (id: string, status: InvoiceStatus) =>
    api.put<{ message: string; invoice: Invoice }>(
      `${API_ENDPOINTS.INVOICES}/${id}`,
      { status }
    ),
};
