# Texnik topshiriq

## Loyiha nomi

**EduMock AI**

## BMI mavzusi

**Elektron ta'lim tizimida talabalar natijalarini bashoratlovchi intellektual modul yaratish**

## 1. Loyiha maqsadi

EduMock AI tizimi o'qituvchi tomonidan joylangan dars materiallari asosida mock testlar tashkil qilish, talabalar test natijalarini avtomatik hisoblash va natijaga qarab talabaning taxminiy bilim darajasini bashorat qilish uchun ishlab chiqiladi.

Tizim CEFR formatiga o'xshash tarzda ishlaydi: talaba mock test topshiradi, tizim natijani chiqaradi va A2, B1, B2, C1 kabi daraja bo'yicha tahlil beradi.

## 2. Foydalanuvchi rollari

Tizimda quyidagi rollar bo'ladi:

### Administrator

- foydalanuvchilarni boshqaradi;
- o'qituvchi va talabalarni nazorat qiladi;
- umumiy statistikani ko'radi.

### O'qituvchi

- dars materiallarini joylaydi;
- mavzular yaratadi;
- mock test savollarini qo'shadi;
- talabalar natijalarini ko'radi;
- test bo'yicha tahlillarni kuzatadi.

### Talaba

- dars materiallarini ko'radi;
- mock test topshiradi;
- natija va daraja bashoratini ko'radi;
- o'zining avvalgi natijalar tarixini ko'radi.

## 3. Asosiy funksional talablar

Tizim quyidagi imkoniyatlarga ega bo'lishi kerak:

- foydalanuvchini ro'yxatdan o'tkazish va tizimga kirish;
- rollar asosida sahifalarga ruxsat berish;
- o'qituvchi tomonidan dars materiallarini qo'shish;
- darslarni mavzular bo'yicha guruhlash;
- test savollarini yaratish;
- har bir savolga bir nechta javob varianti biriktirish;
- to'g'ri javobni belgilash;
- talaba tomonidan mock test topshirish;
- test yakunida ball va foizni hisoblash;
- natijaga qarab bilim darajasini bashorat qilish;
- zaif va kuchli mavzularni aniqlash;
- dashboard orqali umumiy statistikani ko'rsatish.

## 4. Intellektual modul talabi

Tizimda talaba natijasini tahlil qiluvchi modul bo'lishi kerak. Modul quyidagi ma'lumotlarga asoslanadi:

- umumiy test bali;
- to'g'ri javoblar soni;
- noto'g'ri javoblar soni;
- mavzular kesimidagi natija;
- oldingi testlar tarixi.

Daraja chiqarish namunasi:

| Natija foizi | Taxminiy daraja |
| --- | --- |
| 0-39% | A1 yoki tayyorgarlik past |
| 40-55% | A2 |
| 56-70% | B1 |
| 71-85% | B2 |
| 86-100% | C1 |

Tizim natijaga qarab quyidagicha tahlil beradi:

- "Sizning hozirgi darajangiz B1 ga yaqin."
- "B2 darajaga chiqish uchun grammar va reading bo'limlarini kuchaytirish kerak."
- "C1 daraja olish ehtimoli yuqori."

## 5. Texnologik talablar

Backend quyidagi texnologiyalar asosida ishlab chiqiladi:

- Python;
- Django;
- Django REST Framework;
- PostgreSQL yoki SQLite;
- JWT authentication;
- Django Admin;
- scikit-learn yoki oddiy rule-based prediction moduli.

Frontend quyidagi texnologiyalar asosida ishlab chiqiladi:

- React;
- Vite;
- React Router;
- Axios;
- Tailwind CSS;
- Chart.js yoki Recharts.

## 6. Backend modullari

Django backend quyidagi app/modullardan iborat bo'ladi:

- `users` - foydalanuvchilar va rollar;
- `courses` - darslar va mavzular;
- `materials` - dars materiallari;
- `tests` - mock testlar va savollar;
- `results` - test natijalari;
- `prediction` - daraja bashorati va tahlil moduli.

Asosiy modellar:

- `User`;
- `Course`;
- `Lesson`;
- `Material`;
- `MockTest`;
- `Question`;
- `AnswerOption`;
- `TestAttempt`;
- `StudentAnswer`;
- `PredictionResult`.

## 7. API endpointlar

Backend quyidagi REST API larni taqdim etadi:

| Endpoint | Method | Tavsif |
| --- | --- | --- |
| `/api/auth/register/` | POST | Ro'yxatdan o'tish |
| `/api/auth/login/` | POST | Tizimga kirish |
| `/api/courses/` | GET | Kurslar ro'yxatini olish |
| `/api/courses/` | POST | Kurs yaratish |
| `/api/lessons/` | GET | Darslar ro'yxatini olish |
| `/api/lessons/` | POST | Dars qo'shish |
| `/api/tests/` | GET | Mock testlar ro'yxatini olish |
| `/api/tests/` | POST | Mock test yaratish |
| `/api/tests/{id}/questions/` | GET | Test savollarini olish |
| `/api/tests/{id}/submit/` | POST | Test javoblarini topshirish |
| `/api/results/` | GET | Natijalar ro'yxatini olish |
| `/api/results/{id}/prediction/` | GET | Natija bo'yicha bashorat olish |
| `/api/dashboard/stats/` | GET | Dashboard statistikasi |

## 8. Frontend sahifalari

React frontend quyidagi sahifalardan iborat bo'ladi:

- Login sahifasi;
- Register sahifasi;
- Dashboard;
- Darslar ro'yxati;
- Dars qo'shish sahifasi;
- Mock test yaratish sahifasi;
- Test topshirish sahifasi;
- Natija sahifasi;
- Talaba natijalari tarixi;
- O'qituvchi statistikasi.

## 9. Natija sahifasi

Test topshirilgandan so'ng talaba quyidagilarni ko'rishi kerak:

- umumiy ball;
- foiz ko'rsatkichi;
- taxminiy daraja: A2, B1, B2 yoki C1;
- to'g'ri va noto'g'ri javoblar soni;
- mavzular bo'yicha tahlil;
- tavsiyalar;
- keyingi o'rganish kerak bo'lgan mavzular.

## 10. Dashboard talablari

Dashboardda quyidagi ma'lumotlar ko'rsatiladi:

- jami foydalanuvchilar soni;
- jami darslar soni;
- jami mock testlar soni;
- topshirilgan testlar soni;
- o'rtacha natija;
- darajalar bo'yicha taqsimot;
- eng ko'p xato qilingan mavzular;
- oxirgi test natijalari.

## 11. Ma'lumotlar bazasi talablari

Tizimda ma'lumotlar quyidagi asosiy obyektlar bo'yicha saqlanadi:

- foydalanuvchilar;
- rollar;
- kurslar;
- darslar;
- dars materiallari;
- testlar;
- savollar;
- javob variantlari;
- test urinishlari;
- talaba javoblari;
- bashorat natijalari.

## 12. Xavfsizlik talablari

- tizimga faqat ro'yxatdan o'tgan foydalanuvchilar kira olishi kerak;
- foydalanuvchi parollari shifrlangan holda saqlanishi kerak;
- JWT token orqali autentifikatsiya amalga oshirilishi kerak;
- o'qituvchi faqat o'ziga tegishli dars va testlarni boshqarishi kerak;
- talaba faqat ruxsat berilgan testlarni topshirishi kerak;
- administrator barcha ma'lumotlarni boshqarishi mumkin.

## 13. Yakuniy topshiriladigan mahsulot

Loyiha yakunida quyidagilar tayyor bo'lishi kerak:

- Django REST API backend;
- React frontend;
- ma'lumotlar bazasi strukturasi;
- admin panel;
- test topshirish moduli;
- natija va bashorat moduli;
- dashboard va statistik sahifalar;
- loyiha README fayli;
- lokal kompyuterda ishga tushirish bo'yicha yo'riqnoma;
- BMI amaliy qismi uchun screenshotlar.

## 14. Ishga tushirish talabi

Loyiha lokal kompyuterda quyidagi tartibda ishga tushirilishi kerak:

Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Backend odatda `http://127.0.0.1:8000` manzilida, frontend esa `http://localhost:5173` manzilida ishlaydi.
