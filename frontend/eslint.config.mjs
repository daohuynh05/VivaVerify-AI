import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const eslintConfig = [
  ...compat.config({
    extends: ["next/core-web-vitals", "next/typescript"],
  }),
  {
    rules: {
      // Legacy demo pages replaced in Iterations 2-5 still contain `any` and img tags;
      // keep as warnings during Iteration 1 and tighten to error in Iteration 5.
      "@typescript-eslint/no-explicit-any": "warn",
      "@next/next/no-img-element": "off",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
];

export default eslintConfig;
