import axios from "axios";
import { AppDataSource } from "../config/database";
import { Pokemon, PokemonEntity } from "./pokemon.entity";

interface PokeApiListItem {
  name: string;
  url: string;
}

interface PokeApiListResponse {
  results: PokeApiListItem[];
}

interface PokeApiPokemon {
  id: number;
  name: string;
  base_experience: number | null;
  height: number;
  weight: number;
  types: Array<{ type: { name: string } }>;
  abilities: Array<{ ability: { name: string } }>;
  sprites: {
    front_default: string | null;
  };
}

export interface PokemonApiResponse {
  id: number;
  name: string;
  type: string;
  baseExperience: number | null;
  heightCm: number;
  weightKg: number;
  abilities: string[];
  sprite: string | null;
}

interface SavePokemonResult {
  saved: boolean;
  message: string;
  data: Pokemon;
}

const BASE_URL =
  process.env.EXTERNAL_API_BASE_URL || "https://pokeapi.co/api/v2";

function transformPokemon(raw: PokeApiPokemon): PokemonApiResponse {
  return {
    id: raw.id,
    name: raw.name,
    type: raw.types.map((t) => t.type.name).join(", "),
    baseExperience: raw.base_experience,
    heightCm: raw.height * 10,
    weightKg: Number((raw.weight / 10).toFixed(2)),
    abilities: raw.abilities.map((a) => a.ability.name),
    sprite: raw.sprites.front_default,
  };
}

export async function getPokemonList(
  limit = 20,
): Promise<PokemonApiResponse[]> {
  const response = await axios.get<PokeApiListResponse>(
    `${BASE_URL}/pokemon?limit=${limit}`,
  );
  const pokemons: PokemonApiResponse[] = [];

  for (const item of response.data.results) {
    const detail = await axios.get<PokeApiPokemon>(item.url);
    pokemons.push(transformPokemon(detail.data));
  }

  return pokemons;
}

export async function getPokemonByName(
  name: string,
): Promise<PokemonApiResponse> {
  const response = await axios.get<PokeApiPokemon>(
    `${BASE_URL}/pokemon/${name.toLowerCase()}`,
  );
  return transformPokemon(response.data);
}

export async function savePokemon(
  pokemonData: PokemonApiResponse,
): Promise<SavePokemonResult> {
  const repo = AppDataSource.getRepository(PokemonEntity);

  const existing = await repo.findOne({ where: { pokeId: pokemonData.id } });
  if (existing) {
    return {
      saved: false,
      message: "Este pokemon ya estaba guardado",
      data: existing,
    };
  }

  const newPokemon = repo.create({
    pokeId: pokemonData.id,
    name: pokemonData.name,
    type: pokemonData.type,
    baseExperience: pokemonData.baseExperience,
    heightCm: pokemonData.heightCm,
    weightKg: pokemonData.weightKg,
  });

  const savedPokemon = await repo.save(newPokemon);
  return {
    saved: true,
    message: "Pokemon guardado correctamente",
    data: savedPokemon,
  };
}

export async function getSavedPokemons(): Promise<Pokemon[]> {
  const repo = AppDataSource.getRepository(PokemonEntity);
  return repo.find({ order: { createdAt: "DESC" } });
}
