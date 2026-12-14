# Lista de Tarefas — React + TypeScript (Vite) + FastAPI (uv) + PostgreSQL + Docker
 
## Como rodar
 
```bash
# 1) Banco + backend
cp .env.example .env
docker compose up --build -d          # API em http://localhost:8000/docs
 
# 2) Frontend
cd frontend
cp .env.example .env
npm install
npm run dev                           # http://localhost:5173
```
 
## Endpoints
 
| Método | Rota                 | Ação                       |
|--------|----------------------|----------------------------|
| GET    | /tasks               | Lista (ordenada)           |
| POST   | /tasks               | Cria `{title}`             |
| PATCH  | /tasks/{id}          | Edita `{title?, done?}`    |
| DELETE | /tasks/{id}          | Remove                     |
| POST   | /tasks/{id}/move     | Reordena `{direction}`     |
 
## Qualidade
```bash
cd frontend && npm run lint
cd backend  && uv run ruff check . && uv run ruff format .
```
