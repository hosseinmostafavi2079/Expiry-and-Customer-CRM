import React, { useState, useEffect } from 'react';
import { X, User, Phone, Mail, Building, CheckCircle2, AlertCircle } from 'lucide-react';
import { Customer } from '../types';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  customer?: Customer | null;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customer
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone);
      setEmail(customer.email);
      setCompany(customer.company);
      setStatus(customer.status);
    } else {
      setName('');
      setPhone('');
      setEmail('');
      setCompany('');
      setStatus('active');
    }
    setError('');
  }, [customer, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('نام و نام خانوادگی الزامی است');
      return;
    }
    if (!phone.trim()) {
      setError('شماره تماس الزامی است');
      return;
    }

    onSave({
      id: customer?.id || '',
      name,
      phone,
      email,
      company,
      status
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in" dir="rtl">
      <div className="w-full max-w-lg bg-white border border-slate-100 shadow-xl rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
            {customer ? 'ویرایش مشخصات مشتری' : 'افزودن مشتری جدید'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 text-sm font-bold">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">نام و نام خانوادگی <span className="text-rose-550">*</span></label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: امیرحسین رضایی"
                  className="w-full px-4 py-3.5 pr-10 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold transition-all"
                  required
                />
                <User className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Company */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">نام شرکت / صنف</label>
              <div className="relative">
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="مثال: شرکت نوین آریا"
                  className="w-full px-4 py-3.5 pr-10 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold transition-all"
                />
                <Building className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">شماره موبایل <span className="text-rose-550">*</span></label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="مثال: 09121234567"
                  className="w-full px-4 py-3.5 pr-10 font-mono text-left border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 focus:outline-none bg-slate-50/40 text-slate-850 text-xs font-semibold transition-all"
                  required
                />
                <Phone className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">نشانی ایمیل (اختیاری)</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="مثال: info@company.ir"
                  className="w-full px-4 py-3.5 pr-10 font-mono text-left border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 focus:outline-none bg-slate-50/40 text-slate-850 text-xs font-semibold transition-all"
                />
                <Mail className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2">وضعیت مشتری</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('active')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    status === 'active'
                      ? 'border-indigo-600 bg-indigo-50/30 text-indigo-700'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  فعال
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('inactive')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    status === 'inactive'
                      ? 'border-rose-500 bg-rose-50/30 text-rose-700'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <AlertCircle className="w-4 h-4" />
                  غیرفعال
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-colors cursor-pointer shadow-sm"
            >
              ثبت اطلاعات
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold text-xs transition-colors cursor-pointer"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
