# Firma Yönetim Sistemi

Bu proje, Django backend ve React frontend'den oluşan tam kapsamlı bir firma yönetim sistemidir.

## Proje Yapısı

```
sampleBackend/
├── backend/          # Django backend
│   ├── api/         # API uygulaması
│   ├── backend/     # Django proje ayarları
│   ├── venv/        # Python sanal ortamı
│   ├── manage.py    # Django yönetim dosyası
│   └── requirements.txt
└── frontend/        # React frontend
    ├── src/         # React kaynak kodları
    ├── public/      # Statik dosyalar
    └── package.json
```

## Kurulum

### Backend Kurulumu

1. Backend dizinine gidin:
```bash
cd backend
```

2. Sanal ortamı aktifleştirin:
```bash
source venv/bin/activate  # macOS/Linux
# veya
venv\Scripts\activate     # Windows
```

3. Bağımlılıkları yükleyin (gerekirse):
```bash
pip install -r requirements.txt
```

4. Veritabanını oluşturun:
```bash
python manage.py migrate
```

5. Django sunucusunu başlatın:
```bash
python manage.py runserver
```

Backend http://localhost:8000 adresinde çalışacaktır.

### Frontend Kurulumu

1. Frontend dizinine gidin:
```bash
cd frontend
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. Geliştirme sunucusunu başlatın:
```bash
npm start
```

Frontend http://localhost:3000 adresinde çalışacaktır.

## API Endpoints

### Kimlik Doğrulama
- `POST /api/token/` - Giriş yapma
- `POST /api/token/refresh/` - Token yenileme
- `GET /api/test-auth/` - Kimlik doğrulama testi

### Kullanıcı Yönetimi
- `POST /api/user/register/` - Kullanıcı kaydı

### Admin1 İşlemleri
- `POST /api/admin1/add-supplier-ceo/` - Tedarikçi ve CEO ekleme
- `GET/DELETE /api/admin1/suppliers/` - Tedarikçi listesi/silme
- `GET /api/admin1/ceos/` - CEO listesi
- `POST /api/admin1/add-admin2/` - Admin2 ekleme
- `POST /api/admin1/add-firm-admin2/` - Firma ve Admin2 ekleme

### CEO İşlemleri
- `POST /api/ceo/assign-permissions/<staff_id>/` - Personel izinleri atama

### Admin2 İşlemleri
- `PUT /api/admin2/update/<supplier_id>/` - Admin2 güncelleme
- `DELETE /api/admin2/delete/<admin2_id>/` - Admin2 silme
- `POST /api/admin2/add-staff/` - Personel ekleme
- `GET/DELETE /api/admin2/staff/` - Personel listesi/silme
- `PUT /api/admin2/staff/<staff_id>/update/` - Personel güncelleme

### Personel İşlemleri
- `GET /api/staff/<staff_id>/permissions/` - Personel izinleri
- `GET/PUT /api/staff/permissions/` - Kendi izinleri
- `GET/PUT /api/admin2/staff/<staff_id>/permissions/` - Personel izin yönetimi

## Özellikler

### Backend
- Django REST Framework
- JWT tabanlı kimlik doğrulama
- Rol tabanlı yetkilendirme (Admin1, Admin2, CEO, Staff)
- SQLite veritabanı
- CORS desteği

### Frontend
- React 18
- Tailwind CSS
- JWT token yönetimi
- Responsive tasarım
- Türkçe arayüz

## Kullanıcı Rolleri

1. **Admin1**: En yüksek yetki, tüm işlemleri yapabilir
2. **Admin2**: Firma seviyesinde yönetim
3. **CEO**: Firma CEO'su, personel yönetimi
4. **Staff**: Normal personel, sınırlı yetkiler

## Geliştirme

Projeyi geliştirmek için:

1. Her iki sunucuyu da çalıştırın (backend ve frontend)
2. Backend değişiklikleri için Django sunucusunu yeniden başlatın
3. Frontend değişiklikleri otomatik olarak yenilenecektir 