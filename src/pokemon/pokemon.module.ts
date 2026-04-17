import { Router } from "express";
import {
  getExternalData,
  getPokemonByName,
  savePokemon,
} from "./pokemon.controller";

const router = Router();

router.get("/", getExternalData);
router.get("/:name", getPokemonByName);
router.post("/save", savePokemon);

export default router;
