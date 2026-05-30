import React, { useState, useEffect } from 'react';
import { X, Globe, Server, ShieldCheck, DollarSign, Calendar, RefreshCcw, AlertCircle } from 'lucide-react';
import { Customer, Service } from '../types';
import { formatGregorianToJalali } from '../lib/jalali';

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (service: Service) => void;
  service?: Service | null;
  customers: Customer[];
}

export const ServiceModal: React.FC<ServiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  service,
  customers
}) => {
  const [customerId, setCustomerId] = useState('');
  const [type, setType] = useState<'domain' | 'server' | 'ssl'>('domain');
  const [name, setName] = useState('');
  const [provider, setProvider] = useState('');
  const [cost, setCost] = useState<number>(0);
  const [price, setPrice] = useState<number>(0);
  const [registrationDate, setRegistrationDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [renewalStatus, setRenewalStatus] = useState<'paid' | 'unpaid' | 'pending' | 'suspended'>('pending');
  const [error, setError] = useState('');

  // Auto Calculations
  const jalaliRegistration = formatGregorianToJalali(registrationDate);
  const jalaliExpiry = formatGregorianToJalali(expiryDate);

  useEffect(() => {
    if (service) {
      setCustomerId(service.customerId);
      setType(service.type);
      setName(service.name);
      setProvider(service.provider);
      setCost(service.cost);
      setPrice(service.price);
      setRegistrationDate(service.registrationDate);
      setExpiryDate(service.expiryDate);
      setRenewalStatus(service.renewalStatus);
    } else {
      setCustomerId(customers[0]?.id || '');
      setType('domain');
      setName('');
      setProvider('');
      setCost(0);
      setPrice(0);
      // Default to today for registration, 1 year later for expiry
      const today = new Date().toISOString().split('T')[0];
      const nextYearObj = new Date();
      nextYearObj.setFullYear(nextYearObj.getFullYear() + 1);
      const nextYear = nextYearObj.toISOString().split('T')[0];
      setRegistrationDate(today);
      setExpiryDate(nextYear);
      setRenewalStatus('pending');
    }
    setError('');
  }, [service, isOpen, customers]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      setError('انتخاب مشتری الزامی است');
      return;
    }
    if (!name.trim()) {
      setError('نام سرویس یا دامنه الزامی است');
      return;
    }
    if (!provider.trim()) {
      setError('نام کارگزار/ارائه‌دهنده الزامی است');
      return;
    }
    if (cost < 0 || price < 0) {
      setError('مبالغ مالی فاکتور نمی‌تواند منفی باشد');
      return;
    }

    onSave({
      id: service?.id || '',
      customerId,
      type,
      name,
      provider,
      cost,
      price,
      registrationDate,
      expiryDate,
      renewalStatus
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md overflow-y-auto animate-fade-in" dir="rtl">
      <div className="w-full max-w-2xl bg-white border border-slate-100 shadow-xl rounded-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
            {service ? 'ویرایش مشخصات سرویس / اشتراک' : 'افزودن سرویس جدید برای مشتری'}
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

          {/* Row 1: Resource Type Selectors */}
          <div>
            <label className="block text-xs font-bold text-slate-550 mb-2.5">نوع سرویس / منابع</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'domain', label: 'ثبت/تمدید دامنه', icon: Globe },
                { key: 'server', label: 'سرور (اختصاصی/ابری)', icon: Server },
                { key: 'ssl', label: 'گواهینامه SSL', icon: ShieldCheck }
              ].map((t) => {
                const Icon = t.icon;
                const isSelected = type === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setType(t.key as any)}
                    className={`flex flex-col items-center justify-center py-4 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/35 text-indigo-700 font-extrabold shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Mapping Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">مشتری بهره‌بردار <span className="text-rose-550">*</span></label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50/70 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold transition-all"
                required
              >
                <option value="" disabled>انتخاب مشتری...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.company ? `(${c.company})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Title / Domain Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">عنوان سرویس یا دامنه <span className="text-rose-550">*</span></label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: mydomain.ir یا سرور ابری آلمان"
                className="w-full px-4 py-3 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50/70 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold font-mono transition-all"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Service Provider */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">کارگزار / ارائه‌دهنده مرجع <span className="text-rose-550">*</span></label>
              <input
                type="text"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="مثال: ایرنیک، Hetzner، پارس پک"
                className="w-full px-4 py-3 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50/70 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold transition-all"
                required
              />
            </div>

            {/* Renewal Status */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">وضعیت پرداخت و فاکتور</label>
              <select
                value={renewalStatus}
                onChange={(e) => setRenewalStatus(e.target.value as any)}
                className="w-full px-4 py-3 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50/70 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold transition-all"
              >
                <option value="paid">پرداخت شده و تمدید شده</option>
                <option value="pending">در انتظار تایید پرداخت</option>
                <option value="unpaid">فاکتور شده (پرداخت نشده)</option>
                <option value="suspended">معلق یا مسدود شده</option>
              </select>
            </div>
          </div>

          {/* Pricing Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4.5 bg-slate-50/60 rounded-xl border border-slate-100">
            {/* Cost Price */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">بهای تمام‌شده برای شما (تومان)</label>
              <div className="relative">
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(Number(e.target.value))}
                  placeholder="0"
                  className="w-full px-4 py-3 pr-10 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:outline-none bg-white text-slate-800 text-xs font-semibold font-mono"
                />
                <DollarSign className="absolute right-3 top-3.5 w-4 h-4 text-slate-400" />
              </div>
            </div>

            {/* Selling Price */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">بهای فروش به مشتری (تومان)</label>
              <div className="relative">
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  placeholder="0"
                  className="w-full px-4 py-3 pr-10 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:outline-none bg-white text-slate-800 text-xs font-semibold font-mono"
                />
                <DollarSign className="absolute right-3 top-3.5 w-4 h-4 text-indigo-500" />
              </div>
            </div>
          </div>

          {/* Calendar Mapping (Gregorian Inputs with Shamsi Convert Layout) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Registration Gregorian Date */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                تاریخ شروع / ثبت فاکتور (میلادی)
              </label>
              <input
                type="date"
                value={registrationDate}
                onChange={(e) => setRegistrationDate(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200.5 rounded-xl focus:border-indigo-500 focus:outline-none bg-slate-50/40 text-slate-800 text-xs font-semibold font-mono"
                required
              />
              {jalaliRegistration && (
                <div className="mt-1.5 text-[11px] text-indigo-650 font-bold flex items-center gap-1 bg-indigo-50/40 border border-indigo-100/40 py-1 px-2.5 rounded-lg w-fit">
                  <span>شمسی:</span>
                  <span className="font-mono tracking-wider font-extrabold">{jalaliRegistration}</span>
                </div>
              )}
            </div>

            {/* Expiry Gregorian Date */}
            <div>
              <label className="block text-xs font-bold text-rose-600 mb-1.5 flex items-center gap-1.5">
                <RefreshCcw className="w-3.5 h-3.5 text-rose-400" />
                تاریخ سررسید / انقضا (میلادی)
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-4 py-3 border border-rose-200 rounded-xl focus:border-rose-500 focus:outline-none bg-rose-50/10 text-rose-950 font-mono text-xs font-semibold"
                required
              />
              {jalaliExpiry && (
                <div className="mt-1.5 text-[11px] text-rose-650 font-bold flex items-center gap-1 bg-rose-50/40 border border-rose-100/50 py-1 px-2.5 rounded-lg w-fit">
                  <span>شمسی:</span>
                  <span className="font-mono tracking-wider font-extrabold">{jalaliExpiry}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-150">
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-colors cursor-pointer"
            >
              ثبت سرویس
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
