import React from 'react';
import { Supplier, CNPJ } from '../types';
import { Card, Button } from '../components/ui';
import { PlusCircleIcon, EditIcon } from '../components/icons';

type ModalType = 'supplier' | 'cnpj';

interface SettingsPageProps {
    suppliers: Supplier[];
    cnpjs: CNPJ[];
    onAdd: (type: ModalType) => void;
    onEdit: (type: ModalType, data: Supplier | CNPJ) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ suppliers, cnpjs, onAdd, onEdit }) => {
    
    const renderList = (
        type: ModalType,
        items: (Supplier | CNPJ)[],
        title: string
    ) => (
        <section>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{title}</h2>
                <Button onClick={() => onAdd(type)} className="w-auto px-4 py-2 text-sm flex items-center">
                    <PlusCircleIcon className="w-4 h-4 mr-2" /> Adicionar
                </Button>
            </div>
            <div className="space-y-3">
                {items.length > 0 ? items.map(item => (
                    <Card key={item.id} className="flex justify-between items-center">
                        <div>
                            <p className="font-semibold">{item.name}</p>
                            {type === 'cnpj' && <p className="text-sm text-primary-foreground/60">{(item as CNPJ).number}</p>}
                            {type === 'supplier' && (item as Supplier).creditLimit && (
                                <p className="text-xs text-primary-foreground/50">Limite: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format((item as Supplier).creditLimit!)}</p>
                            )}
                        </div>
                        <div className="flex space-x-2">
                            <button onClick={() => onEdit(type, item)} className="p-2 text-primary-foreground/70 hover:text-accent rounded-full hover:bg-primary" aria-label="Editar">
                                <EditIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </Card>
                )) : (
                    <Card className="text-center py-6">
                        <p className="text-primary-foreground/60">Nenhum item cadastrado.</p>
                    </Card>
                )}
            </div>
        </section>
    );

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold mb-6">Ajustes</h1>
            {renderList('supplier', suppliers, 'Fornecedores / Marcas')}
            {renderList('cnpj', cnpjs, 'CNPJs')}
        </div>
    );
};
