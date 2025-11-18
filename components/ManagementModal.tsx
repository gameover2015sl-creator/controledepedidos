import React, { useState, useEffect } from 'react';
import { Supplier, CNPJ } from '../types';
import { Button, Input, Label } from './ui';
import { XIcon } from './icons';

type ModalType = 'supplier' | 'cnpj';

interface ManagementModalProps {
    type: ModalType;
    mode: 'new' | 'edit';
    initialData: Supplier | CNPJ | null;
    onClose: () => void;
    onSave: (type: ModalType, data: Supplier | CNPJ) => void;
    onDelete: (type: ModalType, id: string) => void;
}

export const ManagementModal: React.FC<ManagementModalProps> = ({ type, mode, initialData, onClose, onSave, onDelete }) => {
    const [name, setName] = useState('');
    const [number, setNumber] = useState('');
    const [creditLimit, setCreditLimit] = useState<number | undefined>(undefined);

    useEffect(() => {
        setName(initialData?.name || '');
        if (type === 'cnpj' && initialData) {
            setNumber((initialData as CNPJ).number || '');
        }
        if (type === 'supplier' && initialData) {
            setCreditLimit((initialData as Supplier).creditLimit);
        }
    }, [initialData, type]);


    const title = `${mode === 'new' ? 'Adicionar' : 'Editar'} ${type === 'supplier' ? 'Fornecedor' : 'CNPJ'}`;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const id = initialData?.id || `id-${Date.now()}`;
        if (type === 'cnpj') {
            onSave(type, { id, name, number } as CNPJ);
        } else {
            onSave(type, { id, name, creditLimit } as Supplier);
        }
    }
    
    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-secondary p-6 rounded-xl w-full max-w-sm shadow-2xl animate-slide-up">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold">{title}</h2>
                        <button type="button" onClick={onClose} className="p-1 rounded-full text-primary-foreground/60 hover:bg-primary-foreground/10" aria-label="Fechar">
                            <XIcon className="w-5 h-5" />
                        </button>
                    </div>
                    <div>
                        <Label htmlFor="name">Nome</Label>
                        <Input id="name" value={name} onChange={e => setName(e.target.value)} required placeholder={type === 'supplier' ? 'Nome do Fornecedor/Marca' : 'Nome da Unidade'} />
                    </div>
                    {type === 'cnpj' && (
                        <div>
                            <Label htmlFor="number">Número do CNPJ</Label>
                            <Input id="number" value={number} onChange={e => setNumber(e.target.value)} required placeholder="00.000.000/0001-00" />
                        </div>
                    )}
                    {type === 'supplier' && (
                        <div>
                            <Label htmlFor="creditLimit">Limite de Crédito (Opcional)</Label>
                            <Input id="creditLimit" type="number" value={creditLimit || ''} onChange={e => setCreditLimit(e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="Ex: 50000" />
                        </div>
                    )}
                    <div className="flex gap-2 pt-2">
                        {mode === 'edit' && initialData && (
                             <Button type="button" variant="danger" onClick={() => onDelete(type, initialData.id)} className="mr-auto">Excluir</Button>
                        )}
                        <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
                        <Button type="submit">Salvar</Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
