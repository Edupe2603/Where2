import { PLACE_CATEGORIES } from "../data/placeCategories.js";

const STORAGE_KEY = "where2_favorite_categories_v1";
const VALID_CATEGORY_IDS = new Set(PLACE_CATEGORIES.map((category) => category.id));

export function loadFavoriteCategories() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return [];

    const favorites = JSON.parse(stored);
    if (
      !Array.isArray(favorites) ||
      favorites.some(
        (categoryId) =>
          typeof categoryId !== "string" ||
          !VALID_CATEGORY_IDS.has(categoryId),
      )
    ) {
      throw new TypeError("The saved list contains invalid categories.");
    }

    return [...new Set(favorites)];
  } catch (error) {
    throw new Error("Could not read favorite categories.", {
      cause: error,
    });
  }
}

export function saveFavoriteCategories(favorites) {
  try {
    if (
      !Array.isArray(favorites) ||
      favorites.some(
        (categoryId) =>
          typeof categoryId !== "string" ||
          !VALID_CATEGORY_IDS.has(categoryId),
      )
    ) {
      throw new TypeError("The list contains invalid categories.");
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(favorites)]));
  } catch (error) {
    throw new Error("Could not save favorite categories.", {
      cause: error,
    });
  }
}
