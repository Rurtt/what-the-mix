/** Stone needs a local glyph on devices without Unicode 13 emoji. */
export function ItemIcon({ item }: { item: { slug: string; emoji: string } }) {
  if (item.slug !== "stone") return <>{item.emoji}</>;
  return (
    <svg
      data-stone=""
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 32 32"
      style={{ display: "inline-block", verticalAlign: "-0.12em" }}
    >
      <path
        fill="#686779"
        stroke="#393846"
        strokeWidth="1.4"
        strokeLinejoin="round"
        d="M2 22 5 12 13 5 21 4 28 10 31 22 25 27 11 29 3 26Z"
      />
      <path fill="#c7c5c7" d="M5 12 13 5 21 4 17 11 10 15Z" />
      <path fill="#a5a4ae" d="m5 12 5 3 2 8-9-1Z" />
      <path fill="#92909d" d="m10 15 7-4 7 4-3 6-9 2Z" />
      <path fill="#b2b0b8" d="m17 11 4-7 7 6-4 5Z" />
      <path fill="#535263" d="m21 21 3-6 4-5 3 12-6 5-14 2Z" />
      <path
        fill="none"
        stroke="#eeedf2"
        strokeWidth="1.4"
        strokeLinecap="round"
        d="m8 11 6-5 5-1"
      />
    </svg>
  );
}
