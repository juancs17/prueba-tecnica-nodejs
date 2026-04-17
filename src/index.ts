import "dotenv/config";
import "reflect-metadata";
import app from "./app";
import { AppDataSource } from "./config/database";

const parsedPort = Number.parseInt(process.env.PORT || "", 10);
const PORT = Number.isNaN(parsedPort) ? 3000 : parsedPort;

async function bootstrap(): Promise<void> {
  try {
    await AppDataSource.initialize();
    console.log("Conexion a base de datos establecida");
  } catch (dbError) {
    const message =
      dbError instanceof Error ? dbError.message : "Error desconocido";
    console.warn("No se pudo conectar a la base de datos:", message);
    console.warn(
      "Los endpoints de PokeAPI funcionaran, pero guardar/listar pokemons no.",
    );
  }

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(
      `Endpoint principal: GET http://localhost:${PORT}/external-data`,
    );
  });
}

void bootstrap();
