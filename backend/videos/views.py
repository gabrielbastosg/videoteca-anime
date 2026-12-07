from django.shortcuts import render
from rest_framework import viewsets, generics
from rest_framework.permissions import AllowAny
from .models import Video, Anime
from .serializers import VideoSerializer, AnimeSerializer, CadastroSerializer

# Create your views here.
class VideoViewSet(viewsets.ModelViewSet):
    serializer_class = VideoSerializer
    def get_queryset(self):
        return Video.objects.filter(dono=self.request.user)

class AnimeViewSet(viewsets.ModelViewSet):
    serializer_class = AnimeSerializer
    def get_queryset(self):
        return Anime.objects.filter(dono=self.request.user)

class CadastroView(generics.CreateAPIView):
    serializer_class = CadastroSerializer
    permission_classes = [AllowAny]