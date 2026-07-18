from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import models
import schemas
from database import get_db
from .auth import get_current_user, get_password_hash

router = APIRouter()


def require_manager(
    current_user: models.User = Depends(get_current_user),
) -> models.User:
    if current_user.role != "manager":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="فقط مدیران می‌توانند این عملیات را انجام دهند",
        )
    return current_user


@router.get("/", response_model=List[schemas.UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_manager),
):
    return db.query(models.User).filter(models.User.is_active == 1).all()


@router.get("/employees", response_model=List[schemas.UserResponse])
def get_employees(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.User)
        .filter(models.User.role == "employee", models.User.is_active == 1)
        .all()
    )


@router.post("/", response_model=schemas.UserResponse)
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_manager),
):
    if db.query(models.User).filter(models.User.username == user.username).first():
        raise HTTPException(
            status_code=400, detail="نام کاربری قبلاً استفاده شده است"
        )
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="ایمیل قبلاً استفاده شده است")

    db_user = models.User(
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        hashed_password=get_password_hash(user.password),
        role=user.role,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_manager),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="کاربر یافت نشد")
    if user.id == current_user.id:
        raise HTTPException(
            status_code=400, detail="نمی‌توانید حساب خود را حذف کنید"
        )
    user.is_active = 0
    db.commit()
    return {"message": "کاربر با موفقیت حذف شد"}
