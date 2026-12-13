import api from "../config/api";
import { API_ENDPOINTS } from "../config/constant";
import type { InvoiceStatus, PaymentMethod } from "../../types";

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

export const invoiceService = {
  create: (payload: CreateInvoicePayload) =>
    api.post(API_ENDPOINTS.INVOICES, payload),

  getMyInvoices: () => api.get(`${API_ENDPOINTS.INVOICES}/my`),

  markPaid: (id: string) => api.put(`${API_ENDPOINTS.INVOICES}/${id}/pay`),

  cancel: (id: string) => api.put(`${API_ENDPOINTS.INVOICES}/${id}/cancel`),

  getAll: () => api.get(API_ENDPOINTS.INVOICES),

  getById: (id: string) => api.get(`${API_ENDPOINTS.INVOICES}/${id}`),

  updateStatus: (id: string, status: InvoiceStatus) =>
    api.put(`${API_ENDPOINTS.INVOICES}/${id}`, { status }),
};

