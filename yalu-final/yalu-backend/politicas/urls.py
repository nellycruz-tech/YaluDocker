from django.urls import path
from .views import PoliticaView

urlpatterns = [
    path('', PoliticaView.as_view()),
]
