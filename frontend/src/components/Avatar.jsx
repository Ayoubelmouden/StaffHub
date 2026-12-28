// Pastille avec les initiales (pas de photo dans ce projet)
// Utilisation : <Avatar name="Lucas Moreau" />  ou  <Avatar name="Lucas Moreau" size="lg" />
const SIZES = {
  sm: "w-9 h-9 text-label-md",
  md: "w-10 h-10 text-label-md",
  lg: "w-12 h-12 text-label-lg",
};

export default function Avatar({ name = "", size = "md" }) {
  const words = name.split(" ").filter(Boolean);
  const initials = words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <span
      className={`${SIZES[size]} shrink-0 rounded-full bg-primary-container text-on-primary-container border border-outline-variant inline-flex items-center justify-center font-label font-semibold`}
      aria-hidden="true"
    >
      {initials || "?"}
    </span>
  );
}
