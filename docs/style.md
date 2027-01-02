# House style

Run `npm run format` and `npm run lint` before finishing. They catch formatting, components that aren't function declarations, and relative imports from another folder. The rest of these rules are on you.

- **Components:** `export default function X`, one exported component per file. Small private helper components can sit beside it. A file of small related parts, like `entryParts.tsx`, uses named exports instead.
- **Props:** a named `interface XProps` directly above component `X`, even for a single prop. A comment about the component goes between the two. If `generateMetadata` shares the interface, it goes above that instead.
- **Imports:** `@/app/...` from another folder, `./` within the same one. Use the same form in `vi.mock`. Images in `public/` keep a relative path, because `@/` only covers `src/`.
- **File names:** camelCase, including component files such as `quantityPicker.tsx`. To change only the case of a name, `git mv` through a temporary name: macOS hides the mismatch, and the Vercel build then fails.
- **Hooks:** in `src/app/hooks/`.
- **Tailwind classes:** left in the order written. `prettier-plugin-tailwindcss` is installed but off on purpose, as sorting would rewrite most files.
