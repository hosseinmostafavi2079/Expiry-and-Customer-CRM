from django.db import models
from customers.models import Customer
import jdatetime


class Service(models.Model):
    """
    Model representing customer subscriptions imported from spreadsheets.
    """
    SERVICE_TYPE_CHOICES = [
        ('domain', 'دامنه (Domain)'),
        ('server', 'سرور (Dedicated/VPS)'),
        ('ssl', 'گواهینامه امنیتی (SSL)')
    ]

    RENEWAL_STATUS_CHOICES = [
        ('paid', 'پرداخت شده'),
        ('unpaid', 'پرداخت نشده (معوق)'),
        ('pending', 'در انتظار تمدید'),
        ('suspended', 'مسدود یا معلق شده')
    ]

    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name='services',
        verbose_name="مشتری مربوطه"
    )
    type = models.CharField(
        max_length=20,
        choices=SERVICE_TYPE_CHOICES,
        default='domain',
        verbose_name="نوع سرویس"
    )
    name = models.CharField(
        max_length=255,
        verbose_name="نام دامنه / آی‌پی سرور / عنوان"
    )
    provider = models.CharField(
        max_length=150,
        verbose_name="ارائه‌دهنده مرجع (مثال: Hetzner)"
    )
    cost = models.DecimalField(
        max_length=15,
        max_digits=12,
        decimal_places=0,
        verbose_name="بهای تمام شده تمدید (تومان)"
    )
    price = models.DecimalField(
        max_length=15,
        max_digits=12,
        decimal_places=0,
        verbose_name="مبلغ فاکتور به مشتری (تومان)"
    )
    registration_date = models.DateField(
        verbose_name="تاریخ ثبت/تمدید (میلادی)"
    )
    expiry_date = models.DateField(
        verbose_name="تاریخ سررسید/انقضا (میلادی)"
    )
    renewal_status = models.CharField(
        max_length=20,
        choices=RENEWAL_STATUS_CHOICES,
        default='pending',
        verbose_name="وضعیت تمدید و تسویه مالی"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "سرویس مشتری"
        verbose_name_plural = "۲. مدیریت سرویس‌ها و سررسیدها"
        ordering = ['expiry_date']

    def __str__(self):
        return f"{self.name} - {self.get_type_display()} ({self.customer.name})"

    @property
    def jalali_registration_date(self):
        """
        Calculates and returns the Shamsi conversion of the registration date
        """
        if self.registration_date:
            j_date = jdatetime.date.fromgregorian(date=self.registration_date)
            return j_date.strftime('%Y/%m/%d')
        return "ثبت نشده"

    @property
    def jalali_expiry_date(self):
        """
        Calculates and returns the Shamsi conversion of the expiry date
        """
        if self.expiry_date:
            j_date = jdatetime.date.fromgregorian(date=self.expiry_date)
            return j_date.strftime('%Y/%m/%d')
        return "ثبت نشده"

    @property
    def days_remaining(self):
        """
        Calculates days remaining from today to expiry_date
        """
        import datetime
        today = datetime.date.today()
        delta = self.expiry_date - today
        return delta.days
