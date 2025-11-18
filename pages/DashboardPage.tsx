import React, { useMemo } from 'react';
import { Order, OrderStatus, Supplier, CNPJ } from '../types';
import { Page } from '../App';
import { formatCurrency, formatDate, getStatusColor } from '../lib/utils';
import { Card } from '../components/ui';
import { TrashIcon, ChevronRightIcon, PackageIcon } from '../components/icons';

const PendingOrderItem: React.FC<{ order: Order; supplierName: string; onDelete: (id: string) => void; onClick: () => void; }> = ({ order, supplierName, onDelete, onClick }) => {
    return (
        <Card onClick={onClick} className="relative cursor-pointer hover:bg-secondary/90 transition-colors">
            <div className="flex items-start justify-between">
                <div className="flex-1 pr-10">
                    <p className="font-bold text-lg">{supplierName}</p>
                    <p className="text-sm text-primary-foreground/70">{formatCurrency(order.totalValue)}</p>
                    <p className="text-xs text-primary-foreground/50 mt-1">Pedido: {formatDate(order.orderDate)}</p>
                </div>
                <div className={`absolute top-4 right-4 px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                    {order.status}
                </div>
            </div>
            <button
                onClick={(e) => { e.stopPropagation(); onDelete(order.id); }}
                className="absolute bottom-2 right-2 p-2 text-destructive hover:bg-destructive/10 rounded-full"
                aria-label="Excluir pedido"
            >
                <TrashIcon className="w-5 h-5" />
            </button>
        </Card>
    );
};

const OrderListItem: React.FC<{ order: Order; supplierName: string; onClick: () => void }> = ({ order, supplierName, onClick }) => (
    <Card onClick={onClick} className="flex items-center justify-between cursor-pointer hover:bg-secondary/90 transition-colors">
        <div>
            <p className="font-semibold">{supplierName}</p>
            <p className="text-sm text-primary-foreground/70">{formatCurrency(order.totalValue)}</p>
        </div>
        <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                {order.status}
            </span>
            <ChevronRightIcon className="w-5 h-5 text-primary-foreground/50" />
        </div>
    </Card>
);

interface DashboardPageProps {
    orders: Order[];
    navigateTo: (page: Page, orderId?: string) => void;
    suppliers: Supplier[];
    cnpjs: CNPJ[];
    deleteOrder: (id: string) => void
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ orders, navigateTo, suppliers, deleteOrder }) => {
    const pendingOrders = useMemo(() => orders.filter(o => o.status === OrderStatus.Pendente), [orders]);
    const recentOrders = useMemo(() => [...orders].sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()).slice(0, 3), [orders]);

    const monthlyStats = useMemo(() => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const ordersThisMonth = orders.filter(o => new Date(o.orderDate) >= startOfMonth);
        return {
            count: ordersThisMonth.length,
        };
    }, [orders]);

    return (
        <div className="space-y-6">
            <section>
                 <Card className="flex items-center space-x-4">
                    <div className="p-3 bg-accent/20 rounded-full">
                        <PackageIcon className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                        <p className="text-3xl font-bold">{monthlyStats.count}</p>
                        <p className="text-sm text-primary-foreground/70">Pedidos no mês</p>
                    </div>
                </Card>
            </section>
            
            <section>
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-xl font-bold">Pedidos Pendentes</h2>
                    <button onClick={() => navigateTo('orders')} className="text-sm font-semibold text-accent">Ver todos</button>
                </div>
                <div className="space-y-3">
                    {pendingOrders.length > 0 ? (
                        pendingOrders.slice(0, 3).map(order => (
                            <PendingOrderItem
                                key={order.id}
                                order={order}
                                supplierName={suppliers.find(s => s.id === order.supplierId)?.name || 'N/A'}
                                onDelete={deleteOrder}
                                onClick={() => navigateTo('orderDetails', order.id)}
                            />
                        ))
                    ) : (
                        <p className="text-primary-foreground/60 text-center py-4">Nenhum pedido pendente.</p>
                    )}
                </div>
            </section>

            <section>
                 <div className="flex justify-between items-center mb-2">
                    <h2 className="text-xl font-bold">Pedidos Recentes</h2>
                </div>
                <div className="space-y-3">
                     {recentOrders.length > 0 ? (
                        recentOrders.map(order => (
                            <OrderListItem
                                key={order.id}
                                order={order}
                                supplierName={suppliers.find(s => s.id === order.supplierId)?.name || 'N/A'}
                                onClick={() => navigateTo('orderDetails', order.id)}
                            />
                        ))
                    ) : (
                        <p className="text-primary-foreground/60 text-center py-4">Nenhum pedido recente.</p>
                    )}
                </div>
            </section>
        </div>
    );
};
