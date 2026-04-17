import express, { NextFunction, Request, Response } from "express";
import morgan from "morgan";
import filesModule from "./files/files.module";
import { getSavedPokemons } from "./pokemon/pokemon.controller";
import pokemonModule from "./pokemon/pokemon.module";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "API REST - PokeAPI Backend",
    endpoints: {
      "GET /external-data": "Lista de pokemons transformados desde PokeAPI",
      "GET /external-data/:name": "Un pokemon especifico por nombre",
      "POST /external-data/save": "Guarda un pokemon en la base de datos local",
      "GET /saved-pokemons": "Pokemons guardados en la base de datos",
      "POST /files/upload": "Sube un archivo a Azure Blob Storage",
      "GET /files/sas/:blobName": "Genera URL SAS para un archivo de Azure",
    },
  });
});

app.use("/external-data", pokemonModule);
app.use("/files", filesModule);
app.get("/saved-pokemons", getSavedPokemons);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Ruta no encontrada" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res
    .status(500)
    .json({ success: false, message: "Error interno del servidor" });
});

export default app;
