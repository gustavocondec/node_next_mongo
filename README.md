# Aplicación CRUD de empleados

Proyecto base con Express, Next.js y MongoDB para gestionar empleados.

## Estructura

- `backend`: API REST con Express + Mongoose.
- `frontend`: interfaz web con Next.js.
- `docker-compose.yml`: orquestación de MongoDB, backend y frontend.

## Desarrollo local

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

La API se expone en `http://localhost:4000`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

La interfaz se expone en `http://localhost:3000`.

## Con Docker

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`
- MongoDB: `mongodb://localhost:27017`

Los datos de MongoDB se guardan en el volumen `mongo-data`.
