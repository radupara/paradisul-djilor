/** Un titlu din două propoziții: fiecare pe rândul ei. */
export function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split(/(?<=[.?!])\s+/).map((s, i) => (
        <span className="pd-line" key={i}>
          {s}{" "}
        </span>
      ))}
    </>
  );
}
