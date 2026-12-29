from django.shortcuts import render


def index(request):

    context = {
        "page_title": "Rush ID Generator",
        "breadcrumb_parent": "Printing Tools",
    }

    return render(request, "rush_id/index.html", context)
