export enum OrderStatus {
  Pendente = 'Pendente',
  Enviado = 'Enviado',
  Recebido = 'Recebido',
  Cancelado = 'Cancelado',
}

export enum PaymentType {
  Pix = 'Pix',
  Boleto = 'Boleto',
  Prazo = 'Prazo',
  Cheque = 'Cheque',
  Cartao = 'Cartão',
}

export enum PaymentStatus {
  Pago = 'Pago',
  Pendente = 'Pendente',
}

export interface Supplier {
  id: string;
  name: string;
  creditLimit?: number;
}

export interface CNPJ {
  id: string;
  number: string;
  name: string;
}

export interface PaymentDetails {
  type: PaymentType;
  installments?: number;
  terms?: string;
  status: PaymentStatus;
}

export interface CnpjDistribution {
  cnpjId: string;
  value: number;
}

export interface HistoryLog {
  timestamp: string;
  user: string;
  action: string;
}

export interface Order {
  id: string;
  supplierId: string;
  totalValue: number;
  paymentDetails: PaymentDetails;
  cnpjDistribution: CnpjDistribution[];
  orderDate: string;
  expectedDeliveryDate: string;
  status: OrderStatus;
  attachments: string[]; // For simplicity, we'll store data URLs of images
  history: HistoryLog[];
}

export interface User {
  id: string;
  name: string;
  password?: string; // Should not be stored in frontend in a real app
}
