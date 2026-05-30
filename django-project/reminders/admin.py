from django.contrib import admin
from .models import ChannelConfig, NotificationLog


@admin.register(ChannelConfig)
class ChannelConfigAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'sms_gateway_url', 'sms_sender_number', 'bale_channel_chat_id', 'google_calendar_sync_active', 'updated_at')

    def has_add_permission(self, request):
        # Prevent multiple config rows - keep it singleton
        if self.model.objects.count() >= 1:
            return False
        return super().has_add_permission(request)


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    list_display = ('service', 'customer', 'channel', 'status', 'sent_at')
    list_filter = ('channel', 'status', 'sent_at')
    search_fields = ('service__name', 'customer__name', 'message_content')
    raw_id_fields = ('customer', 'service')
    readonly_fields = ('sent_at',)
    ordering = ('-sent_at',)
