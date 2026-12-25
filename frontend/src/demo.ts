/*
 * The public demo is built with VITE_DEMO=true. It has guests instead of accounts, and the server refuses every write
 * that is not on its list, so the pages leave out the forms that could not work there.
 */
export const DEMO = import.meta.env.VITE_DEMO === "true";
