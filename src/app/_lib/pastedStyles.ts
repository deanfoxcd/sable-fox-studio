import { FONTS, SIZES } from './journal';

// Pasted text may bring any font or size. Only the toolbar's own are kept.
export function keepListedStyles(html: string) {
  const page = new DOMParser().parseFromString(html, 'text/html');
  const listed = (list: { value: string }[], value: string) =>
    list.some((option) => option.value === value);

  page.body.querySelectorAll<HTMLElement>('[style]').forEach((element) => {
    const { style } = element;
    if (!listed(FONTS, style.fontFamily)) style.fontFamily = '';
    if (!listed(SIZES, style.fontSize)) style.fontSize = '';
  });

  return page.body.innerHTML;
}
