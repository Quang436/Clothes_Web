import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { Invoice, InvoiceStatus, PaymentMethod } from "../../types";

export interface CreateInvoicePayload {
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
  create: (payload: CreateInvoicePayload) =>
    api.post<CreateInvoiceResponse>(API_ENDPOINTS.INVOICES, payload),

  getMyInvoices: () =>
    api.get<{ invoices: Invoice[] }>(`${API_ENDPOINTS.INVOICES}/my`),

  markPaid: (id: string) =>
    api.put<{ message: string; invoice: Invoice }>(
      `${API_ENDPOINTS.INVOICES}/${id}/pay`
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
