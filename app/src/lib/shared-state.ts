import type { Ingredient, InventoryState, Movement, Recipe } from "@/lib/inventory";

export type SharedState = {
  inventory: InventoryState;
  dailyTraysPerDay: string;
};

export type VersionedSharedState = {
  revision: number;
  data: SharedState | null;
  updatedAt: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) return false;
  return typeof value.id === "string"
    && typeof value.name === "string"
    && typeof value.category === "string"
    && typeof value.unit === "string"
    && Number.isFinite(value.minimum)
    && Number(value.minimum) >= 0
    && Number.isFinite(value.openingStock)
    && Number(value.openingStock) >= 0
    && typeof value.color === "string"
    && (value.recipePerTray === undefined || value.recipePerTray === null || (Number.isFinite(value.recipePerTray) && Number(value.recipePerTray) > 0));
}

function isMovement(value: unknown): value is Movement {
  if (!isRecord(value)) return false;
  return typeof value.id === "string"
    && typeof value.ingredientId === "string"
    && (value.type === "in" || value.type === "out" || value.type === "adjustment")
    && Number.isFinite(value.quantity)
    && typeof value.note === "string"
    && typeof value.createdAt === "string"
    && Number.isFinite(Date.parse(value.createdAt));
}

function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value) || !isRecord(value.quantities)) return false;
  return typeof value.id === "string"
    && typeof value.name === "string"
    && typeof value.panSize === "string"
    && Object.entries(value.quantities).every(([id, quantity]) => id.length > 0 && Number.isFinite(quantity) && Number(quantity) > 0);
}

export function isSharedState(value: unknown): value is SharedState {
  if (!isRecord(value) || !isRecord(value.inventory)) return false;
  const inventory = value.inventory;
  const dailyTarget = Number(value.dailyTraysPerDay);
  return Array.isArray(inventory.ingredients)
    && inventory.ingredients.length <= 1_000
    && inventory.ingredients.every(isIngredient)
    && Array.isArray(inventory.movements)
    && inventory.movements.length <= 20_000
    && inventory.movements.every(isMovement)
    && Array.isArray(inventory.recipes)
    && inventory.recipes.length > 0
    && inventory.recipes.length <= 500
    && inventory.recipes.every(isRecipe)
    && typeof inventory.selectedRecipeId === "string"
    && inventory.recipes.some((recipe) => recipe.id === inventory.selectedRecipeId)
    && Number.isFinite(dailyTarget)
    && dailyTarget > 0
    && dailyTarget <= 1_000;
}
