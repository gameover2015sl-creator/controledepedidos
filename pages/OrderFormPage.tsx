import React, { useState, useEffect, useMemo } from 'react';
import { Order, Supplier, CNPJ, PaymentType, PaymentStatus, OrderStatus, CnpjDistribution } from '../types';
import { Page, OrderFormMode } from '../App';
import { Button, Input, Select, Label, Card, Textarea } from '../components/ui';
import { PlusCircleIcon, TrashIcon, XIcon } from '../components/icons';
import { formatCurrency } from '../lib/utils';

interface OrderFormPageProps {
    mode: OrderFormMode;
    initialOrder: Order | null;
    onSave: (order: Order) => void;
    navigateTo: (page: Page) => void;
    suppliers: Supplier[];
    cnpjs: CNPJ[];
}

const getInitialFormData = (initialOrder: Order | null, mode: OrderFormMode): Omit<Order, 'history'> => {
    const defaults = {
        id: `o${Date.now()}`,
        supplierId: '',
        totalValue: 0,
        paymentDetails: {
            type: PaymentType.Pix,
            status: PaymentStatus.Pendente,
            installments: 1
        },
        cnpjDistribution: [],
        orderDate: new Date().toISOString().split('T')[0],
        expectedDeliveryDate: new Date().toISOString().split('T')[0],
        status: OrderStatus.Pendente,
        attachments: [],
    };

    if (!initialOrder) return defaults;
    
    if (mode === 'duplicate') {
        return {
            ...initialOrder,
            id: `o${Date.now()}`, // new ID
            orderDate: new Date().toISOString().split('T')[0], // today's date
            status: OrderStatus.Pendente, // reset status
            attachments: [], // don't duplicate attachments
             paymentDetails: {
                ...initialOrder.paymentDetails,
                status: PaymentStatus.Pendente, // reset payment status
            },
        };
    }
    
    return initialOrder;
}


export const OrderFormPage: React.FC<OrderFormPageProps> = ({ mode, initialOrder, onSave, navigateTo, suppliers, cnpjs }) => {
    const [formData, setFormData] = useState<Omit<Order, 'history'>>(() => getInitialFormData(initialOrder, mode));
    const [error, setError] = useState<string>('');

    useEffect(() => {
        setFormData(getInitialFormData(initialOrder, mode));
    }, [initialOrder, mode]);
    
    const distributedValue = useMemo(() => {
        return formData.cnpjDistribution.reduce((sum, dist) => sum + dist.value, 0);
    }, [formData.cnpjDistribution]);

    const remainingValue = useMemo(() => {
        return formData.totalValue - distributedValue;
    }, [formData.totalValue, distributedValue]);


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            paymentDetails: {
                ...prev.paymentDetails,
                [name]: name === 'installments' ? parseInt(value, 10) : value,
            }
        }));
    };
    
    const handleCnpjChange = (index: number, field: keyof CnpjDistribution, value: string) => {
        const newDistribution = [...formData.cnpjDistribution];
        const numValue = field === 'value' ? parseFloat(value) || 0 : value;
        newDistribution[index] = { ...newDistribution[index], [field]: numValue };
        setFormData(prev => ({ ...prev, cnpjDistribution: newDistribution }));
    };

    const addCnpjRow = () => {
        const newDistribution: CnpjDistribution = { cnpjId: '', value: 0 };
        setFormData(prev => ({
            ...prev,
            cnpjDistribution: [...prev.cnpjDistribution, newDistribution]
        }));
    };

    const removeCnpjRow = (index: number) => {
        const newDistribution = formData.cnpjDistribution.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, cnpjDistribution: newDistribution }));
    };
    
    const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            // FIX: Add explicit File type to the 'file' parameter to fix type inference issue.
            const readers = files.map((file: File) => {
                return new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
            });
            Promise.all(readers).then(base64Files => {
                 setFormData(prev => ({...prev, attachments: [...prev.attachments, ...base64Files]}));
            });
        }
    };
    
    const removeAttachment = (index: number) => {
        setFormData(prev => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== index)}));
    }


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!formData.supplierId) {
            setError('Por favor, selecione um fornecedor.');
            return;
        }
        if (formData.totalValue <= 0) {
            setError('O valor total do pedido deve ser maior que zero.');
            return;
        }
        if (formData.cnpjDistribution.length === 0) {
            setError('Adicione pelo menos uma distribuição por CNPJ.');
            return;
        }
         if (Math.abs(remainingValue) > 0.001) { // Use a tolerance for float comparison
            setError(`A soma da distribuição ( ${formatCurrency(distributedValue)} ) não corresponde ao valor total do pedido.`);
            return;
        }
        if(formData.cnpjDistribution.some(d => !d.cnpjId || d.value <= 0)) {
            setError('Todos os CNPJs na distribuição devem ser selecionados e ter um valor maior que zero.');
            return;
        }
        
        const finalOrder: Order = {
            ...formData,
            history: initialOrder?.history || []
        };
        onSave(finalOrder);
    };

    const pageTitle = mode === 'new' ? "Novo Pedido" : mode === 'edit' ? "Editar Pedido" : "Duplicar Pedido";

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h1 className="text-2xl font-bold">{pageTitle}</h1>

            <Card>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="supplierId">Fornecedor / Marca</Label>
                        <Select id="supplierId" name="supplierId" value={formData.supplierId} onChange={handleInputChange} required>
                            <option value="">Selecione um fornecedor</option>
                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="totalValue">Valor Total do Pedido</Label>
                        <Input id="totalValue" name="totalValue" type="number" step="0.01" value={formData.totalValue} onChange={(e) => setFormData(prev => ({ ...prev, totalValue: parseFloat(e.target.value) || 0 }))} required />
                    </div>
                </div>
            </Card>

            <Card>
                <h2 className="text-lg font-bold mb-3">Distribuição por CNPJ</h2>
                <div className="space-y-3">
                    {formData.cnpjDistribution.map((dist, index) => (
                        <div key={index} className="grid grid-cols-10 gap-2 items-center">
                            <div className="col-span-5">
                                <Label htmlFor={`cnpjId-${index}`} className="sr-only">CNPJ</Label>
                                <Select id={`cnpjId-${index}`} value={dist.cnpjId} onChange={(e) => handleCnpjChange(index, 'cnpjId', e.target.value)} required>
                                    <option value="">Selecione CNPJ</option>
                                    {cnpjs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </Select>
                            </div>
                            <div className="col-span-4">
                                <Label htmlFor={`value-${index}`} className="sr-only">Valor</Label>
                                <Input id={`value-${index}`} type="number" step="0.01" value={dist.value} onChange={(e) => handleCnpjChange(index, 'value', e.target.value)} required placeholder="Valor" />
                            </div>
                            <div className="col-span-1">
                                <button type="button" onClick={() => removeCnpjRow(index)} className="p-2 text-destructive hover:bg-destructive/10 rounded-full">
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                    <Button type="button" variant="secondary" onClick={addCnpjRow} className="w-auto px-4 py-2 text-sm">
                        <PlusCircleIcon className="w-4 h-4 mr-2" /> Adicionar CNPJ
                    </Button>
                </div>
                {formData.totalValue > 0 && (
                    <div className={`mt-4 text-sm font-semibold p-2 rounded-md ${remainingValue !== 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {remainingValue > 0 ? `Falta distribuir: ${formatCurrency(remainingValue)}` : remainingValue < 0 ? `Excedeu: ${formatCurrency(Math.abs(remainingValue))}` : 'Valor distribuído corretamente'}
                    </div>
                )}
            </Card>
            
             <Card>
                <h2 className="text-lg font-bold mb-3">Detalhes do Pagamento</h2>
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <Label htmlFor="type">Forma</Label>
                        <Select id="type" name="type" value={formData.paymentDetails.type} onChange={handlePaymentChange}>
                            {Object.values(PaymentType).map(type => <option key={type} value={type}>{type}</option>)}
                        </Select>
                    </div>
                     <div>
                        <Label htmlFor="status">Status</Label>
                        <Select id="status" name="status" value={formData.paymentDetails.status} onChange={handlePaymentChange}>
                            {Object.values(PaymentStatus).map(status => <option key={status} value={status}>{status}</option>)}
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="installments">Parcelas</Label>
                        <Input id="installments" name="installments" type="number" min="1" value={formData.paymentDetails.installments || 1} onChange={handlePaymentChange} />
                    </div>
                     {formData.paymentDetails.type === PaymentType.Prazo && (
                        <div className="col-span-2">
                            <Label htmlFor="terms">Prazo (Ex: 21/28/35 dias)</Label>
                            <Input id="terms" name="terms" value={formData.paymentDetails.terms || ''} onChange={handlePaymentChange} />
                        </div>
                    )}
                </div>
            </Card>

            <Card>
                <h2 className="text-lg font-bold mb-3">Datas e Status</h2>
                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <Label htmlFor="orderDate">Data do Pedido</Label>
                        <Input id="orderDate" name="orderDate" type="date" value={formData.orderDate} onChange={handleInputChange} required />
                    </div>
                     <div>
                        <Label htmlFor="expectedDeliveryDate">Previsão de Entrega</Label>
                        <Input id="expectedDeliveryDate" name="expectedDeliveryDate" type="date" value={formData.expectedDeliveryDate} onChange={handleInputChange} required />
                    </div>
                    <div className="col-span-2">
                        <Label htmlFor="status">Status do Pedido</Label>
                        <Select id="status" name="status" value={formData.status} onChange={handleInputChange}>
                            {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </Select>
                    </div>
                 </div>
            </Card>

            <Card>
                <h2 className="text-lg font-bold mb-3">Anexos (Fotos, Notas)</h2>
                <Input type="file" onChange={handleAttachment} multiple accept="image/*,.pdf" />
                {formData.attachments.length > 0 && (
                     <div className="mt-4 grid grid-cols-3 gap-2">
                        {formData.attachments.map((att, index) => (
                            <div key={index} className="relative">
                                <img src={att} alt={`Anexo ${index+1}`} className="w-full h-24 object-cover rounded-md" />
                                <button type="button" onClick={() => removeAttachment(index)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5">
                                    <XIcon className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {error && <p className="text-destructive text-sm font-semibold p-3 bg-destructive/10 rounded-md">{error}</p>}

            <div className="space-y-2 pt-4">
                <Button type="submit">Salvar Pedido</Button>
                <Button type="button" variant="secondary" onClick={() => navigateTo(initialOrder ? 'orderDetails' : 'dashboard', initialOrder?.id)}>Cancelar</Button>
            </div>
        </form>
    );
};
