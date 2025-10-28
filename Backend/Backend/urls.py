from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('core.urls')),  # Inclure les URLs de core
    path('api-auth/', include('rest_framework.urls')),
]