import React, { useState, useEffect } from 'react';
import { X, Send, Bell, Phone, MessageSquare, AlertCircle, Sparkles, Calendar } from 'lucide-react';
import { Customer, Service, GatewayConfig } from '../types';
import { formatGregorianToJalali } from '../lib/jalali';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service | null;
  customer: Customer | null;
  config: GatewayConfig;
  onSend: (serviceId: string, channel: 'sms' | 'bale', message: string) => Promise<boolean>;
}

export function ReminderModal({ isOpen, onClose, service, customer, config, onSend }: ReminderModalProps) {
  const [channel, setChannel] = useState<'sms' | 'bale'>('sms');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prefill template based on selected channel & service
  useEffect(() => {
    if (!service || !customer) return;

    const jalaliExp = formatGregorianToJalali(service.expiryDate);
    const serviceTypeLabel = service.type === 'domain' ? 'دامنه' : service.type === 'server' ? 'سرور/هاست' : 'سرویس پشتیبانی/SSL';

    if (channel === 'sms') {
      const template = `مشترک گرامی جناب آقای/سرکار خانم ${customer.name}، فاکتور تمدید ${serviceTypeLabel} شما با عنوان (${service.name}) با سررسید ${jalaliExp} به مبلغ ${service.price.toLocaleString('fa-IR')} تومان صادر شد. جهت تمدید و عدم قطع سرویس تماس حاصل فرمایید. رویدادپرو.`;
      setMessage(template);
    } else {
      const template = `🔔 یادآور سررسید تمدید سرویس (سامانه رویداد‌پرو)\n\nجناب آقای/سرکار خانم ${customer.name} گرامی،\nبه اطلاع می‌رساند سرویس ${serviceTypeLabel} شما رو به اتمام است:\n\n🌐 عنوان سرویس: ${service.name}\n🔌 ارائه‌دهنده: ${service.provider}\n💵 مبلغ فاکتور: ${service.price.toLocaleString('fa-IR')} تومان\n📅 مهلت سررسید: ${jalaliExp}\n\nخواهشمندیم برای جلوگیری از تعلیق، فاکتور را پرداخت نمایید.\nتشکر از همراهی شما.`;
      setMessage(template);
    }
    setError(null);
  }, [channel, service, customer, isOpen]);

  if (!isOpen || !service || !customer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('متن پیامک یا هشدار نمی‌تواند خالی باشد.');
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const success = await onSend(service.id, channel, message);
      if (success) {
        onClose();
      } else {
        setError('خطایی در ارتباط با وب‌سرویس یا شبیه‌ساز ارسال رخ داد.');
      }
    } catch (err) {
      setError('ثبت یادآور با خطا مواجه شد.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in" dir="rtl">
      <div className="w-full max-w-lg bg-white border border-slate-100 shadow-xl rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
            ارسال هشدار دستی و اختصاصی (مدیریت یادآور)
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-3 text-sm font-bold">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Target Customer Header Card */}
          <div className="p-4 bg-indigo-50/20 border border-indigo-100/30 rounded-xl space-y-2">
            <p className="text-xs text-slate-500 font-semibold flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              گیرنده: <strong className="text-slate-900 font-extrabold">{customer.name}</strong> ({customer.phone})
            </p>
            <p className="text-xs text-slate-500 font-semibold">
              سرویس انتخابی: <strong className="text-slate-900 font-extrabold">{service.name}</strong> ({service.type === 'domain' ? 'دامنه' : service.type === 'server' ? 'سرور/هاست' : 'SSL'})
            </p>
          </div>

          {/* Trigger Channel Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-2.5">مجرا/کانال ارسال پیام</label>
            <div className="grid grid-cols-2 gap-35">
              <button
                type="button"
                onClick={() => setChannel('sms')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  channel === 'sms'
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700 font-extrabold'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                پیامک دستی مستقیم
              </button>
              <button
                type="button"
                onClick={() => setChannel('bale')}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  channel === 'bale'
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700 font-extrabold'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Bell className="w-4 h-4" />
                پیام‌رسان بله (Webhook)
              </button>
            </div>
          </div>

          {/* Editable message template */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-slate-500">متن اطلاعیه تمدید (قابل ویرایش)</label>
              <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                قالب هوشمند بارگذاری شد
              </span>
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-32 p-3.5 text-xs text-slate-700 font-medium leading-relaxed bg-slate-50/50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50/50 focus:bg-white focus:outline-none transition-all resize-none"
              placeholder="متن پیامک را ویرایش کنید..."
            />
          </div>

          {/* Alert Message for settings */}
          {channel === 'sms' && !config.smsApiKey && (
            <p className="text-[10px] text-indigo-650 bg-indigo-50/40 py-2 px-3 rounded-lg leading-relaxed font-semibold">
              ⚠️ نکته: کلید سیم کارت درگاه در بخش تظیمات خالی است. این ارسال توسط شبیه‌ساز رویداد‌پرو ثبت شده و در لیست هشدارها لاگ خواهد شد.
            </p>
          )}
          {channel === 'bale' && !config.baleToken && (
            <p className="text-[10px] text-rose-650 bg-rose-50/40 py-2 px-3 rounded-lg leading-relaxed font-semibold">
              ⚠️ نکته: توکن ربات بله تنظیم نشده است. این پیامک جنبه تست و ثبت در لاگ برنامه‌ریزی دارد.
            </p>
          )}

          {/* Form Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isSending}
              className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSending ? 'در حال ارسال هشدار...' : 'ارسال اطلاعیه'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold text-xs transition-all cursor-pointer"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
