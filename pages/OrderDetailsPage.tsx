import React from 'react';
import { Order, Supplier, CNPJ } from '../types';
import { Page, OrderFormMode } from '../App';
import { formatCurrency, formatDate, getStatusColor, generateOrderPdf } from '../lib/utils';
import { Card, Button } from '../components/ui';
import { EditIcon, TrashIcon, CopyIcon, FileTextIcon, DollarSignIcon, CalendarIcon, PackageIcon, ClockIcon } from '../components/icons';

interface OrderDetailsPageProps {
    order: Order;
    navigateTo: (page: Page, orderId?: string, mode?: OrderFormMode) => void;
    suppliers: Supplier[];
    cnpjs: CNPJ[];
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
}

export const OrderDetailsPage: React.FC<OrderDetailsPageProps> = ({ order, navigateTo, suppliers, cnpjs, onDelete, onDuplicate }) => {
    const supplierName = suppliers.find(s => s.id === order.supplierId)?.name || 'N/A';

    const DetailItem: React.FC<{ icon: React.ElementType, label: string, value: string | React.ReactNode }> = ({ icon: Icon, label, value }) => (
        <div className="flex items-start space-x-3">
            <Icon className="w-5 h-5 mt-1 text-accent" />
            <div>
                <p className="text-sm text-primary-foreground/60">{label}</p>
                <p className="font-semibold">{value}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <p className="text-sm text-primary-foreground/60">Fornecedor / Marca</p>
                <h1 className="text-2xl font-bold">{supplierName}</h1>
                <p className="text-sm text-primary-foreground/60">Pedido #{order.id.slice(0, 6)}</p>
            </div>

            <Card className="space-y-4">
                <DetailItem icon={DollarSignIcon} label="Valor Total" value={formatCurrency(order.totalValue)} />
                <DetailItem icon={CalendarIcon} label="Data do Pedido" value={formatDate(order.orderDate)} />
                <DetailItem icon={CalendarIcon} label="Previsão de Entrega" value={formatDate(order.expectedDeliveryDate)} />
                <DetailItem
                    icon={PackageIcon}
                    label="Status do Pedido"
                    value={<span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>{order.status}</span>}
                />
            </Card>

            <Card>
                <h2 className="text-lg font-bold mb-3">Pagamento</h2>
                <div className="space-y-3">
                    <DetailItem icon={FileTextIcon} label="Forma" value={order.paymentDetails.type} />
                    <DetailItem
                        icon={DollarSignIcon}
                        label="Status"
                        value={<span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.paymentDetails.status)}`}>{order.paymentDetails.status}</span>}
                    />
                    {order.paymentDetails.installments && <DetailItem icon={CopyIcon} label="Parcelas" value={`${order.paymentDetails.installments}x`} />}
                    {order.paymentDetails.terms && <DetailItem icon={ClockIcon} label="Prazo" value={order.paymentDetails.terms} />}
                </div>
            </Card>

            <Card>
                <h2 className="text-lg font-bold mb-3">Distribuição por CNPJ</h2>
                <ul className="space-y-2">
                    {order.cnpjDistribution.map(dist => {
                        const cnpj = cnpjs.find(c => c.id === dist.cnpjId);
                        return (
                            <li key={dist.cnpjId} className="flex justify-between items-center text-sm">
                                <span>{cnpj?.name || 'N/A'}</span>
                                <span className="font-semibold">{formatCurrency(dist.value)}</span>
                            </li>
                        );
                    })}
                </ul>
            </Card>
            
             {order.attachments && order.attachments.length > 0 && (
                <Card>
                    <h2 className="text-lg font-bold mb-3">Anexos</h2>
                    <div className="grid grid-cols-3 gap-2">
                        {order.attachments.map((attachment, index) => (
                             <a key={index} href={attachment} target="_blank" rel="noopener noreferrer">
                                <img src={attachment} alt={`Anexo ${index + 1}`} className="w-full h-24 object-cover rounded-md" />
                            </a>
                        ))}
                    </div>
                </Card>
            )}

            <Card>
                 <h2 className="text-lg font-bold mb-3">Histórico de Alterações</h2>
                 <ul className="space-y-3 text-sm">
                    {order.history.slice().reverse().map((log, index) => (
                         <li key={index} className="flex items-start">
                             <div className="w-2 h-2 bg-accent rounded-full mt-1.5 mr-3"></div>
                             <div className="flex-1">
                                <p className="font-semibold">{log.action}</p>
                                <p className="text-xs text-primary-foreground/60">{log.user} em {new Date(log.timestamp).toLocaleString('pt-BR')}</p>
                             </div>
                         </li>
                    ))}
                 </ul>
            </Card>

            <div className="space-y-2 pt-4">
                <Button onClick={() => navigateTo('orderForm', order.id, 'edit')}>
                    <EditIcon className="w-5 h-5 mr-2" /> Editar
                </Button>
                <Button onClick={() => onDuplicate(order.id)} variant="secondary">
                    <CopyIcon className="w-5 h-5 mr-2" /> Duplicar
                </Button>
                <Button onClick={() => generateOrderPdf(order, suppliers, cnpjs)} variant="secondary">
                     <FileTextIcon className="w-5 h-5 mr-2" /> Baixar PDF
                </Button>
                <Button onClick={() => onDelete(order.id)} variant="danger">
                     <TrashIcon className="w-5 h-5 mr-2" /> Excluir
                </Button>
            </div>
        </div>
    );
};
