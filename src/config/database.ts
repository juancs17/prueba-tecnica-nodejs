import { DataSource } from "typeorm";
import { PokemonEntity } from "../pokemon/pokemon.entity";

const dbPort = Number(process.env.DB_PORT);

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST || "localhost",
  port: Number.isNaN(dbPort) ? 3306 : dbPort,
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "pokeapi_db",
  entities: [PokemonEntity],
  synchronize: true,
  logging: false,
});
