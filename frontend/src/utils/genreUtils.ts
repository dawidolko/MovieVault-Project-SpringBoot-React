/* "SCI_FI" from the API as people write it: "Sci-fi". */
export const genreLabel = (name: string): string =>
  (name.charAt(0) + name.slice(1).toLowerCase()).replace("_", "-");
