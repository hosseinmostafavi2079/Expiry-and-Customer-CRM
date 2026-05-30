from django.db import models
from customers.models import Customer
from services.models import Service


class ChannelConfig(models.Model):
    """
    Singleton mode configurations for global integrations.
    """
    # Kavenegar / FarazSMS Gateways
    sms_gateway_url = models.URLField(
        default="https://api.kavenegar.com/v1/",
        verbose_name="وب‌سرویس درگاه پیامکی (API URL)"
    )
    sms_api_key = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="کلید اعتبارسنجی درگاهی (API Key)"
    )
    sms_sender_number = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="شماره فرستنده پیامک اختصاصی"
    )
    sms_pattern_code = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="کد قالب پیامکی (Pattern Code)"
    )

    # Bale Messenger bot integrations
    bale_bot_token = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="توکن دسترسی ربات پیام‌رسان بله (Bot Token)"
    )
    bale_channel_chat_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="شناسه کانال یا شناسه چت بله (Chat ID)"
    )

    # Google Calendar metadata integration placeholder
    google_calendar_client_id = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="کلید کلاینت تقویم گوگل (Google Calendar Sync Client ID)"
    )
    google_calendar_client_secret = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="رمز کلاینت تقویم گوگل (Client Secret)"
    )
    google_calendar_sync_active = models.BooleanField(
        default=False,
        verbose_name="قابلیت همگام‌سازی فعال است"
    )

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "پیکربندی درگاه‌های اطلاع‌رسانی"
        verbose_name_plural = "۳. تنظیمات درگاه‌ها و کانال‌ها"

    def __str__(self):
        return "تنظیمات جاری درگاه‌های اطلاع‌رسانی پیامک، بله و تقویم گوگل"


class NotificationLog(models.Model):
    """
    Durable database log recording reminders dispatched by cron tasks.
    """
    CHANNEL_CHOICES = [
        ('sms', 'پیامک مستقل'),
        ('bale', 'پیام‌رسان بله (Bale)'),
        ('calendar', 'همگام‌سازی تقویم گوگل (Google Calendar)')
    ]

    STATUS_CHOICES = [
        ('success', 'ارسال موفقیت‌آمیز'),
        ('failed', 'ناموفق در برقراری تماس/دریافت خطای درگاه')
    ]

    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name='logs',
        verbose_name="مشتری بهره‌بردار"
    )
    service = models.ForeignKey(
        Service,
        on_delete=models.CASCADE,
        related_name='logs',
        verbose_name="سرویس مربوطه"
    )
    channel = models.CharField(
        max_length=20,
        choices=CHANNEL_CHOICES,
        default='sms',
        verbose_name="کانال اطلاع‌رسانی"
    )
    message_content = models.TextField(
        verbose_name="متن پیام صادرشده"
    )
    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='success',
        verbose_name="وضعیت عملیات"
    )
    error_response = models.TextField(
        blank=True,
        null=True,
        verbose_name="متن گواهی پیام خطا / پاسخ درگاه"
    )
    sent_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="زمان ارسال نوتیفیکیشن"
    )

    class Meta:
        verbose_name = "گزارش ارسال یادآور"
        verbose_name_plural = "۴. گزارشات ارسال هشدارها"
        ordering = ['-sent_at']

    def __str__(self):
        return f"هشدار {self.get_channel_display()} برای {self.service.name} - {self.get_status_display()}"
