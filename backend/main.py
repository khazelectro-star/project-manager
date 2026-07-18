from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
from routers import auth, users, tasks
import models
from routers.auth import get_password_hash
from datetime import datetime

app = FastAPI(title="سامانه مدیریت وظایف", version="1.0.0", redirect_slashes=False)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["احراز هویت"])
app.include_router(users.router, prefix="/api/users", tags=["کاربران"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["وظایف"])


@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if not db.query(models.User).filter(models.User.username == "admin").first():
            db.add(
                models.User(
                    username="admin",
                    email="admin@taskmanager.ir",
                    full_name="مدیر سیستم",
                    hashed_password=get_password_hash("admin123"),
                    role="manager",
                )
            )

        if not db.query(models.User).filter(models.User.username == "employee1").first():
            db.add(
                models.User(
                    username="employee1",
                    email="employee1@taskmanager.ir",
                    full_name="کارمند نمونه",
                    hashed_password=get_password_hash("emp123"),
                    role="employee",
                )
            )

        db.commit()

        # Add sample tasks if none exist
        if db.query(models.Task).count() == 0:
            manager = db.query(models.User).filter(models.User.username == "admin").first()
            emp = db.query(models.User).filter(models.User.username == "employee1").first()
            from datetime import timedelta

            sample_tasks = [
                models.Task(
                    title="طراحی رابط کاربری اپلیکیشن موبایل",
                    description="طراحی صفحات اصلی اپلیکیشن موبایل شامل صفحه ورود، داشبورد و پروفایل کاربر",
                    priority="high",
                    status="in_progress",
                    assigned_to_id=emp.id if emp else None,
                    created_by_id=manager.id,
                    due_date=datetime.utcnow() + timedelta(days=5),
                ),
                models.Task(
                    title="نوشتن مستندات فنی پروژه",
                    description="تهیه و تنظیم مستندات کامل API و معماری سیستم",
                    priority="medium",
                    status="pending",
                    assigned_to_id=emp.id if emp else None,
                    created_by_id=manager.id,
                    due_date=datetime.utcnow() + timedelta(days=10),
                ),
                models.Task(
                    title="رفع اشکالات گزارش شده از مشتریان",
                    description="بررسی و رفع باگ‌های موجود در نسخه ۱.۲ محصول",
                    priority="high",
                    status="pending",
                    assigned_to_id=emp.id if emp else None,
                    created_by_id=manager.id,
                ),
                models.Task(
                    title="بهینه‌سازی کوئری‌های پایگاه داده",
                    description="بهینه‌سازی کوئری‌های کند برای بهبود عملکرد سیستم",
                    priority="medium",
                    status="completed",
                    assigned_to_id=emp.id if emp else None,
                    created_by_id=manager.id,
                    notes="تمام کوئری‌ها بهینه شدند و سرعت ۳ برابر افزایش یافت",
                ),
            ]
            for t in sample_tasks:
                db.add(t)
            db.commit()
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "سامانه مدیریت وظایف آماده است"}
