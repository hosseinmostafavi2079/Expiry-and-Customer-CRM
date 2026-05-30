import React, { useState, useEffect } from 'react';
import {
  Globe,
  Server,
  ShieldCheck,
  Users,
  Calendar,
  Bell,
  Settings,
  Plus,
  Search,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  CreditCard,
  RefreshCcw,
  Check,
  Building,
  Mail,
  Phone,
  LayoutGrid,
  Send,
  CalendarPlus,
  ExternalLink,
  Download
} from 'lucide-react';

import { Customer, Service, GatewayConfig, ReminderLog } from './types';
import { MetricCard } from './components/MetricCard';
import { CustomerModal } from './components/CustomerModal';
import { ServiceModal } from './components/ServiceModal';
import { SettingsPanel } from './components/SettingsPanel';
import { ReminderModal } from './components/ReminderModal';
import { formatGregorianToJalali, getDaysRemaining } from './lib/jalali';

export default function App() {
  const [activeTab, setActiveTab] = useState<'services' | 'customers' | 'notifications' | 'settings'>('services');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [gatewayConfig, setGatewayConfig] = useState<GatewayConfig>({
    smsUrl: '',
    smsApiKey: '',
    smsSender: '',
    smsPattern: '',
    baleToken: '',
    baleChatId: ''
  });
  const [reminders, setReminders] = useState<ReminderLog[]>([]);
  
  // Modals & Edits
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderService, setReminderService] = useState<Service | null>(null);
  const [reminderCustomer, setReminderCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState<'all' | 'expired' | 'soon7' | 'soon30' | 'unpaid' | 'active'>('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Fetch all starting config
  const fetchAllData = async () => {
    try {
      const resp = await fetch('/api/data');
      if (resp.ok) {
        const payload = await resp.json();
        setCustomers(payload.customers || []);
        setServices(payload.services || []);
        setGatewayConfig(payload.gatewayConfig || {});
        setReminders(payload.reminders || []);
      }
    } catch (err) {
      console.error('Error fetching backend variables:', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Customer handlers
  const handleSaveCustomer = async (cust: Customer) => {
    try {
      const resp = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cust),
      });
      if (resp.ok) {
        showToast(cust.id ? 'اطلاعات مشتری با موفقیت به‌روزرسانی شد.' : 'مشتری جدید با موفقیت اضافه گردید.');
        fetchAllData();
      }
    } catch (err) {
      showToast('خطا در ذخیره‌سازی اطلاعات مشتری', 'error');
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!window.confirm('آیا مطمئن هستید که می‌خواهید این مشتری و تمام سرویس‌های تابعه او را حذف کنید؟ این عمل غیرقابل بازگشت است.')) {
      return;
    }
    try {
      const resp = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      if (resp.ok) {
        showToast('مشتری و تمام سرویس‌های متصل به او با موفقیت حذف شدند.', 'info');
        fetchAllData();
      }
    } catch (err) {
      showToast('خطا در حذف اطلاعات مشتری', 'error');
    }
  };

  // Service Handlers
  const handleSaveService = async (srv: Service) => {
    try {
      const resp = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(srv),
      });
      if (resp.ok) {
        showToast(srv.id ? 'مشخصات سرویس با موفقیت ویرایش شد.' : 'سرویس جدید با موفقیت به مشتری اختصاص یافت.');
        fetchAllData();
      }
    } catch (err) {
      showToast('خطا در ذخیره اطلاعات سرویس', 'error');
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!window.confirm('آیا مایل به حذف این سرویس/اشتراک هستید؟')) {
      return;
    }
    try {
      const resp = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (resp.ok) {
        showToast('سرویس مورد نظر با موفقیت حذف شد.', 'info');
        fetchAllData();
      }
    } catch (err) {
      showToast('خطا در حذف سرویس', 'error');
    }
  };

  // Gateway parameters handlers
  const handleSaveGateway = async (gConfig: GatewayConfig) => {
    try {
      const resp = await fetch('/api/gateway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gConfig),
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch (err) {
      showToast('خطا در همگام‌سازی وب‌سرویس پیامکی', 'error');
    }
  };

  // Trigger simulated cron job tasks
  const handleTriggerCronTasks = async () => {
    try {
      const resp = await fetch('/api/reminders/trigger', { method: 'POST' });
      if (resp.ok) {
        const res = await resp.json();
        fetchAllData();
        return res;
      }
      return { success: false, scannedCount: 0, triggeredCount: 0 };
    } catch (err) {
      showToast('خطا در شبیه‌سازی فعالیت کرون', 'error');
      return { success: false, scannedCount: 0, triggeredCount: 0 };
    }
  };

  // Run manual reminder sender callback
  const handleSendReminder = async (serviceId: string, channel: 'sms' | 'bale', message: string): Promise<boolean> => {
    try {
      const resp = await fetch('/api/reminders/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId, channel, message }),
      });
      if (resp.ok) {
        showToast('هشدار با موفقیت ارسال و ثبت گردید.', 'success');
        fetchAllData();
        return true;
      }
      return false;
    } catch (err) {
      showToast('خطا در ثبت و ارسال پیام یادآور دستی', 'error');
      return false;
    }
  };

  // Calculations stats
  const totalCustomersCount = customers.length;
  const expiredCount = services.filter((s) => getDaysRemaining(s.expiryDate) <= 0).length;
  const soon7Count = services.filter((s) => {
    const r = getDaysRemaining(s.expiryDate);
    return r > 0 && r <= 7;
  }).length;
  const soon30Count = services.filter((s) => {
    const r = getDaysRemaining(s.expiryDate);
    return r > 0 && r <= 30;
  }).length;

  const totalMonthlyIncome = services.reduce((acc, s) => acc + s.price, 0);
  const totalMonthlyCost = services.reduce((acc, s) => acc + s.cost, 0);
  const projectedProfit = totalMonthlyIncome - totalMonthlyCost;

  // Format currency helper
  const fmtCurrency = (val: number) => {
    return new Intl.NumberFormat('fa-IR').format(val) + ' تومان';
  };

  // Google Calendar integration template URL generator
  const makeGoogleCalendarUrl = (service: Service) => {
    const customer = customers.find((c) => c.id === service.customerId);
    const customerName = customer ? customer.name : 'نامشخص';
    const jalaliExp = formatGregorianToJalali(service.expiryDate);
    
    const title = encodeURIComponent(`تمدید ${service.name} (${customerName}) - رویدادپرو`);
    const details = encodeURIComponent(
      `🔔 یادآور سررسید تمدید سرویس در سامانه رویداد‌پرو\n\n` +
      `🌐 عنوان سرویس یا دامین: ${service.name}\n` +
      `👤 مشتری بهره‌بردار: ${customerName}\n` +
      `🔌 کارگزار مرجع: ${service.provider}\n` +
      `💵 بهای فروش به مشتری: ${service.price.toLocaleString('fa-IR')} تومان\n` +
      `📅 تاریخ سررسید (شمسی): ${jalaliExp}\n` +
      `📅 تاریخ سررسید (میلادی): ${service.expiryDate}\n\n` +
      `-- سامانه مدیریت هوشمند رویداد‌پرو`
    );
    
    const dateStr = service.expiryDate.replace(/-/g, '');
    const dates = `${dateStr}T090000Z/${dateStr}T100000Z`;
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dates}`;
  };

  // Export current filtered services to standard offline CSV UTF-8 BOM
  const handleExportToCSV = () => {
    if (filteredServices.length === 0) {
      showToast('هیچ داده‌ای در جدول با فیلترهای کنونی برای خروجی یافت نشد.', 'error');
      return;
    }

    const headers = [
      'عنوان سرویس / دامنه',
      'مشتری بهره‌بردار',
      'کارگزار مرجع',
      'بهای تمام شده (تومان)',
      'بهای فروش به مشتری (تومان)',
      'تاریخ سررسید میلادی',
      'تاریخ سررسید شمسی',
      'وضعیت فاکتور',
      'فرصت باقیمانده'
    ];

    const rows = filteredServices.map((s) => {
      const customer = customers.find((c) => c.id === s.customerId);
      const customerName = customer ? customer.name : 'نامشخص';
      const daysRemaining = getDaysRemaining(s.expiryDate);
      const jalaliDate = formatGregorianToJalali(s.expiryDate);
      
      let statusLabel = 'منقضی/معوقه';
      if (s.renewalStatus === 'paid') {
        statusLabel = 'پرداخت شده';
      } else if (s.renewalStatus === 'pending') {
        statusLabel = 'در انتظار تایید پرداخت';
      }

      let daysLabel = '';
      if (daysRemaining > 0) {
        daysLabel = `${daysRemaining} روز مانده`;
      } else if (daysRemaining === 0) {
        daysLabel = 'امروز (سررسید)';
      } else {
        daysLabel = `${Math.abs(daysRemaining)} روز معوقه`;
      }

      return [
        s.name,
        customerName,
        s.provider,
        s.cost.toString(),
        s.price.toString(),
        s.expiryDate,
        jalaliDate,
        statusLabel,
        daysLabel
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'RooydadPro_Services_Offline_Audit.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('فایل اکسل/CSV فیلترهای کنونی با موفقیت صادر شد.', 'success');
  };

  // Filters process
  const filteredServices = services.filter((s) => {
    const customer = customers.find((c) => c.id === s.customerId);
    const ownerName = customer ? customer.name.toLowerCase() : '';
    const ownerPhone = customer ? customer.phone : '';
    const ownerEmail = customer ? customer.email.toLowerCase() : '';
    const ownerCompany = customer ? customer.company.toLowerCase() : '';

    // Translation labels for Persian vocabulary search mapping
    const typeLabel = s.type === 'domain' ? 'دامنه دمین domain registrars' :
                      s.type === 'server' ? 'سرور هاست vps host server cloud ابر مجازی ابری' :
                      'ssl پشتیبانی گواهینامه امنیت امنیتی اس‌اس‌ال';

    const nameMatch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      s.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      ownerName.includes(searchQuery.toLowerCase()) ||
                      ownerPhone.includes(searchQuery) ||
                      ownerEmail.includes(searchQuery.toLowerCase()) ||
                      ownerCompany.includes(searchQuery.toLowerCase()) ||
                      typeLabel.includes(searchQuery.toLowerCase());

    if (!nameMatch) return false;

    const daysLeft = getDaysRemaining(s.expiryDate);
    switch (serviceFilter) {
      case 'expired':
        return daysLeft <= 0;
      case 'soon7':
        return daysLeft > 0 && daysLeft <= 7;
      case 'soon30':
        return daysLeft > 0 && daysLeft <= 30;
      case 'unpaid':
        return s.renewalStatus === 'unpaid' || s.renewalStatus === 'pending';
      case 'active':
        return daysLeft > 30;
      default:
        return true;
    }
  });

  const filteredCustomers = customers.filter((c) => {
    return c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           c.phone.includes(searchQuery) ||
           c.company.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50 text-slate-850 font-vazir antialiased selection:bg-indigo-600 selection:text-white" dir="rtl">
      {/* Premium Glassmorphic Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100/80 shrink-0 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo & Slogan */}
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-rose-500 flex items-center justify-center text-white font-extrabold text-lg select-none shadow-sm shadow-indigo-500/10 shrink-0">
                رپ
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <span>رویداد پرو</span>
                  <span className="text-[10px] font-bold py-0.5 px-2 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-150/40 font-mono tracking-wider">
                    v2.4
                  </span>
                </h1>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">مدیریت سرآمد مشتریان، دامنه‌ها و تمدید زیرساخت‌های فناوری</p>
              </div>
            </div>

            {/* Practical Top Nav links (Switching views) */}
            <nav className="hidden md:flex gap-1.5 h-12 p-1 bg-slate-100/60 rounded-xl border border-slate-200/40 items-center">
              {[
                { tab: 'services', label: 'سرویس‌ها' },
                { tab: 'customers', label: 'مشتریان فعال' },
                { tab: 'notifications', label: 'تاریخچه هشدارها' },
                { tab: 'settings', label: 'تنظیمات درگاه' }
              ].map((item) => {
                const isActive = activeTab === item.tab;
                return (
                  <button
                    key={item.tab}
                    onClick={() => setActiveTab(item.tab as any)}
                    className={`px-4.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-white text-indigo-600 shadow-xs font-extrabold'
                        : 'text-slate-550 hover:text-slate-900 hover:bg-white/40'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Notifications Toast */}
      {toast && (
        <div className="fixed top-6 left-6 z-50 p-4 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-2xl flex items-center gap-3 text-xs font-semibold animate-slide-in">
          <div className={`p-1 rounded-md ${toast.type === 'error' ? 'bg-rose-500' : 'bg-indigo-500'}`}>
            <Check className="w-3.5 h-3.5 text-white" />
          </div>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Content Workspace Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Statistics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <MetricCard
            title="مشتریان ثبت‌شده در سامانه"
            value={totalCustomersCount}
            subText="مشترکین دارای فاکتور جاری"
            icon={Users}
          />
          <MetricCard
            title="اشتراک‌های منقضی شده"
            value={expiredCount}
            subText={`${expiredCount} سرویس معوقه`}
            subTextColor={expiredCount > 0 ? "text-rose-500 font-bold" : "text-slate-400"}
            icon={AlertTriangle}
            bgColor={expiredCount > 0 ? "bg-rose-50/20 border-rose-100" : "bg-white"}
          />
          <MetricCard
            title="سررسیدهای جاری (۳۰ روزه)"
            value={soon30Count}
            subText={`تعداد ${soon7Count} فاکتور بحرانی (زیر ۷ روز)`}
            subTextColor={soon7Count > 0 ? "text-amber-600 font-bold" : "text-slate-400"}
            icon={Calendar}
          />
          <MetricCard
            title="میانگین سرمایه ناخالص در گردش"
            value={fmtCurrency(totalMonthlyIncome)}
            subText={`برآورد سود خالص: ${fmtCurrency(projectedProfit)}`}
            subTextColor="text-emerald-600 font-bold"
            icon={TrendingUp}
          />
        </section>

        {/* Search & Actions Bar with modern premium hierarchy */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Quick Search input with elegant style */}
          <div className="relative w-full md:w-96 flex-shrink-0">
            <input
              type="text"
              placeholder="جستجو بر اساس عنوان سرویس، نام مشتری، کارگزار..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4.5 py-3.5 pr-11 text-xs text-slate-700 bg-slate-50/70 border border-slate-250/20 rounded-xl focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50/70 focus:outline-none transition-all font-sans font-medium"
            />
            <Search className="absolute right-4 top-4.5 w-4 h-4 text-slate-400" />
          </div>

          {/* Tab Selection Navigation for Mobile View */}
          <div className="flex md:hidden w-full gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/30">
            {[
              { tab: 'services', label: 'سرویس‌ها' },
              { tab: 'customers', label: 'مشتریان' },
              { tab: 'notifications', label: 'هشدارها' },
              { tab: 'settings', label: 'درگاه' }
            ].map((itm) => (
              <button
                key={itm.tab}
                onClick={() => setActiveTab(itm.tab as any)}
                className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
                  activeTab === itm.tab ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500'
                }`}
              >
                {itm.label}
              </button>
            ))}
          </div>

          {/* Create Resource buttons depending on the context */}
          <div className="flex gap-2.5 w-full md:w-auto">
            <button
              onClick={() => {
                setEditingCustomer(null);
                setIsCustomerModalOpen(true);
              }}
              className="flex-1 md:flex-initial py-3 px-5 border border-indigo-100 bg-indigo-50/35 hover:bg-indigo-50 text-indigo-600 font-extrabold text-xs flex items-center justify-center gap-1.5 rounded-xl transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              افزودن مشتری جدید
            </button>
            <button
              onClick={() => {
                setEditingService(null);
                setIsServiceModalOpen(true);
              }}
              className="flex-1 md:flex-initial py-3 px-5 bg-gradient-to-r from-indigo-500 to-rose-500 hover:from-indigo-600 hover:to-rose-600 text-white shadow-md shadow-indigo-500/10 font-extrabold text-xs flex items-center justify-center gap-1.5 rounded-xl transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              افزودن سرویس جدید
            </button>
          </div>
        </div>

        {/* Active view segment renderer */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            {/* Quick Status Filters with Export Option */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'all', label: 'همه سرویس‌ها' },
                  { key: 'expired', label: 'منقضی شده' },
                  { key: 'soon7', label: 'سررسید فوری (زیر ۷ روز)' },
                  { key: 'soon30', label: 'سررسید ۳۰ روزه' },
                  { key: 'unpaid', label: 'پرداخت نشده' },
                  { key: 'active', label: 'فعال پایدار' }
                ].map((f) => {
                  const isSelected = serviceFilter === f.key;
                  return (
                    <button
                      key={f.key}
                      onClick={() => setServiceFilter(f.key as any)}
                      className={`py-2 px-4 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-650 text-white shadow-sm shadow-indigo-500/10'
                          : 'bg-white border-slate-100 hover:border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleExportToCSV}
                className="self-start sm:self-auto py-2.5 px-4.5 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-700 hover:text-emerald-800 border border-emerald-100 rounded-xl text-xs font-extrabold transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-xs active:scale-95"
                title="دانلود لیست سرویس‌های فیلتر شده به عنوان فایل اکسل CSV"
              >
                <Download className="w-4 h-4" />
                خروجی CSV (اکسل)
              </button>
            </div>

            {/* Main Services Table styled in premium minimalism style */}
            <div className="bg-white border border-slate-100/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-rose-100/10 text-xs font-bold text-slate-550">
                      <th className="py-4.5 px-6 font-bold text-slate-500">عنوان سرویس و دامنه</th>
                      <th className="py-4.5 px-6 font-bold text-slate-500">مشتری بهره‌بردار</th>
                      <th className="py-4.5 px-6 font-bold text-slate-500">کارگزار مرجع</th>
                      <th className="py-4.5 px-6 font-bold text-slate-500">بهای فروش / تمام‌شده</th>
                      <th className="py-4.5 px-6 font-bold text-slate-500">تاریخ سررسید (شمسی)</th>
                      <th className="py-4.5 px-6 font-bold text-slate-500">وضعیت تمدید و فرصت</th>
                      <th className="py-4.5 px-6 font-bold text-center text-slate-500">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                    {filteredServices.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400 font-medium">
                          هیچ اشتراک فعال یا مطابق فیلتری ثبت نشده است.
                        </td>
                      </tr>
                    ) : (
                      filteredServices.map((service) => {
                        const customer = customers.find((c) => c.id === service.customerId);
                        const daysLeft = getDaysRemaining(service.expiryDate);
                        const isExpired = daysLeft <= 0;
                        const jalaliExp = formatGregorianToJalali(service.expiryDate);

                        return (
                          <tr key={service.id} className="hover:bg-slate-50/40 transition-colors">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                  service.type === 'domain' ? 'bg-indigo-50 text-indigo-600' :
                                  service.type === 'server' ? 'bg-rose-50 text-rose-600' :
                                  'bg-emerald-50 text-emerald-600'
                                }`}>
                                  {service.type === 'domain' ? <Globe className="w-4 h-4" /> :
                                   service.type === 'server' ? <Server className="w-4 h-4" /> :
                                   <ShieldCheck className="w-4 h-4" />}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900 text-sm tracking-tight">{service.name}</p>
                                  <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase tracking-wider mt-1 inline-block">
                                    {service.type === 'domain' ? 'دامنه' : service.type === 'server' ? 'سرور/هاست' : 'پشتیبانی'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              <span className="font-semibold text-slate-800">{customer ? customer.name : 'نامشخص'}</span>
                            </td>
                            <td className="py-4 px-6">
                              <span className="text-slate-500 font-semibold">{service.provider}</span>
                            </td>
                            <td className="py-4 px-6">
                              <p className="font-bold text-slate-900 font-mono text-[13px]">{fmtCurrency(service.price)}</p>
                              <span className="text-[10px] text-slate-400 font-mono">خرید: {fmtCurrency(service.cost)}</span>
                            </td>
                            <td className="py-4 px-6">
                              <div className="font-bold text-slate-800 font-mono tracking-wider">{jalaliExp}</div>
                              <span className="text-[10px] text-slate-400 font-mono">{service.expiryDate}</span>
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-1.5">
                                  {isExpired ? (
                                    <span className="py-1 px-2.5 rounded-full bg-rose-50 text-rose-600 font-bold text-[10px] inline-flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                                      منقضی شده ({Math.abs(daysLeft)} روز پیش)
                                    </span>
                                  ) : daysLeft <= 7 ? (
                                    <span className="py-1 px-2.5 rounded-full bg-rose-50 text-rose-600 font-bold text-[10px] inline-flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                                      بحرانی ({daysLeft} روز باقی‌مانده)
                                    </span>
                                  ) : daysLeft <= 30 ? (
                                    <span className="py-1 px-2.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px] inline-flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                      سررسید نزدیک ({daysLeft} روز)
                                    </span>
                                  ) : (
                                    <span className="py-1 px-2.5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px] inline-flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                      پایدار ({daysLeft} روز)
                                    </span>
                                  )}
                                </div>

                                <div>
                                  <span className={`text-[10px] font-bold inline-block px-2 py-0.5 rounded-full ${
                                    service.renewalStatus === 'paid' ? 'text-emerald-700 bg-emerald-50' :
                                    service.renewalStatus === 'unpaid' ? 'text-rose-600 bg-rose-50' :
                                    'text-amber-700 bg-amber-50'
                                  }`}>
                                    {service.renewalStatus === 'paid' ? 'تسویه و تمدید شده' :
                                     service.renewalStatus === 'unpaid' ? 'فاکتور صادر شده / منتظر پرداخت' :
                                     service.renewalStatus === 'suspended' ? 'معلق شده' : 'انتظار دریافت'}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-center">
                              <div className="flex justify-center gap-1.5">
                                <button
                                  onClick={() => {
                                    const cust = customers.find((c) => c.id === service.customerId);
                                    setReminderService(service);
                                    setReminderCustomer(cust || null);
                                    setIsReminderModalOpen(true);
                                  }}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-50 hover:bg-indigo-100 text-indigo-600 hover:text-indigo-700 transition-all cursor-pointer"
                                  title="ارسال یادآور پیامکی/بله دستی"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                </button>
                                <a
                                  href={makeGoogleCalendarUrl(service)}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-pink-50 hover:bg-pink-100 text-pink-600 hover:text-pink-700 transition-all cursor-pointer"
                                  title="افزودن به گوگل کلندر"
                                >
                                  <CalendarPlus className="w-4 h-4" />
                                </a>
                                <button
                                  onClick={() => {
                                    setEditingService(service);
                                    setIsServiceModalOpen(true);
                                  }}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                                  title="ویرایش"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteService(service.id)}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-all cursor-pointer"
                                  title="حذف"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers.length === 0 ? (
              <div className="col-span-full text-center py-16 bg-white border border-slate-100 rounded-2xl text-slate-400 font-medium">
                هیچ کاربری با مشخصات جستجویافته یافت نشد.
              </div>
            ) : (
              filteredCustomers.map((cust) => {
                const customerServices = services.filter((s) => s.customerId === cust.id);
                const expiredSrvs = customerServices.filter((s) => getDaysRemaining(s.expiryDate) <= 0);

                return (
                  <div key={cust.id} className="bg-white border border-slate-100/85 rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                    <div>
                      {/* Name Card title */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-base font-extrabold text-slate-900 leading-tight">{cust.name}</h4>
                          {cust.company && (
                            <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5 mt-2">
                              <Building className="w-3.5 h-3.5 text-slate-400" />
                              {cust.company}
                            </p>
                          )}
                        </div>
                        <span className={`py-1 px-3 rounded-full text-[10px] font-bold ${
                          cust.status === 'active' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-50 text-slate-400'
                        }`}>
                          {cust.status === 'active' ? 'فعال' : 'غیرفعال'}
                        </span>
                      </div>

                      {/* Details specs */}
                      <div className="space-y-2.5 mt-5 pt-5 border-t border-slate-100 text-xs text-slate-600">
                        <p className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-slate-400" />
                          <span className="font-mono">{cust.phone}</span>
                        </p>
                        {cust.email && (
                          <p className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <span className="font-mono">{cust.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-5 border-t border-slate-100 flex items-end justify-between text-xs">
                      <div>
                        <span className="text-slate-400 font-medium text-[10px] inline-block mb-1">تعداد اشتراک‌ها:</span>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-slate-900 font-bold">{customerServices.length} سرویس</span>
                          {expiredSrvs.length > 0 && (
                            <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                              {expiredSrvs.length} منقضی
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            setEditingCustomer(cust);
                            setIsCustomerModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-650 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          ویرایش
                        </button>
                        <button
                          onClick={() => handleDeleteCustomer(cust.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="pb-4 border-b border-slate-100 mb-3.5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">تاریخچه ارسال هشدارها</h3>
                <p className="text-xs text-slate-450 mt-1">لیست هشدارهایی که به صورت خودکار یا دستی از طریق ربات بله یا درگاه پیامک صادر شده‌اند.</p>
              </div>
            </div>

            <div className="space-y-4">
              {reminders.length === 0 ? (
                <div className="text-center py-16 bg-white border border-slate-100 rounded-2xl text-slate-400 font-medium">
                  تاکنون هیچ تاریخچه ارسال هشداری ثبت نشده است. برای شبیه‌سازی روی دکمه شبیه‌سازی در تنظیمات کلیک کنید.
                </div>
              ) : (
                reminders.map((log) => (
                  <div key={log.id} className="p-5 bg-white border border-slate-100 rounded-2xl flex flex-col md:flex-row md:items-start justify-between gap-4 shadow-xs hover:shadow-sm transition-all">
                    <div className="space-y-3.5 w-full">
                      <div className="flex items-center gap-2.5">
                        <span className={`py-1 px-3 rounded-full font-bold text-[10px] ${
                          log.channel === 'sms' ? 'bg-indigo-50 text-indigo-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {log.channel === 'sms' ? 'ارسال پیامکی' : 'پیام‌رسان بله (Bale)'}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">
                          {log.serviceName} <span className="text-slate-400 mx-1">|</span> {log.customerName}
                        </h4>
                      </div>
                      
                      {/* Message Content layout */}
                      <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100/60 p-3.5 leading-relaxed rounded-xl font-medium max-w-2xl">
                        {log.message}
                      </p>
                    </div>

                    <div className="flex flex-row md:flex-col items-end gap-2 text-xs justify-between md:justify-center shrink-0">
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>ارسال موفق</span>
                      </div>
                      <div className="mt-1 text-[10px] text-slate-400 font-medium font-mono">
                        {new Date(log.sentAt).toLocaleString('fa-IR')}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <SettingsPanel
            config={gatewayConfig}
            onSave={handleSaveGateway}
            onTriggerCron={handleTriggerCronTasks}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 mt-16 font-mono text-[11px] text-slate-400 py-6" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>سیستم تتبع و کنترل تمدید دامنه‌ها و سرورها - رویداد پرو</p>
          <p className="mt-1 text-[10px] text-slate-350">طراحی شکیل طبق المان‌های سبک مشهور مدرن سوئیس</p>
        </div>
      </footer>

      {/* Customer Create/Edit Modal */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSave={handleSaveCustomer}
        customer={editingCustomer}
      />

      {/* Service Create/Edit Modal */}
      <ServiceModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        onSave={handleSaveService}
        service={editingService}
        customers={customers}
      />

      {/* Manual Reminder Sender Modal */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => {
          setIsReminderModalOpen(false);
          setReminderService(null);
          setReminderCustomer(null);
        }}
        service={reminderService}
        customer={reminderCustomer}
        config={gatewayConfig}
        onSend={handleSendReminder}
      />
    </div>
  );
}
