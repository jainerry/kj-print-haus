from django.urls import path

from . import views

app_name = "rush_id"

urlpatterns = [
    path("", views.index, name="index"),
]
