from django.contrib import admin
from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'customer',
        'type',
        'provider',
        'price',
        'jalali_expiry_date_display',
        'days_remaining_display',
        'renewal_status'
    )
    list_filter = ('type', 'renewal_status', 'expiry_date')
    search_fields = ('name', 'provider', 'customer__name', 'customer__company')
    list_editable = ('renewal_status',)
    raw_id_fields = ('customer',)
    ordering = ('expiry_date',)

    def jalali_expiry_date_display(self, obj):
        return obj.jalali_expiry_date
    jalali_expiry_date_display.short_description = "تاریخ انقضا (شمسی)"

    def days_remaining_display(self, obj):
        days = obj.days_remaining
        if days < 0:
            return f"منقضی شده"
        return f"{days} روز باقی‌مانده"
    days_remaining_display.short_description = "فرصت باقی‌مانده"
