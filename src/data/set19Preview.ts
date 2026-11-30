import { RECIPES } from './itemRecipes';

// These recipes were checked against the Set 19 PBE catalog on November 30.
const verifiedRecipes = new Set([
  'TFT_Item_SpearOfShojin',
  'TFT_Item_GuinsoosRageblade',
  'TFT_Item_GargoyleStoneplate',
]);
export const SET19_PREVIEW_RECIPES = RECIPES.filter(recipe => verifiedRecipes.has(recipe.id));
