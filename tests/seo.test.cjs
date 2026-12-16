const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Compile only the isolated, pure SEO helpers. No Clerk, MongoDB or network.
function loadTS(name, dependencies = {}) {
  const source = fs.readFileSync(path.join(__dirname, "..", "app", "utils", name + ".ts"), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", outputText)(
    id => { if (!(id in dependencies)) throw new Error("Unexpected module: " + id); return dependencies[id]; },
    module, module.exports
  );
  return module.exports;
}

const seo = loadTS("seo");
const schema = loadTS("datosEstructurados", { "./seo": seo });

test("Each product declares its own canonical and matching Open Graph URL", () => {
  for (const path of ["/", "/guias/exacer-humanidades", "/simuladores/exani-iii-diagnostico", "/paquetes/paquete-integral-exacer"]) {
    const meta = seo.metadataPagina({ title: "Ejemplo", description: "Una descripción", path });
    assert.equal(meta.alternates.canonical, new URL(path, seo.SITE_URL).href);
    assert.equal(meta.openGraph.url, meta.alternates.canonical);
    assert.equal(meta.title, "Ejemplo");
    assert.equal(meta.twitter.images[0], seo.SITE_URL + "/og.png");
  }
});

test("Descriptions are specific, plain text and limited to 160 characters", () => {
  const a = seo.descripcionProducto("Humanidades", "<p>Contenido &amp; ejercicios.</p>", "");
  const b = seo.descripcionProducto("Comunicación", "<p>Contenido &amp; ejercicios.</p>", "");
  assert.notEqual(a, b);
  assert.equal(a, "Humanidades. Contenido & ejercicios.");
  assert.ok(seo.descripcionProducto("Simulador", "Texto ".repeat(60), "").length <= 160);
  assert.equal(seo.descripcionProducto("Guía", "", "Contenido de respaldo"), "Guía. Contenido de respaldo");
});

test("Structured product prices match regular price, discount and free diagnostic", () => {
  const product = { titulo: "Guía", imagen: "/og.png", precio: 249, precio_descuento: 150 };
  const path = "/guias/ejemplo";
  assert.equal(schema.datosProducto(product, path, "Ejemplo").offers.price, 150);
  assert.equal(schema.datosProducto({ ...product, precio_descuento: null }, path, "Ejemplo").offers.price, 249);
  assert.equal(schema.datosProducto({ ...product, precio_descuento: 300 }, path, "Ejemplo").offers.price, 249);
  assert.equal(schema.datosProducto(product, path, "Ejemplo", true).offers.price, 0);
  assert.equal(schema.datosProducto(product, path, "Ejemplo").offers.priceCurrency, "MXN");
});

test("Breadcrumb and list URLs use the canonical public paths", () => {
  const path = "/guias/ejemplo";
  const breadcrumbs = schema.migas(path, { name: "Guías", path: "/guias" }, "Ejemplo");
  assert.deepEqual(breadcrumbs.itemListElement.map(x => x.position), [1, 2, 3]);
  assert.equal(breadcrumbs.itemListElement[2].item, seo.SITE_URL + path);
  assert.equal(schema.listaProductos([{ titulo: "Ejemplo", path }]).itemListElement[0].url, seo.SITE_URL + path);
});

test("Default sharing image exists and has 1200 × 630 dimensions", () => {
  const image = fs.readFileSync(path.join(__dirname, "..", "public", "og.png"));
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
});
