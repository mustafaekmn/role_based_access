# Firma Yönetim Sistemi Frontend

Bu proje, Django backend ile entegre çalışan React frontend uygulamasıdır.

## Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Geliştirme sunucusunu başlatın:
```bash
npm start
```

Uygulama http://localhost:3000 adresinde çalışacaktır.

## Backend Gereksinimleri

Frontend'in çalışması için Django backend'in çalışıyor olması gerekmektedir:

1. Backend dizinine gidin:
```bash
cd ../backend
```

2. Sanal ortamı aktifleştirin:
```bash
source venv/bin/activate  # macOS/Linux
# veya
venv\Scripts\activate  # Windows
```

3. Django sunucusunu başlatın:
```bash
python manage.py runserver
```

Backend http://localhost:8000 adresinde çalışacaktır.

## Özellikler

- JWT tabanlı kimlik doğrulama
- Responsive tasarım (Tailwind CSS)
- Kullanıcı rolleri (CEO, Staff, Admin)
- Modern UI/UX

## Teknolojiler

- React 18
- Tailwind CSS
- JavaScript ES6+
- Fetch API
