import { EntitySchema } from "typeorm";

export interface Pokemon {
  id: number;
  pokeId: number;
  name: string;
  type: string;
  baseExperience: number | null;
  heightCm: number | null;
  weightKg: number | null;
  createdAt: Date;
}

export const PokemonEntity = new EntitySchema<Pokemon>({
  name: "Pokemon",
  tableName: "pokemons",
  columns: {
    id: {
      primary: true,
      type: "int",
      generated: true,
    },
    pokeId: {
      type: "int",
      unique: true,
      name: "poke_id",
    },
    name: {
      type: "varchar",
      length: 100,
    },
    type: {
      type: "varchar",
      length: 100,
    },
    baseExperience: {
      type: "int",
      nullable: true,
      name: "base_experience",
    },
    heightCm: {
      type: "int",
      nullable: true,
      name: "height_cm",
    },
    weightKg: {
      type: "decimal",
      precision: 6,
      scale: 2,
      nullable: true,
      name: "weight_kg",
      transformer: {
        to: (value: number | null) => value,
        from: (value: string | null) => (value === null ? null : Number(value)),
      },
    },
    createdAt: {
      type: "timestamp",
      createDate: true,
      name: "created_at",
    },
  },
});
