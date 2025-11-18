import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Order, User, Supplier, CNPJ, OrderStatus, PaymentStatus, PaymentType, CnpjDistribution, HistoryLog } from './types';
import { MOCK_ORDERS, USERS, SUPPLIERS, CNPJS } from './constants';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderDetailsPage } from './pages/OrderDetailsPage';
import { OrderFormPage } from './pages/OrderFormPage';
import { SettingsPage } from './pages/SettingsPage';
import { Layout } from './components/Layout';
import { ManagementModal } from './components/ManagementModal';


// --- App State & Logic ---
export type Page = 'login' | 'dashboard' | 'orders' | 'orderDetails' | 'orderForm' | 'settings';
export type OrderFormMode = 'new' | 'edit' | 'duplicate';

type ModalType = 'supplier' | 'cnpj';
interface ModalState {
    isOpen: boolean;
    type: ModalType | null;
    mode: 'new' | 'edit';
    data: Supplier | CNPJ | null;
}


const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [page, setPage] = useState<Page>('login');
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [orderFormMode, setOrderFormMode] = useState<OrderFormMode>('new');
    const [modalState, setModalState] = useState<ModalState>({ isOpen: false, type: null, mode: 'new', data: null });

    // In a real app, this data would come from an API
    const [orders, setOrders] = useState<Order[]>(() => {
        const savedOrders = localStorage.getItem('orders');
        return savedOrders ? JSON.parse(savedOrders) : MOCK_ORDERS;
    });
    const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
        const savedSuppliers = localStorage.getItem('suppliers');
        return savedSuppliers ? JSON.parse(savedSuppliers) : SUPPLIERS;
    });
    const [cnpjs, setCnpjs] = useState<CNPJ[]>(() => {
        const savedCnpjs = localStorage.getItem('cnpjs');
        return savedCnpjs ? JSON.parse(savedCnpjs) : CNPJS;
    });
    
    // Simple state persistence
    useEffect(() => {
        const loggedInUser = localStorage.getItem('currentUser');
        if (loggedInUser) {
            setCurrentUser(JSON.parse(loggedInUser));
            setPage('dashboard');
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('orders', JSON.stringify(orders));
    }, [orders]);

    useEffect(() => {
        localStorage.setItem('suppliers', JSON.stringify(suppliers));
    }, [suppliers]);
    
    useEffect(() => {
        localStorage.setItem('cnpjs', JSON.stringify(cnpjs));
    }, [cnpjs]);


    const handleLogin = (name: string, pass: string) => {
        const user = USERS.find(u => u.name.toLowerCase() === name.toLowerCase() && u.password === pass);
        if (user) {
            setCurrentUser(user);
            localStorage.setItem('currentUser', JSON.stringify(user));
            setPage('dashboard');
            return true;
        }
        return false;
    };

    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('currentUser');
        setPage('login');
    };

    const navigateTo = useCallback((p: Page, orderId: string | null = null, mode: OrderFormMode = 'new') => {
        if (p === 'orderForm') {
             setSelectedOrderId(orderId); // Can be null for new
             setOrderFormMode(mode);
        } else {
            setSelectedOrderId(orderId);
        }
        setPage(p);
    }, []);


    const saveOrder = (order: Order) => {
        const existingIndex = orders.findIndex(o => o.id === order.id);
        const user = currentUser?.name || 'System';
        
        const createLog = (action: string): HistoryLog => ({
            timestamp: new Date().toISOString(),
            user,
            action
        });

        if (existingIndex > -1) {
            const updatedOrders = [...orders];
            const oldOrder = updatedOrders[existingIndex];
            const newHistory = [...oldOrder.history, createLog('Pedido Editado')];
            updatedOrders[existingIndex] = {...order, history: newHistory};
            setOrders(updatedOrders);
        } else {
            const newHistory = [createLog('Pedido Criado')];
            setOrders(prev => [...prev, {...order, history: newHistory}]);
        }
        navigateTo('orders');
    };
    
    const duplicateOrder = (orderId: string) => {
        const orderToDuplicate = orders.find(o => o.id === orderId);
        if (orderToDuplicate) {
            navigateTo('orderForm', orderToDuplicate.id, 'duplicate');
        }
    };

    const deleteOrder = (orderId: string) => {
        setOrders(orders.filter(o => o.id !== orderId));
        if (page === 'orderDetails' && selectedOrderId === orderId) {
            navigateTo('orders');
        }
    };

    const openModal = (type: ModalType, mode: 'new' | 'edit', data: Supplier | CNPJ | null = null) => {
        setModalState({ isOpen: true, type, mode, data });
    };

    const closeModal = () => setModalState({ isOpen: false, type: null, mode: 'new', data: null });

    const handleSaveEntity = (type: ModalType, data: Supplier | CNPJ) => {
        if (type === 'supplier') {
            setSuppliers(prev => {
                const index = prev.findIndex(b => b.id === data.id);
                if (index > -1) {
                    const newSuppliers = [...prev];
                    newSuppliers[index] = data as Supplier;
                    return newSuppliers;
                }
                return [...prev, data as Supplier];
            });
        } else if (type === 'cnpj') {
            setCnpjs(prev => {
                const index = prev.findIndex(b => b.id === data.id);
                if (index > -1) {
                    const newCnpjs = [...prev];
                    newCnpjs[index] = data as CNPJ;
                    return newCnpjs;
                }
                return [...prev, data as CNPJ];
            });
        }
        closeModal();
    };

    const handleDeleteEntity = (type: ModalType, id: string) => {
        if (type === 'supplier') {
            if (orders.some(o => o.supplierId === id)) {
                alert('Não é possível excluir o fornecedor pois ele está sendo usado em um pedido.');
                return;
            }
            setSuppliers(prev => prev.filter(s => s.id !== id));
        } else if (type === 'cnpj') {
            if (orders.some(o => o.cnpjDistribution.some(d => d.cnpjId === id))) {
                alert('Não é possível excluir o CNPJ pois ele está sendo usado em um pedido.');
                return;
            }
            setCnpjs(prev => prev.filter(c => c.id !== id));
        }
        closeModal();
    };


    const selectedOrder = useMemo(() => {
        return orders.find(o => o.id === selectedOrderId) || null;
    }, [selectedOrderId, orders]);

    const renderPage = () => {
        if (!currentUser) return <LoginPage onLogin={handleLogin} />;
        
        const mainContent = () => {
            switch (page) {
                case 'dashboard':
                    return <DashboardPage orders={orders} navigateTo={navigateTo} suppliers={suppliers} cnpjs={cnpjs} deleteOrder={deleteOrder} />;
                case 'orders':
                    return <OrdersPage orders={orders} navigateTo={navigateTo} suppliers={suppliers} cnpjs={cnpjs}/>;
                case 'orderDetails':
                    return selectedOrder && <OrderDetailsPage order={selectedOrder} navigateTo={navigateTo} suppliers={suppliers} cnpjs={cnpjs} onDelete={deleteOrder} onDuplicate={duplicateOrder}/>;
                case 'orderForm':
                    return <OrderFormPage 
                                mode={orderFormMode} 
                                initialOrder={selectedOrder} 
                                onSave={saveOrder} 
                                navigateTo={navigateTo}
                                suppliers={suppliers}
                                cnpjs={cnpjs}
                            />;
                case 'settings':
                    return <SettingsPage 
                        suppliers={suppliers}
                        cnpjs={cnpjs}
                        onAdd={type => openModal(type, 'new')}
                        onEdit={(type, data) => openModal(type, 'edit', data)}
                    />;
                default:
                    return <DashboardPage orders={orders} navigateTo={navigateTo} suppliers={suppliers} cnpjs={cnpjs} deleteOrder={deleteOrder}/>;
            }
        };

        return (
             <Layout currentUser={currentUser} onLogout={handleLogout} activePage={page} navigateTo={navigateTo}>
                {mainContent()}
                {modalState.isOpen && (
                    <ManagementModal
                        type={modalState.type!}
                        mode={modalState.mode}
                        initialData={modalState.data}
                        onClose={closeModal}
                        onSave={handleSaveEntity}
                        onDelete={handleDeleteEntity}
                    />
                )}
            </Layout>
        );
    };

    return renderPage();
};

export default App;