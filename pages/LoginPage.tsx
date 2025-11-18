import React, { useState } from 'react';
import { Button, Input } from '../components/ui';
import { PackageIcon } from '../components/icons';

interface LoginPageProps {
    onLogin: (name: string, pass: string) => boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!onLogin(name, password)) {
            setError('Usuário ou senha inválidos.');
        } else {
            setError('');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-primary p-4">
            <div className="w-full max-w-sm text-center">
                <PackageIcon className="mx-auto h-16 w-16 text-accent" />
                <h1 className="text-3xl font-bold mt-4 text-primary-foreground">Controle de Pedidos</h1>
                <p className="text-primary-foreground/60 mt-2">Acesse sua conta para continuar</p>
                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                     <div>
                        <Input type="text" placeholder="Nome (Ex: Sergio)" value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                     <div>
                        <Input type="password" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    {error && <p className="text-destructive text-sm">{error}</p>}
                    <Button type="submit">Entrar</Button>
                </form>
            </div>
        </div>
    );
};
