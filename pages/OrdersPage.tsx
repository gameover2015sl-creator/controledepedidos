import React, { useState, useMemo } from 'react';
import { Order, Supplier, CNPJ, OrderStatus, PaymentType, PaymentStatus } from '../types';
import { Page } from '../App';
import { formatCurrency, getStatusColor, formatDate } from '../lib/utils';
import { Card, Input, Select, Button, Label } from '../components/ui';
import { ChevronRightIcon, FilterIcon, XIcon } from '../components/icons';

const OrderListItem: React.FC<{ order: Order; supplierName: string; onClick: () => void }> = ({ order, supplierName, onClick }) => (
    <Card onClick={onClick} className="flex items-center justify-between cursor-pointer hover:bg-secondary/90 transition-colors">
        <div>
            <p className="font-semibold">{supplierName}</p>
            <p className="text-sm text-primary-foreground/70">{formatCurrency(order.totalValue)}</p>
             <p className="text-xs text-primary-foreground/50 mt-1">{formatDate(order.orderDate)}</p>
        </div>
        <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                {order.status}
            </span>
            <ChevronRightIcon className="w-5 h-5 text-primary-foreground/50" />
        </div>
    </Card>
);

interface OrdersPageProps {
    orders: Order[];
    navigateTo: (page: Page, orderId?: string) => void;
    suppliers: Supplier[];
    cnpjs: CNPJ[];
}

interface Filters {
    startDate: string;
    endDate: string;
    supplierId: string;
    cnpjId: string;
    paymentType: string;
    paymentStatus: string;
    orderStatus: string;
}


export const OrdersPage: React.FC<OrdersPageProps> = ({ orders, navigateTo, suppliers, cnpjs }) => {
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<Filters>({
        startDate: '',
        endDate: '',
        supplierId: 'all',
        cnpjId: 'all',
        paymentType: 'all',
        paymentStatus: 'all',
        orderStatus: 'all'
    });

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({...prev, [e.target.name]: e.target.value}));
    }

    const clearFilters = () => {
         setFilters({
            startDate: '',
            endDate: '',
            supplierId: 'all',
            cnpjId: 'all',
            paymentType: 'all',
            paymentStatus: 'all',
            orderStatus: 'all'
        });
        setShowFilters(false);
    }

    const filteredOrders = useMemo(() => {
        return [...orders]
            .filter(order => {
                if (filters.startDate && order.orderDate < filters.startDate) return false;
                if (filters.endDate && order.orderDate > filters.endDate) return false;
                if (filters.supplierId !== 'all' && order.supplierId !== filters.supplierId) return false;
                if (filters.cnpjId !== 'all' && !order.cnpjDistribution.some(d => d.cnpjId === filters.cnpjId)) return false;
                if (filters.paymentType !== 'all' && order.paymentDetails.type !== filters.paymentType) return false;
                if (filters.paymentStatus !== 'all' && order.paymentDetails.status !== filters.paymentStatus) return false;
                if (filters.orderStatus !== 'all' && order.status !== filters.orderStatus) return false;
                return true;
            })
            .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    }, [orders, filters]);

    const activeFilterCount = Object.values(filters).filter(value => value && value !== 'all').length;


    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Todos os Pedidos</h1>
                <Button onClick={() => setShowFilters(!showFilters)} variant="secondary" className="w-auto px-4 py-2 relative">
                    <FilterIcon className="w-5 h-5 mr-2" />
                    Filtros
                    {activeFilterCount > 0 && <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">{activeFilterCount}</span>}
                </Button>
            </div>

            {showFilters && (
                <Card className="mb-4 space-y-4 animate-fade-in">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="startDate">De</Label>
                            <Input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} />
                        </div>
                        <div>
                             <Label htmlFor="endDate">Até</Label>
                            <Input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} />
                        </div>
                         <div>
                            <Label htmlFor="supplierId">Fornecedor</Label>
                            <Select name="supplierId" value={filters.supplierId} onChange={handleFilterChange}>
                                <option value="all">Todos</option>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="cnpjId">CNPJ</Label>
                            <Select name="cnpjId" value={filters.cnpjId} onChange={handleFilterChange}>
                                <option value="all">Todos</option>
                                {cnpjs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="orderStatus">Status Pedido</Label>
                            <Select name="orderStatus" value={filters.orderStatus} onChange={handleFilterChange}>
                                <option value="all">Todos</option>
                                {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="paymentStatus">Status Pagamento</Label>
                            <Select name="paymentStatus" value={filters.paymentStatus} onChange={handleFilterChange}>
                                <option value="all">Todos</option>
                                {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                            </Select>
                        </div>
                         <div className="col-span-2">
                            <Label htmlFor="paymentType">Forma Pagamento</Label>
                            <Select name="paymentType" value={filters.paymentType} onChange={handleFilterChange}>
                                <option value="all">Todas</option>
                                {Object.values(PaymentType).map(s => <option key={s} value={s}>{s}</option>)}
                            </Select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                         <Button onClick={clearFilters} variant="secondary" className="w-auto px-4 py-2">
                           <XIcon className="w-4 h-4 mr-2"/> Limpar
                        </Button>
                    </div>
                </Card>
            )}

            <div className="space-y-3">
                {filteredOrders.length > 0 ? filteredOrders.map(order => (
                    <OrderListItem
                        key={order.id}
                        order={order}
                        supplierName={suppliers.find(s => s.id === order.supplierId)?.name || 'N/A'}
                        onClick={() => navigateTo('orderDetails', order.id)}
                    />
                )) : (
                    <Card className="text-center py-8">
                        <p className="text-primary-foreground/60">Nenhum pedido encontrado com os filtros selecionados.</p>
                    </Card>
                )}
            </div>
        </div>
    )
};
