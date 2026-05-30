from django.db import models


class Customer(models.Model):
    """
    Model representing client profiles with crucial communications metadata.
    """
    STATUS_CHOICES = [
        ('active', 'فعال'),
        ('inactive', 'غیرفعال')
    ]

    name = models.CharField(max_length=150, verbose_name="نام و نام خانوادگی")
    phone = models.CharField(max_length=20, verbose_name="شماره تماس/همراه")
    email = models.EmailField(blank=True, null=True, verbose_name="پست الکترونیک")
    company = models.CharField(max_length=200, blank=True, null=True, verbose_name="نام صنف/شرکت")
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active', verbose_name="وضعیت مشتری")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ایجاد پروفایل")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین ویرایش")

    class Meta:
        verbose_name = "مشتری بهره‌بردار"
        verbose_name_plural = "۱. مدیریت مشتریان"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} {f'({self.company})' if self.company else ''}"
