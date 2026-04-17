## ¿Qué hace este proyecto?

- Consulta la PokeAPI y transforma la respuesta: convierte unidades (altura a cm, peso a kg), filtra solo los campos relevantes y normaliza el tipo del pokemon.
- Guarda pokemons consultados en una base de datos MySQL usando TypeORM.
- Permite subir archivos a Azure Blob Storage y generar URLs temporales con SAS (Shared Access Signature).

## API externa usada

**PokeAPI** — `https://pokeapi.co/api/v2`  
API pública y gratuita, no requiere autenticación.

---

## Estructura del proyecto

```
src/
├── index.ts                  # Punto de entrada
├── app.ts                    # Configuración de Express y rutas
├── config/
│   └── database.ts           # Configuración TypeORM / MySQL
├── pokemon/
│   ├── pokemon.entity.ts     # Entidad TypeORM (tabla en BD)
│   ├── pokemon.service.ts    # Lógica de negocio
│   ├── pokemon.controller.ts # Manejo de requests HTTP
│   └── pokemon.module.ts     # Registro de rutas
└── files/
  ├── files.service.ts      # Lógica Azure Blob Storage + SAS
  ├── files.controller.ts   # Manejo de requests HTTP
  └── files.module.ts       # Registro de rutas con multer
```

---

## Cómo ejecutarlo localmente

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/juancs17/prueba-tecnica-nodejs.git
cd prueba-tecnica-nodejs
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` con tus valores:

```env
PORT=3000

# MySQL (opcional, la app corre sin BD)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=pokeapi_db

# Azure Storage (opcional, solo para endpoints de archivos)
AZURE_STORAGE_ACCOUNT_NAME=tu_storage_account
AZURE_STORAGE_ACCOUNT_KEY=tu_account_key
AZURE_STORAGE_CONTAINER_NAME=uploads
```

> **Nota:** Si no configuras la base de datos, los endpoints de PokeAPI (`/external-data`) seguirán funcionando con normalidad.

### 3. Iniciar el servidor

```bash
# Producción
npm run build
npm start

# Desarrollo (con recarga automática)
npm run dev
```

---

## Endpoints disponibles

| Método | Ruta                   | Descripción                       |
| ------ | ---------------------- | --------------------------------- |
| GET    | `/external-data`       | Lista de pokemons transformados   |
| GET    | `/external-data/:name` | Pokemon específico por nombre     |
| POST   | `/external-data/save`  | Guarda un pokemon en la BD        |
| GET    | `/saved-pokemons`      | Pokemons guardados en la BD       |
| POST   | `/files/upload`        | Sube archivo a Azure Blob Storage |
| GET    | `/files/sas/:blobName` | Genera URL SAS (válida 1 hora)    |

### Ejemplo de respuesta — `GET /external-data?limit=3`

```json
{
  "success": true,
  "total": 3,
  "source": "PokeAPI - https://pokeapi.co",
  "data": [
    {
      "id": 1,
      "name": "bulbasaur",
      "type": "grass, poison",
      "baseExperience": 64,
      "heightCm": 70,
      "weightKg": 6.9,
      "abilities": ["overgrow", "chlorophyll"],
      "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/..."
    }
  ]
}
```

---

## Despliegue en Azure

### 1. Azure App Service

Se usaría **Azure App Service** para desplegar la API como una Web App de Node.js.

```
Recurso: App Service
Runtime: Node.js 18 LTS
Sistema operativo: Linux
```

### 2. Variables de entorno en Azure

Desde el portal de Azure → App Service → **Configuration → Application Settings**, se agregan las mismas variables del archivo `.env`:

- `PORT`
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `AZURE_STORAGE_ACCOUNT_NAME`, `AZURE_STORAGE_ACCOUNT_KEY`, `AZURE_STORAGE_CONTAINER_NAME`

### 3. Despliegue desde GitHub

En Azure App Service → **Deployment Center**, se conecta el repositorio de GitHub y se configura el branch (`main`). Cada push activa un despliegue automático (CI/CD).

```
Source: GitHub
Branch: main
Build provider: App Service Build Service (Kudu)
```

### 4. Base de datos

Se usaría **Azure Database for MySQL (Flexible Server)** como base de datos administrada, conectada al App Service por cadena de conexión.

### 5. Archivos — Azure Blob Storage con SAS

El proyecto ya incluye el servicio de archivos. El flujo es:

1. El cliente hace `POST /files/upload` con el archivo en `form-data`.
2. El backend sube el archivo directamente a Azure Blob Storage desde memoria (sin guardarlo en disco).
3. Para acceder al archivo, se llama `GET /files/sas/:blobName` que genera una **URL firmada con SAS** válida por 1 hora, con permisos solo de lectura.

Esto evita exponer el blob de forma pública permanente.

```
Storage Account → Container "uploads" → Blobs con nombre {timestamp}-{nombre_original}
```

### URL pública

Al desplegar, la app queda accesible en:

```
https://nombre-de-app.azurewebsites.net
```
