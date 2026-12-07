const SAVED_PLANS_KEY = "where2_saved_plans_v1";
const ITINERARY_KEY = "where2_itinerary_v1";

function readPlanList(key, label) {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return [];

    const plans = JSON.parse(stored);
    if (
      !Array.isArray(plans) ||
      plans.some(
        (plan) =>
          !plan ||
          typeof plan.id !== "string" ||
          typeof plan.name !== "string" ||
          !Number.isFinite(plan.lat) ||
          !Number.isFinite(plan.lng),
      )
    ) {
      throw new TypeError("Saved data is not in the expected format.");
    }

    return plans;
  } catch (error) {
    throw new Error(`Could not read ${label} from local storage.`, {
      cause: error,
    });
  }
}

function writePlanList(key, label, plans) {
  try {
    localStorage.setItem(key, JSON.stringify(plans));
  } catch (error) {
    throw new Error(`Could not save ${label} to local storage.`, {
      cause: error,
    });
  }
}

export function loadSavedPlans() {
  return readPlanList(SAVED_PLANS_KEY, "saved plans");
}

export function saveSavedPlans(plans) {
  writePlanList(SAVED_PLANS_KEY, "saved plans", plans);
}

export function loadItinerary() {
  return readPlanList(ITINERARY_KEY, "the itinerary");
}

export function saveItinerary(plans) {
  writePlanList(ITINERARY_KEY, "the itinerary", plans);
}
