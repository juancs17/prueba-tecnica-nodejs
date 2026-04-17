import { Request, Response } from "express";
import axios from "axios";
import * as pokemonService from "./pokemon.service";

interface SavePokemonBody {
  name?: string;
}

interface LimitQuery {
  limit?: string;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Error desconocido";
}

export async function getExternalData(
  req: Request<{}, {}, {}, LimitQuery>,
  res: Response,
): Promise<void> {
  try {
    const parsedLimit = Number.parseInt(req.query.limit || "", 10);
    const limit = Number.isNaN(parsedLimit) ? 10 : parsedLimit;
    const pokemons = await pokemonService.getPokemonList(limit);

    res.json({
      success: true,
      total: pokemons.length,
      source: "PokeAPI - https://pokeapi.co",
      data: pokemons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al consultar la PokeAPI",
      error: getErrorMessage(error),
    });
  }
}

export async function getPokemonByName(
  req: Request<{ name: string }>,
  res: Response,
): Promise<void> {
  try {
    const { name } = req.params;
    const pokemon = await pokemonService.getPokemonByName(name);

    res.json({
      success: true,
      data: pokemon,
    });
  } catch (error) {
    const status =
      axios.isAxiosError(error) && error.response?.status === 404 ? 404 : 500;
    res.status(status).json({
      success: false,
      message:
        status === 404
          ? `No se encontró el pokemon "${req.params.name}"`
          : "Error al consultar la PokeAPI",
      error: getErrorMessage(error),
    });
  }
}

export async function savePokemon(
  req: Request<{}, {}, SavePokemonBody>,
  res: Response,
): Promise<void> {
  try {
    const { name } = req.body;

    if (!name) {
      res.status(400).json({
        success: false,
        message: 'El campo "name" es requerido en el body',
      });
      return;
    }

    const pokemonData = await pokemonService.getPokemonByName(name);
    const result = await pokemonService.savePokemon(pokemonData);

    const statusCode = result.saved ? 201 : 200;
    res.status(statusCode).json({ success: true, ...result });
  } catch (error) {
    const status =
      axios.isAxiosError(error) && error.response?.status === 404 ? 404 : 500;
    res.status(status).json({
      success: false,
      message: "Error al guardar el pokemon",
      error: getErrorMessage(error),
    });
  }
}

export async function getSavedPokemons(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const pokemons = await pokemonService.getSavedPokemons();
    res.json({
      success: true,
      total: pokemons.length,
      data: pokemons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error al obtener pokemons guardados",
      error: getErrorMessage(error),
    });
  }
}
