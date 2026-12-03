export const calculateCourierPrice = (
  weight,
  firstKgCost,
  additionalKgCost,
) => {
  if (weight <= 0) return 0;

  if (weight <= 1) {
    return firstKgCost;
  }

  const additionalWeight = Math.ceil(weight - 1);

  return firstKgCost + additionalWeight * additionalKgCost;
};
