from django.contrib import admin
from django.urls import path
from django.shortcuts import render
from django.contrib.admin.views.decorators import staff_member_required
from django.utils.decorators import method_decorator
from django.views import View

@method_decorator(staff_member_required, name='dispatch')
class MicroserviciosView(View):
    def get(self, request):
        context = {**admin.site.each_context(request), 'title': 'Microservicios Spring Boot'}
        return render(request, 'admin/microservicios.html', context)
