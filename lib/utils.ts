import { Order, Supplier, CNPJ } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// The autoTable function extends the jsPDF instance passed to it.
// We still need to augment the module to inform TypeScript about the
// `lastAutoTable` property that the plugin adds to the doc instance.
declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: { finalY: number };
  }
}

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'Pendente':
      return 'bg-yellow-100 text-yellow-800';
    case 'Enviado':
      return 'bg-blue-100 text-blue-800';
    case 'Recebido':
      return 'bg-green-100 text-green-800';
    case 'Cancelado':
      return 'bg-red-100 text-red-800';
    case 'Pago':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const generateOrderPdf = (
    order: Order, 
    suppliers: Supplier[], 
    cnpjs: CNPJ[]
) => {
  const doc = new jsPDF();

  const supplier = suppliers.find(s => s.id === order.supplierId)?.name || 'N/A';

  doc.setFontSize(18);
  doc.text(`Resumo do Pedido #${order.id.slice(0, 6)}`, 14, 22);

  doc.setFontSize(11);
  doc.setTextColor(100);

  const mainInfo = [
    ['Fornecedor', supplier],
    ['Data do Pedido', formatDate(order.orderDate)],
    ['Data Prevista de Entrega', formatDate(order.expectedDeliveryDate)],
    ['Status do Pedido', order.status],
    ['Valor Total', formatCurrency(order.totalValue)],
  ];
  
  autoTable(doc, {
    startY: 30,
    head: [['Campo', 'Valor']],
    body: mainInfo,
    theme: 'grid',
    headStyles: { fillColor: [22, 160, 133] },
  });

  doc.setFontSize(14);
  doc.text('Detalhes de Pagamento', 14, doc.lastAutoTable.finalY + 15);
  const paymentInfo = [
    ['Forma', order.paymentDetails.type],
    ['Status', order.paymentDetails.status],
    ['Parcelas', order.paymentDetails.installments?.toString() || 'N/A'],
    ['Prazo', order.paymentDetails.terms || 'N/A'],
  ];
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 20,
    head: [['Campo', 'Valor']],
    body: paymentInfo,
    theme: 'grid',
    headStyles: { fillColor: [22, 160, 133] },
  });


  doc.setFontSize(14);
  doc.text('Distribuição por CNPJ', 14, doc.lastAutoTable.finalY + 15);
  
  const distributionData = order.cnpjDistribution.map(d => {
    const cnpjInfo = cnpjs.find(c => c.id === d.cnpjId);
    return [
      cnpjInfo?.name || 'N/A',
      cnpjInfo?.number || 'N/A',
      formatCurrency(d.value)
    ];
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 20,
    head: [['Unidade', 'CNPJ', 'Valor']],
    body: distributionData,
    theme: 'striped',
    headStyles: { fillColor: [44, 62, 80] },
  });
  
  doc.save(`pedido_${order.id.slice(0, 6)}.pdf`);
};