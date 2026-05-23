import { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion'; // أو 'motion/react'

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  variant = 'light',
}: ModalProps) {
  
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const sizeClass = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' }[size];
  const isDark = variant === 'dark';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* الخلفية المظلمة الشفافة مع أنيميشن سلس */}
          <motion.div 
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose} 
          />
          
          {/* هيكل النافذة الرئيسي المتكيف */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0 }}
            className={`relative w-full ${sizeClass} rounded-2xl overflow-hidden border backdrop-blur-md transition-all ${
              isDark
                ? 'border-white/[0.08] bg-white/[0.02] shadow-[0_0_48px_rgba(245,158,11,0.1)]'
                : 'bg-white shadow-2xl border-slate-200'
            }`}
          >
            {/* هيدر النافذة */}
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDark ? 'border-white/[0.06]' : 'border-slate-100'
              }`}
            >
              <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {title}
              </h2>
              <button
                onClick={onClose}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDark 
                    ? 'text-slate-400 hover:bg-white/[0.06] hover:text-white' 
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <X size={18} />
              </button>
            </div>

            {/* محتوى النافذة الداخلي */}
            <div className="px-6 py-5 overflow-y-auto max-h-[80vh]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
