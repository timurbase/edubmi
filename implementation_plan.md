# EduMock AI Loyihasini To'liq Tayyorlash va Sayqallash Rejasi

Ushbu reja **EduMock AI** loyihasining barcha texnik topshiriq (TT) talabalarini to'liq bajarish, administrator uchun foydalanuvchilarni boshqarish interfeysini yaratish, intellektual bashorat modulini yanada rivojlantirish va UI/UX ko'rinishini premium darajaga yetkazishga qaratilgan.

---

## User Review Required

> [!NOTE]
> Loyihaning barcha asosiy testlari muvaffaqiyatli ishlamoqda. Loyihani to'liq yakunlash uchun quyidagi muhim o'zgarishlarni taklif qilamiz:
>
> 1. **Administrator uchun foydalanuvchilarni boshqarish (CRUD) sahifasi:** Administrator foydalanuvchilarning rollarini o'zgartira oladi, yangi o'qituvchi/talabalar qo'sha oladi, ularni o'chira oladi.
> 2. **Intellektual modulni boyitish:** Talabaning oldingi testlar tarixi tahlil qilinib, bilim darajasining o'sish/pasayish dinamikasi (Learning Curve Trend) va o'sish foizlari hisoblanadi.
> 3. **Talaba dashboardida o'sish grafigi:** Talaba o'z natijalari o'zgarishini vaqt bo'yicha chiziqli grafikda (Recharts LineChart) kuzatishi mumkin bo'ladi.
> 4. **Mock test topshirishda jonli taymer (Countdown Timer):** Test topshirish sahifasida vaqt tugashini ko'rsatuvchi taymer qo'shiladi va vaqt tugasa test avtomatik topshiriladi.
> 5. **Premium UI/UX dizayn:** UI ranglar palitrasi, tugmalar, kartalar va animatsiyalar sayqallanib, zamonaviy va premium ko'rinishga keltiriladi.

---

## Proposed Changes

### 1. Backend O'zgarishlari

#### [MODIFY] [users/views.py](file:///D:/Ulugbek/2025-2026/BMI/Edu/backend/users/views.py)
- Admin uchun foydalanuvchilarni boshqarish imkonini beruvchi `UserViewSet` klassini yaratamiz (`ModelViewSet` asosida).
- Faqat administrator (`role == 'admin'` yoki `is_staff`) foydalanuvchilarni list, create, update va destroy qila olishini ta'minlaydigan ruxsatnomalar qo'shiladi.

#### [MODIFY] [config/urls.py](file:///D:/Ulugbek/2025-2026/BMI/Edu/backend/config/urls.py)
- `UserViewSet` ni API routerga ulaymiz: `/api/users/`.

#### [MODIFY] [prediction/services.py](file:///D:/Ulugbek/2025-2026/BMI/Edu/backend/prediction/services.py)
- `analyze_attempt` funksiyasini rivojlantiramiz:
  - Talabaning ushbu test topshirishidan oldingi urinishlarini tahlil qilib, o'rtacha ball va so'nggi natijaga solishtiramiz.
  - Tahlil natijasida o'sish ko'rsatkichi (`learning_trend`) foizda aniqlanib, talabaga tavsiyalar qatoriga va umumiy tahlilga (`summary`) qo'shiladi.
  - Masalan: *"Sizning bilim darajangiz B1 ga yaqin. Natijangiz o'tgan safagiga nisbatan 8% ga o'sdi."*

---

### 2. Frontend O'zgarishlari

#### [MODIFY] [frontend/src/App.jsx](file:///D:/Ulugbek/2025-2026/BMI/Edu/frontend/src/App.jsx)
- **Rollar bo'yicha cheklovlar:** Sidebar va navigatsiya menyularini admin roli uchun moslashtiramiz. `admin` foydalanuvchilar uchun "Foydalanuvchilar" sahifasini ko'rsatamiz.
- **Foydalanuvchilarni boshqarish sahifasi (`/users`):** Administrator uchun barcha foydalanuvchilar ro'yxati, qidiruv tizimi, ularni o'chirish, rollarini tahrirlash (Talaba <-> O'qituvchi <-> Admin) va yangi foydalanuvchi yaratish formasi joylashadi.
- **Jonli test taymeri (`TakeTest` sahifasida):** Test davomiyligi asosida teskari hisoblovchi (Countdown) taymer qo'shiladi. Vaqt tugaganda foydalanuvchi ogohlantirilib, test natijasi avtomatik tarzda serverga yuboriladi.
- **Talaba o'sish dinamikasi grafigi (`Dashboard` da):** Talaba dashboardida o'zining barcha urinishlari natijalarini vaqt bo'yicha chiroyli Recharts LineChart shaklida ko'ra oladigan qism qo'shiladi.
- **Premium Dizayn:**
  - Butun tizim elementlariga o'ta zamonaviy gradientlar, yumshoq soyalar (`shadow-lg`), oynasimon effektlar (`backdrop-blur bg-white/80`) qo'shiladi.
  - Ranglar yanada jonli ko'rinishga (Indigo, Emerald, Violet kabi uyg'un ranglar orqali) keltiriladi.
  - Kirish va ro'yxatdan o'tish sahifasini chiroyli va dinamik qilamiz.

---

## Verification Plan

### Automated Tests
- Loyihadagi mavjud testlarni qayta ishga tushirish orqali backend barqarorligini tekshiramiz:
  ```bash
  cd backend
  python manage.py test
  ```

### Manual Verification
1. Administrator akkounti bilan kirib, yangi foydalanuvchi qo'shish, roli va ma'lumotlarini o'zgartirish va o'chirishni sinab ko'rish.
2. O'qituvchi bilan kirib, yangi kurs, dars va savollar bilan test yaratish.
3. Talaba bilan kirib, dars materiallarini ko'rish, yangi testni boshlash, jonli taymer ishlashini va vaqt tugaganda avtomatik yuborilishini tekshirish.
4. Test topshirilgandan so'ng prediction natijasida o'sish dinamikasi va zaif mavzular bo'yicha tahlil to'g'ri chiqishini tasdiqlash.
5. Dashboarddagi grafiklar (o'sish dinamikasi, darajalar taqsimoti va eng ko'p xato qilingan mavzular) to'g'ri chizilayotganini tekshirish.
