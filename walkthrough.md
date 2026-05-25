# EduMock AI Loyihasini Yakunlash Bo'yicha Hisobot (Walkthrough)

EduMock AI loyihasi texnik topshiriq (TT.md) talablari va administrator uchun foydalanuvchilar boshqaruvi, countdown taymeri, bo'limli test topshirish, savollar tahlili hamda intellektual prediction (o'sish dinamikasi va IELTS ball tahlili) kabi muhim qo'shimcha imkoniyatlar bilan boyitildi va to'liq yakunlandi.

---

## Amalga oshirilgan o'zgarishlar

### 1. Backend: Administrator uchun foydalanuvchilar boshqaruvi va Ruxsatnomalar
- **Yangi endpoint:** `/api/users/` yo'nalishidagi CRUD endpointi yaratildi (`UserViewSet`).
- **Xavfsizlik:** Faqat administrator roli (`role == 'admin'` yoki `is_staff`) bo'lgan foydalanuvchilarga foydalanuvchilarni ko'rish, qo'shish, tahrirlash (jumladan rolni va parolni o'zgartirish) va o'chirish huquqi berildi.
- **Ruxsatnomalar (Permissions):** `users/permissions.py` faylida `IsAdmin` klassi qo'shildi va `UserViewSet` ga tatbiq qilindi.
- **Serializer:** `UserSerializer` da foydalanuvchining parolini write-only formatda qo'shish, tahrirlashda shifrlash (`set_password`) imkoniyatlari kiritildi.

### 2. Backend & Frontend: Intellektual prediction va o'sish dinamikasi (Learning Trend)
- **O'sish dinamikasi (Learning Trend):** `prediction/services.py` da talabaning oldingi barcha urinishlari tahlil qilinib, oxirgi testga nisbatan foiz o'sishi (`learning_trend`) hisoblanadi. Bu ko'rsatkich dynamic prediction natijalari ichida JSON formatida qaytariladi.
- **IELTS Band Score bashorati:** Talabaning foiz ko'rsatkichi endi CEFR darajasidan tashqari **real IELTS tizimiga mos ravishda 0-9.0 bandlik ballga (masalan: 6.5 yoki 7.5)** ham o'giriladi (`ielts_band` maydoni).
- **Progress Grafik (LineChart):** Talaba dashboardida o'zlashtirish foizlari o'zgarishini vaqt bo'yicha chiziqli grafik (Recharts LineChart) shaklida dinamik ravishda ko'rsatuvchi interfeys yaratildi.
- **Admin ko'rsatkichi:** Admin dashboardida "Jami foydalanuvchilar" soni va rollar taqsimotini aks ettiruvchi qo'shimcha tahlillar qo'shildi.

### 3. Frontend: IELTS formatida Bo'limli (Section-based) Test topshirish
- **Ko'nikmalar bo'yicha guruhlash:** Savollar endi bitta sahifada tartibsiz ko'rsatilmaydi, balki ko'nikmalar (Grammar, Vocabulary, Reading, Listening) bo'yicha **alohida bo'limlarga (sections)** guruhlanadi.
- **Navigatsiya:** Talaba yuqoridagi bo'lim yorliqlari (tabs) yoki pastdagi "Keyingi bo'lim" / "Avvalgi bo'lim" tugmalari orqali test bo'limlari orasida harakatlanadi. Bu haqiqiy IELTS kompyuter imtihoni (CD IELTS) tajribasini to'liq qayta tiklaydi.
- **Taymer widgeti:** O'ng tomonda umumiy test vaqtini ko'rsatuvchi suzuvchi (sticky) taymer joylashgan. Vaqt tugaganda foydalanuvchi ogohlantirilib, javoblar avtomatik yuboriladi.

### 4. Frontend: Savollar va Javoblar Tahlili (Review Answers)
- **Tahlil interfeysi:** `ResultDetail` sahifasiga "Savollar Tahlili (Review Answers)" paneli qo'shildi.
- **Visual ko'rsatkich:** Har bir savolda talabaning tanlagan javobi (to'g'ri bo'lsa yashil, noto'g'ri bo'lsa qizil rangda "Sizning javobingiz" yozuvi bilan) va testning asl to'g'ri javobi ("To'g'ri javob" yozuvi bilan) yaqqol ajratilib ko'rsatiladi. Bu talabaga xatolari ustida mukammal ishlash imkonini beradi.

### 5. UI/UX Dizayn va SEO Sayqallash
- **SEO & Shriftlar:** `index.html` da title va meta ma'lumotlar o'zbek tilida professional to'ldirildi. Shriflar Google Fonts orqali zamonaviy `'Plus Jakarta Sans'` shriftiga almashtirildi.
- **Visual:** Sidebar, foydalanuvchilar jadvali, modal oynalar, alertlar va tahliliy panellar modern va premium ko'rinishga keltirildi.

---

## Tekshirish va Ishga tushirish yo'riqnomasi

Loyihani lokal kompyuterda ishga tushirish uchun quyidagi buyruqlarni bajaring:

### 1. Backendni ishga tushirish
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 8001
```
*Backend manzili:* `http://127.0.0.1:8001` (Port backend uchun 8001 qilib belgilangan)

### 2. Frontendni ishga tushirish
```bash
cd frontend
npm install
npm run dev
```
*Frontend manzili:* `http://localhost:5173` yoki `http://localhost:5174` (Portga qarab)

### Demo akkountlar:
- **O'qituvchi:** `teacher_demo` / `demo12345`
- **Talaba:** `student_demo` / `demo12345`
- **Administrator:** Django admin orqali yoki backendda yaratilgan admin akkounti bilan kirishingiz mumkin.
