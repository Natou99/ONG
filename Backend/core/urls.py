from django.urls import path
from . import views
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def get_csrf_token(request):
    return Response({'message': 'CSRF cookie set'})

urlpatterns = [
    # Authentication
    path('auth/login/', views.login_view, name='login'),
    path('auth/register/', views.register_view, name='register'),
    path('auth/logout/', views.logout_view, name='logout'),
    path('auth/csrf/', get_csrf_token, name='get-csrf'),
    
    # Users
    path('users/current/', views.current_user_view, name='current-user'),
    path('users/vips/', views.get_vips, name='vip-users'),
    path('users/<uuid:pk>/', views.user_detail, name='user-detail'),
    
    # NGOs
    path('ngos/', views.ngo_list, name='ngo-list'),
    path('ngos/<uuid:pk>/', views.ngo_detail, name='ngo-detail'),
    
    # Projects
    path('projects/', views.project_list, name='project-list'),
    path('projects/<uuid:pk>/', views.project_detail, name='project-detail'),
    
    # Discussions and Messages
    path('discussions/', views.discussion_list, name='discussion-list'),
    path('discussions/<uuid:pk>/', views.discussion_detail, name='discussion-detail'),
    path('messages/', views.message_list, name='message-list'),
    path('messages/<uuid:pk>/', views.message_detail, name='message-detail'),
    
    # News
    path('news/', views.news_list, name='news-list'),
    path('news/<uuid:pk>/', views.news_detail, name='news-detail'),
    
    # Statistics
    path('statistics/', views.statistics_view, name='statistics'),
    
    # Investors
    path('investors/', views.investor_list, name='investor-list'),
    path('investors/<uuid:pk>/', views.investor_detail, name='investor-detail'),
]