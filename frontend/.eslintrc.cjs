module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended",
  ],
  ignorePatterns: ["dist", ".eslintrc.cjs"],
  parser: "@typescript-eslint/parser",
  plugins: ["react-refresh"],
  rules: {
    "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
  },
  /* A context comes with its hook, and the scores with the words for them. */
  overrides: [
    {
      files: ["src/contexts/*.tsx", "src/components/Scores.tsx"],
      rules: { "react-refresh/only-export-components": "off" },
    },
  ],
};
