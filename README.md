# سامانه مدیریت وظایف شرکت 📋

یک سامانه کامل مدیریت وظایف به زبان فارسی با قابلیت تفکیک نقش مدیر و کارمند.

## ویژگی‌های اصلی

### مدیر (Manager)
- ایجاد، ویرایش و حذف وظایف
- تخصیص وظیفه به کارمندان
- مشاهده داشبورد آماری کامل
- مدیریت کارمندان (افزودن و حذف)
- فیلتر و جستجو در وظایف

### کارمند (Employee)
- مشاهده وظایف محوله
- به‌روزرسانی وضعیت وظیفه (در انتظار، در حال انجام، انجام شده)
- ثبت یادداشت پیشرفت کار
- داشبورد اختصاصی

### سایر امکانات
- احراز هویت با JWT
- رابط کاربری کاملاً فارسی (RTL)
- طراحی ریسپانسیو (موبایل‌فرندلی)
- نشانگر وظایف گذشته از موعد

## تکنولوژی‌ها

| بخش | تکنولوژی |
|-----|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | FastAPI + Python |
| Database | SQLite |
| Auth | JWT (python-jose) |
| Font | Vazirmatn |

## راه‌اندازی

### پیش‌نیازها
- Python 3.10+
- Node.js 18+

### بک‌اند

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### فرانت‌اند

```bash
cd frontend
npm install
npm run dev
```

سپس مرورگر را باز کرده و به آدرس `http://localhost:5173` بروید.

## حساب‌های کاربری پیش‌فرض

| نقش | نام کاربری | رمز عبور |
|-----|------------|-----------|
| مدیر | `admin` | `admin123` |
| کارمند | `employee1` | `emp123` |

## وضعیت‌های وظیفه

| وضعیت | توضیح |
|--------|-------|
| در انتظار | وظیفه ایجاد شده و منتظر شروع |
| در حال انجام | کارمند مشغول انجام وظیفه است |
| انجام شده | وظیفه تکمیل شده |
| لغو شده | وظیفه لغو شده |

## اولویت‌های وظیفه

- 🔴 **بالا** — وظایف فوری
- 🟡 **متوسط** — وظایف معمولی  
- 🟢 **کم** — وظایف با اهمیت کمتر

## ساختار پروژه

```
workspace/
├── backend/
│   ├── main.py          # نقطه ورود و startup
│   ├── database.py      # تنظیمات SQLite
│   ├── models.py        # مدل‌های SQLAlchemy
│   ├── schemas.py       # Pydantic schemas
│   ├── requirements.txt
│   └── routers/
│       ├── auth.py      # احراز هویت و JWT
│       ├── users.py     # مدیریت کاربران
│       └── tasks.py     # مدیریت وظایف
└── frontend/
    └── src/
        ├── App.jsx
        ├── contexts/    # AuthContext
        ├── pages/       # Login, Dashboard, Tasks, Users
        ├── components/  # Navbar, Modal, LoadingSpinner
        └── utils/       # api.js, helpers.js
```
