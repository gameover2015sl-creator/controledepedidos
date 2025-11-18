import { Order, Supplier, CNPJ, User, OrderStatus, PaymentType, PaymentStatus } from './types';

export const USERS: User[] = [
  { id: 'u1', name: 'Sergio', password: 'Pc12345' },
];

export const SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Fornecedor X', creditLimit: 50000 },
  { id: 's2', name: 'Fornecedor Y', creditLimit: 100000 },
  { id: 's3', name: 'Marca A' },
  { id: 's4', name: 'Marca B' },
  { id: 's5', name: 'Marca C' },
];

export const CNPJS: CNPJ[] = [
  { id: 'c1', number: '11.111.111/0001-11', name: 'Unidade Centro' },
  { id: 'c2', number: '22.222.222/0001-22', name: 'Unidade Norte' },
  { id: 'c3', number: '33.333.333/0001-33', name: 'Unidade Sul' },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'o1',
    supplierId: 's1',
    totalValue: 40000,
    paymentDetails: {
      type: PaymentType.Prazo,
      terms: '21/28/35 dias',
      status: PaymentStatus.Pendente,
      installments: 3
    },
    cnpjDistribution: [
      { cnpjId: 'c1', value: 10000 },
      { cnpjId: 'c2', value: 20000 },
      { cnpjId: 'c3', value: 10000 },
    ],
    orderDate: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString().split('T')[0],
    expectedDeliveryDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString().split('T')[0],
    status: OrderStatus.Enviado,
    attachments: [],
    history: [
      { timestamp: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), user: 'Sergio', action: 'Pedido Criado' },
      { timestamp: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(), user: 'Sergio', action: 'Status alterado para Enviado' },
    ],
  },
  {
    id: 'o2',
    supplierId: 's4',
    totalValue: 15000,
    paymentDetails: {
      type: PaymentType.Boleto,
      status: PaymentStatus.Pago,
      installments: 1
    },
    cnpjDistribution: [
      { cnpjId: 'c1', value: 15000 },
    ],
    orderDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0],
    expectedDeliveryDate: new Date(new Date().setDate(new Date().getDate() + 20)).toISOString().split('T')[0],
    status: OrderStatus.Pendente,
    attachments: [],
    history: [
      { timestamp: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(), user: 'Sergio', action: 'Pedido Criado' },
    ],
  },
];
