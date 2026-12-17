from django.db import models
from django.core.exceptions import ValidationError
from django.conf import settings
# Create your models here.
class Anime(models.Model):
    nome = models.CharField(max_length=200)
    cor = models.CharField(max_length=7, blank=True)
    cor2 = models.CharField(max_length=7, blank=True)
    dono = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='animes')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['dono','nome'],name='anime_unico_por_dono')
        ]


    def __str__(self):
        return self.nome

def validar_link_youtube(link):
    if 'youtu.be/' in link:
        return
    if 'youtube.com' in link and ("v=" in link or "shorts/" in link):
        return

    raise ValidationError("O link fornecido não é um link válido do YouTube.")

class Video(models.Model):
    titulo = models.CharField(max_length=200)
    tipo = models.CharField(max_length=100,choices=[('Edit','Edit'), ('Explained', 'Explicação'), ('Musica', 'Música'), ('Humor', 'Humor'), ('Opening','Opening'), ('Momentosepicos', 'Momentos épicos')],default='Edit')
    anime = models.ForeignKey(Anime, on_delete=models.PROTECT, related_name='videos')
    animes = models.ManyToManyField(Anime)
    link = models.URLField(validators=[validar_link_youtube])
    dono = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='videos')

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['dono','link'], name='videos_unico_por_dono')
        ]

    @property
    def youtube_id(self):
        if 'youtu.be' in self.link:
            video_id = self.link.split('youtu.be/')[1]
        elif 'shorts/' in self.link:
            video_id = self.link.split('shorts/')[1]
        else:
            video_id = self.link.split('v=')[1]
        video_id = video_id.split('&')[0]
        video_id = video_id.split('?')[0]


        return video_id

    def __str__(self):
        return self.titulo