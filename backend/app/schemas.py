from typing import Literal
 
from pydantic import BaseModel, ConfigDict, Field, field_validator
 
 
class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
 
    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("O título não pode ser vazio")
        return value
 
 
class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    done: bool | None = None
 
    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("O título não pode ser vazio")
        return value
 
 
class TaskMove(BaseModel):
    direction: Literal["up", "down"]
 
 
class TaskRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
 
    id: int
    title: str
    done: bool
    position: int