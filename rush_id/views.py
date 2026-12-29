from django.shortcuts import render


def index(request):
    return render(request, "rush_id/index.html")
