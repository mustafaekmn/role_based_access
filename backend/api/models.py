from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

# Create your models here.

class Supplier(models.Model):
    companyName = models.CharField(max_length=255)
    taxNumber = models.CharField(max_length=50)
    companyType = models.CharField(max_length=50)
    status = models.CharField(max_length=50)
    phone = models.CharField(max_length=50)
    email = models.EmailField()
    address = models.TextField(blank=True)
    employeeCount = models.IntegerField()
    annualCapacity = models.DecimalField(max_digits=15, decimal_places=2)
    expertiseAreas = models.TextField(blank=True)
    iso9001 = models.BooleanField(default=False)
    iso14001 = models.BooleanField(default=False)
    ohsas18001 = models.BooleanField(default=False)
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)
    ceo = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='suppliers')
    admin2 = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='admin2_suppliers')

    def __str__(self):
        return self.companyName

class StaffProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE, related_name='staff_profiles')
    role = models.CharField(max_length=100, default='Staff')
    created_at = models.DateTimeField(default=timezone.now)
    

    def __str__(self):
        return f"{self.user.username} - {self.supplier.companyName}"

class StaffPermission(models.Model):
    PERMISSION_CHOICES = [
        ('Firma Bilgilerini Görüntüle', 'Firma Bilgilerini Görüntüle'),
        ('Firma Bilgilerini Düzenle', 'Firma Bilgilerini Düzenle'),
        ('Stok Görüntüle', 'Stok Görüntüle'),
        ('Stok Düzenle', 'Stok Düzenle'),
        ('Stok Ekle', 'Stok Ekle'),
        ('Stok Sil', 'Stok Sil'),
        ('Personel Görüntüle', 'Personel Görüntüle'),
        ('Personel Yönet', 'Personel Yönet'),
        ('Raporları Görüntüle', 'Raporları Görüntüle'),
        ('Veri Dışa Aktar', 'Veri Dışa Aktar'),
        ('Siparişleri Görüntüle', 'Siparişleri Görüntüle'),
        ('Siparişleri Düzenle', 'Siparişleri Düzenle'),
        ('Siparişleri Yönet', 'Siparişleri Yönet'),
    ]
    
    staff_profile = models.ForeignKey(StaffProfile, on_delete=models.CASCADE, related_name='permissions')
    permission = models.CharField(max_length=50, choices=PERMISSION_CHOICES)
    granted = models.BooleanField(default=True)
    
    class Meta:
        unique_together = ['staff_profile', 'permission']
    
    def __str__(self):
        return f"{self.staff_profile.user.username} - {self.get_permission_display()}"




