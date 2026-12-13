from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from . import models, schemas


def list_tasks(
    db: Session, completed: bool | None = None, search: str | None = None
) -> list[models.Task]:
    statement = select(models.Task).order_by(
        models.Task.created_at.desc(), models.Task.id.desc()
    )
    if completed is not None:
        statement = statement.where(models.Task.completed == completed)
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        statement = statement.where(
            or_(
                models.Task.title.ilike(pattern),
                models.Task.description.ilike(pattern),
            )
        )
    return list(db.scalars(statement).all())


def get_task(db: Session, task_id: int) -> models.Task | None:
    return db.get(models.Task, task_id)


def create_task(db: Session, payload: schemas.TaskCreate) -> models.Task:
    task = models.Task(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(
    db: Session, task: models.Task, payload: schemas.TaskUpdate
) -> models.Task:
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: models.Task) -> None:
    db.delete(task)
    db.commit()
