export default function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  // Evita que datos editoriales puedan cerrar la etiqueta script.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  }} />;
}
