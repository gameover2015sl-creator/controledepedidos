import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string, onClick?: () => void }> = ({ children, className, onClick }) => (
    <div onClick={onClick} className={`bg-secondary rounded-xl shadow-sm p-4 ${className}`}>{children}</div>
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }> = ({ children, className, variant = 'primary', ...props }) => {
    const baseClasses = "w-full text-center py-3 px-4 rounded-lg font-semibold transition-transform transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center";
    const variantClasses = {
        primary: "bg-accent text-accent-foreground",
        secondary: "bg-primary-foreground/10 text-primary-foreground",
        danger: "bg-destructive text-destructive-foreground"
    };
    return <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>{children}</button>;
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className={`w-full p-3 bg-primary border border-primary-foreground/10 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none ${props.className}`} />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className={`w-full p-3 bg-primary border border-primary-foreground/10 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none appearance-none ${props.className}`}>
        {props.children}
    </select>
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea
    {...props}
    className={`w-full p-3 bg-primary border border-primary-foreground/10 rounded-lg focus:ring-2 focus:ring-accent focus:outline-none ${props.className}`}
  />
);


export const Label: React.FC<{ children: React.ReactNode; htmlFor?: string; className?: string }> = ({ children, htmlFor, className }) => (
    <label htmlFor={htmlFor} className={`block text-sm font-medium text-primary-foreground/70 mb-1 ${className}`}>{children}</label>
);
