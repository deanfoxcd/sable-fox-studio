import { FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';

// What an entry can contain. The editor, the save check and the public pages
// share this list, so they cannot disagree.
export const journalExtensions = [
  StarterKit.configure({
    heading: { levels: [2] },
    code: false,
    codeBlock: false,
    link: { openOnClick: false },
  }),
  TextStyle,
  FontFamily,
  FontSize,
];
