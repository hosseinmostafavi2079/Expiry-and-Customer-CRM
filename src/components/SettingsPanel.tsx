import React, { useState, useEffect } from 'react';
import { Settings, MessageSquare, BellRing, Save, PlayCircle, ShieldCheck, Share2 } from 'lucide-react';
import { GatewayConfig } from '../types';

interface SettingsPanelProps {
  config: GatewayConfig;
  onSave: (config: GatewayConfig) => void;
  onTriggerCron: () => Promise<{ scannedCount: number; triggeredCount: number; success: boolean }>;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  config,
  onSave,
  onTriggerCron
}) => {
  const [smsUrl, setSmsUrl] = useState('');
  const [smsApiKey, setSmsApiKey] = useState('');
  const [smsSender, setSmsSender] = useState('');
  const [smsPattern, setSmsPattern] = useState('');
  const [baleToken, setBaleToken] = useState('');
  const [baleChatId, setBaleChatId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isTriggering, setIsTriggering] = useState(false);
  const [notifyMsg, setNotifyMsg] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  useEffect(() => {
    if (config) {
      setSmsUrl(config.smsUrl || '');
      setSmsApiKey(config.smsApiKey || '');
      setSmsSender(config.smsSender || '');
      setSmsPattern(config.smsPattern || '');
      setBaleToken(config.baleToken || '');
      setBaleChatId(config.baleChatId || '');
    }
  }, [config]);

  const handleSaveFlags = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    onSave({
      smsUrl,
      smsApiKey,
      smsSender,
      smsPattern,
      baleToken,
      baleChatId
    });
    setTimeout(() => {
      setIsSaving(false);
      setNotifyMsg({ type: 'success', text: 'تنظیمات درگاه اطلاع‌رسانی با موفقیت ذخیره شد.' });
      setTimeout(() => setNotifyMsg(null), 4000);
    }, 600);
  };

  const handleCronRun = async () => {
    setIsTriggering(true);
    try {
      const res = await onTriggerCron();
      if (res.success) {
        setNotifyMsg({
          type: 'info',
          text: `پردازش کرون جاب با موفقیت انجام شد. کلیه ${res.scannedCount} سرویس اسکن شدند. تعداد ${res.triggeredCount} فاکتور هشدارساز شبیه‌سازی شدند.`
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTriggering(false);
      setTimeout(() => setNotifyMsg(null), 8000);
    }
  };

  return (
    <div className="bg-white border border-slate-100/90 rounded-2xl p-6 shadow-xs" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-150/60 mb-6 gap-4">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600" />
          تنظیمات درگاه و خودکارسازی (Reminders Gateway)
        </h3>
        
        <button
          onClick={handleCronRun}
          disabled={isTriggering}
          className="flex items-center gap-2 py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
        >
          <PlayCircle className="w-4 h-4 text-slate-500" />
          {isTriggering ? 'در حال شبیه‌سازی کرون...' : 'شبیه‌سازی اجرای کرون جاب (Cron Job)'}
        </button>
      </div>

      {notifyMsg && (
        <div className={`p-4 mb-6 rounded-xl border flex items-center gap-3 text-xs leading-relaxed font-bold ${
          notifyMsg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-indigo-50 border-indigo-100 text-indigo-800'
        }`}>
          <ShieldCheck className="w-5 h-5 flex-shrink-0" />
          <span>{notifyMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSaveFlags} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* SMS Section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              درگاه پیامکی (Kavenegar / SMS API)
            </h4>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">آدرس وب‌سرویس پیامک (API URL)</label>
                <input
                  type="text"
                  value={smsUrl}
                  onChange={(e) => setSmsUrl(e.target.value)}
                  placeholder="https://api.kavenegar.com/v1/"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-left text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 bg-slate-50/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">کلید وب‌سرویس (API Secret Key)</label>
                <input
                  type="password"
                  value={smsApiKey}
                  onChange={(e) => setSmsApiKey(e.target.value)}
                  placeholder="KAV_API_SECRET_KEY..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-left text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 bg-slate-50/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">خط فرستنده پیامک</label>
                  <input
                    type="text"
                    value={smsSender}
                    onChange={(e) => setSmsSender(e.target.value)}
                    placeholder="10008585"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 bg-slate-50/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">کد قالب (Pattern Code)</label>
                  <input
                    type="text"
                    value={smsPattern}
                    onChange={(e) => setSmsPattern(e.target.value)}
                    placeholder="rooydad-expiry-alert"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 bg-slate-50/40"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bale Bot Webhook section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
              <BellRing className="w-4 h-4 text-slate-400" />
              پیام‌رسان بله (Bale Bot Webhook Integration)
            </h4>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">توکن ربات بله (Bot Token API)</label>
                <input
                  type="password"
                  value={baleToken}
                  onChange={(e) => setBaleToken(e.target.value)}
                  placeholder="30985223:AAE_rooydadpro_secret_key"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-left text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 bg-slate-50/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">شناسه کانال یا چت ادمین (Chat ID)</label>
                <input
                  type="text"
                  value={baleChatId}
                  onChange={(e) => setBaleChatId(e.target.value)}
                  placeholder="875634592"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-left text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50 bg-slate-50/40"
                />
              </div>

              <div className="p-4 bg-slate-50/60 rounded-xl border border-slate-100 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed font-medium">
                <Share2 className="w-4.5 h-4.5 text-slate-400 flex-shrink-0 mt-0.5" />
                <p>
                  در صورت اتصال موفق، ربات پیام تبریک تمدید، سررسید فاکتور و وضعیت انقضای دامنه‌ها را به کانال یا چت پشتیبانی فنی شما به صورت خودکار ارسال می‌کند.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-150/60">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs transition-colors rounded-xl cursor-pointer shadow-sm"
          >
            <Save className="w-4.5 h-4.5" />
            {isSaving ? 'در حال ذخیره‌سازی...' : 'ذخیره تنظیمات کلی'}
          </button>
        </div>
      </form>
    </div>
  );
};
