from rest_framework import serializers
from .models import Video, Anime
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
class VideoSerializer(serializers.ModelSerializer):
    animes_nome = serializers.SlugRelatedField(source='animes',many=True, read_only=True, slug_field='nome')
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    dono = serializers.HiddenField(default=serializers.CurrentUserDefault())
    class Meta:
        model = Video
        fields = ['id','titulo','tipo','animes','animes_nome','link','youtube_id','tipo_display','dono']

    def validate_animes(self, animes):
        for anime in animes:
            if anime.dono != self.context['request'].user:
                raise serializers.ValidationError('Anime não encontrado.')
        return animes

class AnimeSerializer(serializers.ModelSerializer):
    dono = serializers.HiddenField(default=serializers.CurrentUserDefault())

    class Meta:
        model = Anime
        fields = ['id','nome','cor','cor2','dono']


class CadastroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ['id','username','password']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)