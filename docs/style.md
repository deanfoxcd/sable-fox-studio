# House style

Prettier and ESLint enforce formatting, function components and import paths. Run `npm run format` and `npm run lint` before finishing. The rules below are the ones they can't check.

- **Components:** `export default function X`, one per file. A file of small related parts, like `entryParts.tsx`, uses named exports instead.
- **Props:** a named `interface XProps` directly above component `X`, even for a single prop. A comment about the component goes between the two.
- **Imports:** `@/app/...` from another folder, `./` within the same one. Use the same form in `vi.mock`. Images in `public/` keep a relative path, because `@/` only covers `src/`.
- **File names:** camelCase, including components: `quantityPicker.tsx` holds `QuantityPicker`. To change only the case of a name, `git mv` through a temporary name: macOS hides the mismatch, and the Vercel build then fails.
- **Hooks:** in `src/app/hooks/`.
- **Tailwind classes:** left in the order written. `prettier-plugin-tailwindcss` is installed but off on purpose, as sorting would rewrite most files.
