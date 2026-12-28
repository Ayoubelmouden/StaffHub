// Étiquette + champ de formulaire : <Field label="Prénom"><input ... /></Field>
export default function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-xs">
      <span className="font-label text-label-md text-on-surface">{label}</span>
      {children}
    </label>
  );
}
