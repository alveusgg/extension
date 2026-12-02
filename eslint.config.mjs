// @ts-check
import eslintReact from "@eslint-react/eslint-plugin";
import eslint from "@eslint/js";
import prettiereslint from "eslint-config-prettier";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    name: "eslint/recommended",
    ...eslint.configs.recommended,
  },
  ...tseslint.configs.recommended,
  {
    name: "@eslint-react/recommended-typescript",
    ...eslintReact.configs["recommended-typescript"],
  },
  {
    name: "prettier/config",
    ...prettiereslint,
  },
  {
    languageOptions: {
      parserOptions: {
        ecmaVersion: 2021,
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@eslint-react/dom-no-unsafe-target-blank": "error",
      // TODO: Additional React migrations
      "@eslint-react/naming-convention-ref-name": "off",
      "@eslint-react/set-state-in-effect": "off",
      "@eslint-react/no-use-context": "off",
      "@eslint-react/no-context-provider": "off",
      "@eslint-react/no-children-map": "off",
      "@eslint-react/no-clone-element": "off",
    },
  },
);
