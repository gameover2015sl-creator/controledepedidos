import React from 'react';
import { User } from '../types';
import { Page } from '../App';
import { HomeIcon, PackageIcon, PlusCircleIcon, SettingsIcon, LogOutIcon } from './icons';

const Header: React.FC<{ currentUser: User; onLogout: () => void }> = ({ currentUser, onLogout }) => {
    return (
        <header className="flex items-center justify-between p-4 border-b border-primary-foreground/10 sticky top-0 bg-primary/80 backdrop-blur-sm z-10">
            <div>
                <h1 className="text-lg font-semibold">Olá, {currentUser.name}</h1>
            </div>
            <button onClick={onLogout} className="p-2 rounded-full hover:bg-secondary" aria-label="Sair">
                <LogOutIcon className="w-6 h-6" />
            </button>
        </header>
    );
};

const BottomNav: React.FC<{ activePage: Page; navigateTo: (page: Page) => void }> = ({ activePage, navigateTo }) => {
    const navItems = [
        { page: 'dashboard', icon: HomeIcon, label: 'Início' },
        { page: 'orders', icon: PackageIcon, label: 'Pedidos' },
        { page: 'orderForm', icon: PlusCircleIcon, label: 'Novo Pedido' },
        { page: 'settings', icon: SettingsIcon, label: 'Ajustes' },
    ];

    const isCurrentPage = (itemPage: string) => {
        if (itemPage === 'orders' && (activePage === 'orderDetails' || activePage === 'orderForm')) return true;
        if (itemPage === 'dashboard' && activePage === 'dashboard') return true;
        if (itemPage === 'settings' && activePage === 'settings') return true;
        if (itemPage === 'orderForm' && activePage === 'orderForm') return true;
        return false;
    }


    return (
        <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-secondary border-t border-primary-foreground/10 z-10">
            <div className="flex justify-around">
                {navItems.map(item => (
                    <button
                        key={item.page}
                        onClick={() => navigateTo(item.page as Page)}
                        className={`flex flex-col items-center justify-center w-full pt-3 pb-2 text-xs transition-colors ${isCurrentPage(item.page) ? 'text-accent' : 'text-primary-foreground/60 hover:text-primary-foreground'}`}
                    >
                        <item.icon className="w-6 h-6 mb-1" />
                        <span>{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};


interface LayoutProps {
    children: React.ReactNode;
    currentUser: User;
    onLogout: () => void;
    activePage: Page;
    navigateTo: (page: Page) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentUser, onLogout, activePage, navigateTo }) => {
    return (
        <div className="flex flex-col h-screen max-w-lg mx-auto bg-primary">
            <Header currentUser={currentUser} onLogout={onLogout} />
            <main className="flex-1 overflow-y-auto p-4 pb-24">
                {children}
            </main>
            <BottomNav activePage={activePage} navigateTo={navigateTo} />
        </div>
    );
};
