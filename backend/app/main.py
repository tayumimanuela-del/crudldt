import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated
 
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session
 
from app.database import Base, engine, get_db
from app.models import Task
from app.schemas import TaskCreate, TaskMove, TaskRead, TaskUpdate
 
 
@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    # Simples para estudo. Em produção, usar migrations (Alembic).
    Base.metadata.create_all(bind=engine)
    yield
 
 
app = FastAPI(title="Lista de Tarefas API", lifespan=lifespan)
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
 
DbSession = Annotated[Session, Depends(get_db)]
 
 
def _get_task_or_404(db: Session, task_id: int) -> Task:
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Tarefa não encontrada")
    return task
 
 
def _ordered_tasks(db: Session) -> list[Task]:
    return list(db.scalars(select(Task).order_by(Task.position, Task.id)))
 
 
@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
 
 
@app.get("/tasks", response_model=list[TaskRead])
def list_tasks(db: DbSession) -> list[Task]:
    return _ordered_tasks(db)
 
 
@app.post("/tasks", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, db: DbSession) -> Task:
    last_position = db.scalar(select(func.coalesce(func.max(Task.position), -1)))
    task = Task(title=payload.title, position=last_position + 1)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task
 
 
@app.patch("/tasks/{task_id}", response_model=TaskRead)
def update_task(task_id: int, payload: TaskUpdate, db: DbSession) -> Task:
    task = _get_task_or_404(db, task_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task
 
 
@app.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: DbSession) -> None:
    task = _get_task_or_404(db, task_id)
    db.delete(task)
    db.commit()
 
 
@app.post("/tasks/{task_id}/move", response_model=list[TaskRead])
def move_task(task_id: int, payload: TaskMove, db: DbSession) -> list[Task]:
    tasks = _ordered_tasks(db)
    index = next((i for i, t in enumerate(tasks) if t.id == task_id), None)
    if index is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Tarefa não encontrada")
 
    target = index - 1 if payload.direction == "up" else index + 1
    if 0 <= target < len(tasks):
        tasks[index], tasks[target] = tasks[target], tasks[index]
        # Renumera tudo para manter as posições sempre contínuas (0..n-1)
        for position, task in enumerate(tasks):
            task.position = position
        db.commit()
    return tasks