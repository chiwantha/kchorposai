export const generateTrackingNo = (identity) => {
  const prefix = String(identity).toUpperCase().slice(0, 4);

  if (prefix.length !== 4) {
    throw new Error("Tracking identity must be exactly 4 characters");
  }

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const randomLetters = Array.from(
    { length: 3 },
    () => letters[Math.floor(Math.random() * letters.length)],
  ).join("");

  const numbers = Array.from({ length: 9 }, () =>
    Math.floor(Math.random() * 10),
  ).join("");

  return `${prefix}${randomLetters}${numbers}`;
};
