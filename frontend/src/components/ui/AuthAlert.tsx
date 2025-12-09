import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm flex items-center gap-3 shadow-sm transition-all duration-300 ease-in-out",
  {
    variants: {
      variant: {
        success: "bg-gradient-to-r from-green-500/10 to-green-500/5 border-green-500/20 text-green-500",
        error: "bg-red-500/10 border-red-500/20 text-red-500 animate-shake",
        warning: "bg-yellow-500/10 border-yellow-500/20 text-yellow-500",
        info: "bg-blue-500/10 border-blue-500/20 text-blue-500",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

interface AuthAlertProps extends VariantProps<typeof alertVariants> {
  message: string;
  isVisible: boolean;
  onClose?: () => void;
  autoClose?: boolean;
}

export function AuthAlert({ variant, message, isVisible, onClose, autoClose = false }: AuthAlertProps) {
  const [show, setShow] = useState(isVisible);

  useEffect(() => {
    setShow(isVisible);
    if (isVisible && autoClose) {
      const timer = setTimeout(() => {
        setShow(false);
        if (onClose) onClose();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, autoClose, onClose]);

  if (!show) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5" />,
    error: <XCircle className="w-5 h-5" />,
    warning: <AlertTriangle className="w-5 h-5" />,
    info: message.includes("Loading") || message.includes("Wait") || message.includes("Creating") || message.includes("Logging") ? <Loader2 className="w-5 h-5 animate-spin" /> : <Info className="w-5 h-5" />,
  };

  return (
    <>
      <style>
        {`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
            20%, 40%, 60%, 80% { transform: translateX(4px); }
          }
          .animate-shake {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
          }
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-slide-down {
            animation: slideDown 0.3s ease-out forwards;
          }
        `}
      </style>
      <div className={cn(alertVariants({ variant }), "animate-slide-down")}>
        {icons[variant || 'info']}
        <span className="font-medium">{message}</span>
      </div>
    </>
  );
}
