from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import login, logout, authenticate
from django.middleware.csrf import get_token
from .serializers import UserSerializer, NGOSerializer, ProjectSerializer, DiscussionSerializer, MessageSerializer, NewsSerializer, InvestorSerializer
from .models import User, NGO, Project, Discussion, Message, News, Investor

# Authentication Views
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    email = request.data.get('email')
    password = request.data.get('password')
    
    print("=== TENTATIVE DE CONNEXION ===")
    print("Email:", email)
    
    # Authentifier directement avec l'email comme USERNAME_FIELD
    user = authenticate(username=email, password=password)
    print("Authentification réussie:", user is not None)
    
    if user is not None:
        login(request, user)
        print("Utilisateur connecté:", user.username)
        serializer = UserSerializer(user)
        return Response(serializer.data)
    else:
        print("Échec de l'authentification")
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def statistics_view(request):
    if request.user.role != 'admin':
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    stats = {
        'users': User.objects.count(),
        'ngos': NGO.objects.count(),
        'projects': Project.objects.count(),
        'discussions': Discussion.objects.count(),
        'news': News.objects.count(),
    }
    
    return Response(stats)
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    print("=== DONNÉES REÇUES ===")
    print("Data:", request.data)
    print("Content-Type:", request.content_type)
    
    serializer = UserSerializer(data=request.data)
    
    print("=== VALIDATION ===")
    print("Is valid:", serializer.is_valid())
    if not serializer.is_valid():
        print("Erreurs:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    print("=== CRÉATION UTILISATEUR ===")
    user = serializer.save()
    user.set_password(request.data.get('password'))
    user.save()
    login(request, user)
    
    print("=== UTILISATEUR CRÉÉ ===")
    print("User ID:", user.id)
    print("Username:", user.username)
    
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def user_detail(request, pk):
    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Vérifier que l'utilisateur ne peut modifier que son propre profil
    if request.user.id != user.id and request.user.role != 'admin':
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    if request.method == 'GET':
        serializer = UserSerializer(user)
        return Response(serializer.data)
    
    elif request.method == 'PATCH':
        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)

@api_view(['GET'])
# @permission_classes([IsAuthenticated])
def get_vips(request):
    role_filter = request.GET.get('role')
    
    queryset = User.objects.filter(
        role__in=['admin', 'vip_state', 'vip_ngo', 'vip_partner', 'vip_investor']
    )
    
    if role_filter and role_filter != 'all':
        queryset = queryset.filter(role=role_filter)
    
    serializer = UserSerializer(queryset.order_by('first_name', 'last_name'), many=True)
    return Response(serializer.data)

# NGO Views
@api_view(['GET', 'POST'])
# @permission_classes([IsAuthenticated])
def ngo_list(request):
    if request.method == 'GET':
        ngos = NGO.objects.all()
        
        # Filtrage par pays
        country = request.GET.get('country')
        if country:
            ngos = ngos.filter(country__icontains=country)
            
        # Filtrage par recherche
        search = request.GET.get('search')
        if search:
            ngos = ngos.filter(name__icontains=search)
            
        # Limite
        limit = request.GET.get('limit')
        if limit:
            ngos = ngos[:int(limit)]
            
        serializer = NGOSerializer(ngos, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = NGOSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(created_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def ngo_detail(request, pk):
    try:
        ngo = NGO.objects.get(pk=pk)
    except NGO.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = NGOSerializer(ngo)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = NGOSerializer(ngo, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        ngo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# Project Views
@api_view(['GET', 'POST'])
# @permission_classes([IsAuthenticated])
def project_list(request):
    if request.method == 'GET':
        projects = Project.objects.all()
        
        # Filtrage par pays
        country = request.GET.get('country')
        if country:
            projects = projects.filter(country__icontains=country)
            
        # Filtrage par recherche
        search = request.GET.get('search')
        if search:
            projects = projects.filter(title__icontains=search)
            
        # Filtrage par statut
        status_filter = request.GET.get('status')
        if status_filter:
            projects = projects.filter(status=status_filter)
            
        # Limite
        limit = request.GET.get('limit')
        if limit:
            projects = projects[:int(limit)]
            
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = ProjectSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(created_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def project_detail(request, pk):
    try:
        project = Project.objects.get(pk=pk)
    except Project.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = ProjectSerializer(project)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = ProjectSerializer(project, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        project.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# Discussion Views
@api_view(['GET', 'POST'])
# @permission_classes([IsAuthenticated])
def discussion_list(request):
    if request.method == 'GET':
        discussions = Discussion.objects.all()
        serializer = DiscussionSerializer(discussions, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = DiscussionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(author=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def discussion_detail(request, pk):
    try:
        discussion = Discussion.objects.get(pk=pk)
    except Discussion.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = DiscussionSerializer(discussion)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = DiscussionSerializer(discussion, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        discussion.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# Message Views
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def message_list(request):
    if request.method == 'GET':
        messages = Message.objects.all()
        
        # Filtrer par discussion
        discussion_id = request.GET.get('discussion')
        if discussion_id:
            messages = messages.filter(discussion_id=discussion_id)
            
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = MessageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(author=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def message_detail(request, pk):
    try:
        message = Message.objects.get(pk=pk)
    except Message.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = MessageSerializer(message)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = MessageSerializer(message, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        message.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    

@api_view(['GET'])
@permission_classes([AllowAny])
def news_list(request):
    news = News.objects.filter(published=True)
    
    # Filtrage par catégorie
    category = request.GET.get('category')
    if category:
        news = news.filter(category=category)
        
    # Limite
    limit = request.GET.get('limit')
    if limit:
        news = news[:int(limit)]
        
    serializer = NewsSerializer(news, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([AllowAny])
def news_detail(request, pk):
    try:
        news = News.objects.get(pk=pk, published=True)
    except News.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    serializer = NewsSerializer(news)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def investor_list(request):
    print("=== DONNÉES INVESTISSEUR REÇUES ===")
    print("Data:", request.data)
    print("User:", request.user.id)
    
    serializer = InvestorSerializer(data=request.data)
    
    if serializer.is_valid():
        investor = serializer.save(created_by=request.user)
        print("=== INVESTISSEUR CRÉÉ ===")
        print("Investor ID:", investor.id)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    else:
        print("=== ERREURS DE VALIDATION ===")
        print("Errors:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def investor_detail(request, pk):
    try:
        investor = Investor.objects.get(pk=pk)
    except Investor.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = InvestorSerializer(investor)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = InvestorSerializer(investor, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        investor.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
