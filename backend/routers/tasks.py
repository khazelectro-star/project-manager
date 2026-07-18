from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import models
import schemas
from database import get_db
from .auth import get_current_user

router = APIRouter()


@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.Task)
    if current_user.role == "employee":
        query = query.filter(models.Task.assigned_to_id == current_user.id)

    total = query.count()
    pending = query.filter(models.Task.status == "pending").count()
    in_progress = query.filter(models.Task.status == "in_progress").count()
    completed = query.filter(models.Task.status == "completed").count()
    cancelled = query.filter(models.Task.status == "cancelled").count()

    now = datetime.utcnow()
    overdue = (
        query.filter(
            models.Task.due_date < now,
            models.Task.status.notin_(["completed", "cancelled"]),
        ).count()
    )

    return {
        "total": total,
        "pending": pending,
        "in_progress": in_progress,
        "completed": completed,
        "cancelled": cancelled,
        "overdue": overdue,
    }


@router.get("/", response_model=List[schemas.TaskResponse])
def get_tasks(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_to: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.Task)

    if current_user.role == "employee":
        query = query.filter(models.Task.assigned_to_id == current_user.id)
    elif assigned_to:
        query = query.filter(models.Task.assigned_to_id == assigned_to)

    if status:
        query = query.filter(models.Task.status == status)
    if priority:
        query = query.filter(models.Task.priority == priority)

    return query.order_by(models.Task.created_at.desc()).all()


@router.post("/", response_model=schemas.TaskResponse)
def create_task(
    task: schemas.TaskCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if current_user.role != "manager":
        raise HTTPException(
            status_code=403, detail="فقط مدیران می‌توانند وظیفه ایجاد کنند"
        )
    db_task = models.Task(**task.model_dump(), created_by_id=current_user.id)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


@router.put("/{task_id}", response_model=schemas.TaskResponse)
def update_task(
    task_id: int,
    task_update: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="وظیفه یافت نشد")

    if current_user.role == "employee":
        if task.assigned_to_id != current_user.id:
            raise HTTPException(status_code=403, detail="دسترسی غیرمجاز")
        allowed = {"status", "notes"}
        update_data = {
            k: v
            for k, v in task_update.model_dump(exclude_none=True).items()
            if k in allowed
        }
    else:
        update_data = task_update.model_dump(exclude_none=True)

    for field, value in update_data.items():
        setattr(task, field, value)

    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if current_user.role != "manager":
        raise HTTPException(
            status_code=403, detail="فقط مدیران می‌توانند وظیفه حذف کنند"
        )
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="وظیفه یافت نشد")
    db.delete(task)
    db.commit()
    return {"message": "وظیفه با موفقیت حذف شد"}
