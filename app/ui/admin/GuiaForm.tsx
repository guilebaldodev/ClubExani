
"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { guiaSchema, GuiaFormValues } from "@/schemas/guiaSchema";
import { examenOptions } from "@/consts/options";
import styles from "@/app/panel-de-control/crear-pregunta/add.module.css";
import Select from "react-select";
import { toast } from "react-toastify";
import dynamic from "next/dynamic";
import { z } from "zod";

const ReactQuill = dynamic(
  () => import("react-quill-new"),
  { ssr: false }
);

type SimuladorOption = {
  value: string;
  label: string;
};

type Props = {
  guiaId?: string;
  initialValues?: GuiaFormValues;
};

const defaultValues: GuiaFormValues = {
  titulo: "",
  slug: "",
  descripcion_corta: "",
  examen: examenOptions[0].value,
  categoria: "",
  imagen: "",
  paginas: 0,
  precio: 0,
  precio_descuento: null,
  archivo: "",
  diagnostico: {
    visible: false,
    simulador: null,
  },
  cuadros_informativos: {
    visible: false,
    items: [],
  },
  incluye: {
    visible: false,
    items: [],
  },
  secciones_html: {
    visible: false,
    items: [],
  },
  simuladores: [],
  mostrar_simuladores: false,
  preguntas_frecuentes: {
    visible: false,
    items: [],
  },
  activo: false,
};

// VALIDACIÓN DE IMPORTACIÓN JSON

const baseSchema = guiaSchema.innerType();

const importSchema = baseSchema.partial().extend({
  diagnostico:
    baseSchema.shape.diagnostico.partial().strict().optional(),

  cuadros_informativos:
    baseSchema.shape.cuadros_informativos.partial().strict().optional(),

  incluye:
    baseSchema.shape.incluye.partial().strict().optional(),

  secciones_html:
    baseSchema.shape.secciones_html.partial().strict().optional(),

  preguntas_frecuentes:
    baseSchema.shape.preguntas_frecuentes.partial().strict().optional(),

}).strict();

// COMPONENTE DE SECCIÓN

function Section({
  title,
  toggle,
  children,
}: {
  title: string;
  toggle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.complete_form}>
      <div className={styles.section_header}>
        <h3>{title}</h3>
        {toggle}
      </div>

      <div className={styles.add_product_inputs}>
        {children}
      </div>
    </div>
  );
}

// COMPONENTE DE CAMPO

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.input_duo}>
      <label>{label}</label>
      {children}

      {error && (
        <p className={styles.error}>{error}</p>
      )}
    </div>
  );
}

// FORMULARIO PRINCIPAL

export default function GuiaForm({
  guiaId,
  initialValues,
}: Props) {

  const editing = Boolean(guiaId);

  const [simuladoresOptions, setSimuladoresOptions] =
    useState<SimuladorOption[]>([]);

  const [loadingSimuladores, setLoadingSimuladores] =
    useState(false);

  const [saving, setSaving] = useState(false);
  const [json, setJson] = useState("");
  const [importError, setImportError] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);

  const {
    register,
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<GuiaFormValues>({
    resolver: zodResolver(guiaSchema),
    defaultValues: initialValues ?? defaultValues,
  });

  const cuadros = useFieldArray({
    control,
    name: "cuadros_informativos.items",
  });

  const secciones = useFieldArray({
    control,
    name: "secciones_html.items",
  });

  const preguntas = useFieldArray({
    control,
    name: "preguntas_frecuentes.items",
  });

  const incluye = watch("incluye.items");

  // CARGAR SIMULADORES

  useEffect(() => {
    const cargar = async () => {
      setLoadingSimuladores(true);

      try {
        const res = await fetch(
          "/api/simuladores?options=true"
        );

        if (!res.ok) {
          throw new Error(
            "No se pudieron obtener los simuladores"
          );
        }

        const result = await res.json();

        const items = Array.isArray(result)
          ? result
          : result.simuladores;

        if (!Array.isArray(items)) {
          throw new Error("Formato inválido");
        }

        setSimuladoresOptions(
          items.map(
            (s: {
              _id: string;
              titulo: string;
              examen?: string;
            }) => ({
              value: s._id,
              label: s.examen
                ? `${s.titulo} (${s.examen})`
                : s.titulo,
            })
          )
        );

      } catch (error) {
        console.error(error);
        toast.error("No se pudieron cargar los simuladores");

      } finally {
        setLoadingSimuladores(false);
      }
    };

    cargar();
  }, []);

  // GENERAR SLUG

  const generarSlug = () => {
    const slug = getValues("titulo")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    setValue("slug", slug, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // IMPORTAR JSON

  const importarJSON = () => {
    try {
      const patch = importSchema.parse(
        JSON.parse(json)
      );

      const actual = getValues();

      const merged: GuiaFormValues = {
        ...actual,
        ...patch,

        diagnostico: {
          ...actual.diagnostico,
          ...patch.diagnostico,
        },

        cuadros_informativos: {
          ...actual.cuadros_informativos,
          ...patch.cuadros_informativos,
        },

        incluye: {
          ...actual.incluye,
          ...patch.incluye,
        },

        secciones_html: {
          ...actual.secciones_html,
          ...patch.secciones_html,
        },

        preguntas_frecuentes: {
          ...actual.preguntas_frecuentes,
          ...patch.preguntas_frecuentes,
        },
      };

      if (
        merged.precio_descuento !== null &&
        merged.precio_descuento >= merged.precio
      ) {
        throw new Error(
          "El descuento debe ser menor al precio original"
        );
      }

      reset(merged, {
        keepDefaultValues: true,
      });

      dialogRef.current?.close();

      setJson("");
      setImportError("");

      toast.success("Datos importados correctamente");

    } catch (error) {
      setImportError(
        error instanceof z.ZodError
          ? error.issues
              .map(
                (i) => `${i.path.join(".")}: ${i.message}`
              )
              .join("\n")
          : error instanceof Error
          ? error.message
          : "JSON inválido"
      );
    }
  };

  // VISTA PREVIA

const vistaPrevia = () => {
  try {
    const { archivo, ...datos } = getValues();

    sessionStorage.setItem(
      "guia-vista-previa",
      JSON.stringify(datos)
    );

    const tab = window.open(
      "/panel-de-control/guias/vista-previa",
      "_blank"
    );

    if (!tab) {
      toast.error(
        "Permite las ventanas emergentes para abrir la vista previa"
      );
    } else {
      tab.opener = null;
    }

  } catch {
    toast.error("No se pudo preparar la vista previa");
  }
};

  // CREAR O ACTUALIZAR GUÍA

  const onSubmit = async (data: GuiaFormValues) => {
    setSaving(true);

    try {
      const url = editing
        ? `/api/guias/${guiaId}`
        : "/api/guias";

      const res = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.error ||
          result.message ||
          "Error al guardar la guía"
        );
      }

      toast.success(
        editing
          ? "Guía actualizada correctamente"
          : "Guía creada correctamente"
      );

      reset(editing ? data : defaultValues);

    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al guardar la guía"
      );

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.add_question_container}>

      {/* TÍTULO */}

      <div className={styles.add_product_title}>
        <h2>
          {editing ? "Editar guía" : "Crear una guía"}
        </h2>

        <div className={styles.titles_buttons}>
          <button
            type="button"
            className={styles.bordered}
            onClick={() => {
              setImportError("");
              dialogRef.current?.showModal();
            }}
          >
            Importar JSON
          </button>

          <button type="button" onClick={vistaPrevia}>
            Vista previa
          </button>
        </div>
      </div>

      {/* MODAL JSON */}

      <dialog
        ref={dialogRef}
        className={styles.json_dialog}
      >
        <h3>Importar JSON</h3>

        <p>
          Pega un objeto JSON. Los campos presentes
          reemplazarán los actuales; los arreglos
          incluidos se reemplazarán completos.
        </p>

        <textarea
          aria-label="Objeto JSON"
          value={json}
          onChange={(e) => {
            setJson(e.target.value);
            setImportError("");
          }}
          placeholder={'{\n  "titulo": "Guía de estudio"\n}'}
          spellCheck={false}
        />

        {importError && (
          <p
            className={styles.error}
            style={{ whiteSpace: "pre-wrap" }}
          >
            {importError}
          </p>
        )}

        <div className={styles.form_buttons}>
          <button
            type="button"
            className={styles.red_button}
            onClick={() => dialogRef.current?.close()}
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={importarJSON}
          >
            Importar datos
          </button>
        </div>
      </dialog>

      {/* FORMULARIO */}

      <form
        className={styles.add_product_form}
        onSubmit={handleSubmit(
          onSubmit,
          () => toast.error("Revisa los campos del formulario")
        )}
      >
        <div className={styles.form_container}>

          {/* INFORMACIÓN GENERAL */}

          <Section title="Información general">

            <Field
              label="Título"
              error={errors.titulo?.message}
            >
              <input {...register("titulo")} />
            </Field>

            <Field
              label="Slug"
              error={errors.slug?.message}
            >
              <div className={styles.inline_input}>
                <input {...register("slug")} />

                <button
                  type="button"
                  className={styles.secondary_button}
                  onClick={generarSlug}
                >
                  Generar
                </button>
              </div>

              <small className={styles.help_text}>
                /guias/{watch("slug") || "nombre-de-la-guia"}
              </small>
            </Field>

            <div className={styles.double_input}>

              <Field
                label="Examen"
                error={errors.examen?.message}
              >
                <Controller
                  name="examen"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={examenOptions}
                      value={examenOptions.find(
                        (o) => o.value === field.value
                      )}
                      onChange={(o) => {
                        if (o) field.onChange(o.value);
                      }}
                    />
                  )}
                />
              </Field>

              <Field
                label="Categoría"
                error={errors.categoria?.message}
              >
                <input {...register("categoria")} />
              </Field>

            </div>

            <Field
              label="Descripción corta"
              error={errors.descripcion_corta?.message}
            >
              <Controller
                name="descripcion_corta"
                control={control}
                render={({ field }) => (
                  <ReactQuill
                    theme="snow"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    style={{
                      height: "120px",
                      marginBottom: "3rem",
                    }}
                  />
                )}
              />
            </Field>

            <Field
              label="URL de imagen de portada"
              error={errors.imagen?.message}
            >
              <input {...register("imagen")} />
            </Field>

            <Field
  label="Número de páginas"
  error={errors.paginas?.message}
>
  <input
    type="number"
    min="1"
    step="1"
    placeholder="Ej. 206"
    {...register("paginas", {
      valueAsNumber: true,
    })}
  />
</Field>

            <Field
              label="Ruta del PDF en Vercel Blob"
              error={errors.archivo?.message}
            >
              <input
                {...register("archivo")}
                placeholder="guias/acredita-bach.pdf"
              />

              <small className={styles.help_text}>
                Ruta del PDF en Vercel Blob privado.
              </small>
            </Field>

          </Section>

          {/* PRECIOS */}

          <Section title="Precios">

            <div className={styles.double_input}>

              <Field
                label="Precio normal (MXN)"
                error={errors.precio?.message}
              >
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register("precio", {
                    valueAsNumber: true,
                  })}
                />
              </Field>

              <Field
                label="Precio con descuento (MXN)"
                error={errors.precio_descuento?.message}
              >
                <Controller
                  name="precio_descuento"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Sin descuento"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? null
                            : e.target.valueAsNumber
                        )
                      }
                      onBlur={field.onBlur}
                    />
                  )}
                />
              </Field>

            </div>

          </Section>

          {/* DIAGNÓSTICO GRATUITO */}

          <Section
            title="Diagnóstico gratuito"
            toggle={
              <label className={styles.visibility_control}>
                <input
                  type="checkbox"
                  {...register("diagnostico.visible")}
                />
                Mostrar sección
              </label>
            }
          >

            <Field
              label="Simulador de diagnóstico"
              error={errors.diagnostico?.simulador?.message}
            >
              <Controller
                name="diagnostico.simulador"
                control={control}
                render={({ field }) => (
                  <Select<SimuladorOption>
                    isClearable
                    isLoading={loadingSimuladores}
                    options={simuladoresOptions}
                    value={
                      simuladoresOptions.find(
                        (o) => o.value === field.value
                      ) ?? null
                    }
                    onChange={(o) =>
                      field.onChange(o?.value ?? null)
                    }
                  />
                )}
              />
            </Field>

          </Section>

          {/* CUADROS INFORMATIVOS */}

          <Section
            title="Cuadros informativos"
            toggle={
              <label className={styles.visibility_control}>
                <input
                  type="checkbox"
                  {...register("cuadros_informativos.visible")}
                />
                Mostrar sección
              </label>
            }
          >

            {cuadros.fields.map((item, index) => (
              <div
                key={item.id}
                className={styles.dynamic_item}
              >

                <div className={styles.dynamic_item_header}>
                  <h4>Cuadro informativo {index + 1}</h4>

                  <button
                    type="button"
                    className={styles.delete_item_button}
                    onClick={() => cuadros.remove(index)}
                  >
                    Eliminar
                  </button>
                </div>

                <div className={styles.double_input}>

                  <Field
                    label="Título"
                    error={
                      errors.cuadros_informativos
                        ?.items?.[index]?.titulo?.message
                    }
                  >
                    <input
                      {...register(
                        `cuadros_informativos.items.${index}.titulo`
                      )}
                    />
                  </Field>

                  <Field
                    label="Color"
                    error={
                      errors.cuadros_informativos
                        ?.items?.[index]?.color?.message
                    }
                  >
                    <input
                      type="color"
                      className={styles.color_input}
                      {...register(
                        `cuadros_informativos.items.${index}.color`
                      )}
                    />
                  </Field>

                </div>

                <Field
                  label="Texto"
                  error={
                    errors.cuadros_informativos
                      ?.items?.[index]?.texto?.message
                  }
                >
                  <Controller
                    name={`cuadros_informativos.items.${index}.texto`}
                    control={control}
                    render={({ field }) => (
                      <ReactQuill
                        theme="snow"
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        style={{
                          height: "120px",
                          marginBottom: "3rem",
                        }}
                      />
                    )}
                  />
                </Field>

              </div>
            ))}

            <button
              type="button"
              className={styles.add_item_button}
              onClick={() =>
                cuadros.append({
                  titulo: "",
                  color: "#0056D2",
                  texto: "",
                })
              }
            >
              + Agregar cuadro informativo
            </button>

          </Section>

          {/* QUÉ INCLUYE */}

          <Section
            title="¿Qué incluye la guía?"
            toggle={
              <label className={styles.visibility_control}>
                <input
                  type="checkbox"
                  {...register("incluye.visible")}
                />
                Mostrar sección
              </label>
            }
          >

            {incluye.map((item, index) => (
              <Field
                key={index}
                label={`Elemento ${index + 1}`}
                error={errors.incluye?.items?.[index]?.message}
              >

                <div className={styles.inline_input}>
                  <input
                    value={item}
                    onChange={(e) =>
                      setValue(
                        `incluye.items.${index}`,
                        e.target.value,
                        { shouldDirty: true }
                      )
                    }
                  />

                  <button
                    type="button"
                    className={styles.delete_item_button}
                    onClick={() =>
                      setValue(
                        "incluye.items",
                        incluye.filter((_, i) => i !== index),
                        {
                          shouldDirty: true,
                          shouldValidate: true,
                        }
                      )
                    }
                  >
                    Eliminar
                  </button>
                </div>

              </Field>
            ))}

            <button
              type="button"
              className={styles.add_item_button}
              onClick={() =>
                setValue(
                  "incluye.items",
                  [...incluye, ""],
                  { shouldDirty: true }
                )
              }
            >
              + Agregar elemento
            </button>

          </Section>

          {/* SECCIONES HTML */}

          <Section
            title="Secciones libres de HTML"
            toggle={
              <label className={styles.visibility_control}>
                <input
                  type="checkbox"
                  {...register("secciones_html.visible")}
                />
                Mostrar sección
              </label>
            }
          >

            {secciones.fields.map((item, index) => (
              <div
                key={item.id}
                className={styles.dynamic_item}
              >

                <div className={styles.dynamic_item_header}>
                  <h4>Sección HTML {index + 1}</h4>

                  <button
                    type="button"
                    className={styles.delete_item_button}
                    onClick={() => secciones.remove(index)}
                  >
                    Eliminar
                  </button>
                </div>

                <label className={styles.visibility_control}>
                  <input
                    type="checkbox"
                    {...register(
                      `secciones_html.items.${index}.visible`
                    )}
                  />
                  Mostrar este bloque
                </label>

                <Field
                  label="Código HTML"
                  error={
                    errors.secciones_html
                      ?.items?.[index]?.html?.message
                  }
                >
                  <textarea
                    className={styles.html_textarea}
                    {...register(
                      `secciones_html.items.${index}.html`
                    )}
                    spellCheck={false}
                  />
                </Field>

              </div>
            ))}

            <button
              type="button"
              className={styles.add_item_button}
              onClick={() =>
                secciones.append({
                  html: "",
                  visible: true,
                })
              }
            >
              + Agregar sección html
            </button>

          </Section>

          {/* SIMULADORES ASOCIADOS */}

          <Section
            title="Simuladores asociados"
            toggle={
              <label className={styles.visibility_control}>
                <input
                  type="checkbox"
                  {...register("mostrar_simuladores")}
                />
                Mostrar sección
              </label>
            }
          >

            <Field
              label="Simuladores incluidos en la compra"
              error={errors.simuladores?.message}
            >
              <Controller
                name="simuladores"
                control={control}
                render={({ field }) => (
                  <Select<SimuladorOption, true>
                    isMulti
                    isLoading={loadingSimuladores}
                    options={simuladoresOptions}
                    value={simuladoresOptions.filter(
                      (o) => field.value.includes(o.value)
                    )}
                    onChange={(selected) =>
                      field.onChange(
                        selected.map((o) => o.value)
                      )
                    }
                  />
                )}
              />

              <small className={styles.help_text}>
                Se otorgarán al comprador aunque la
                sección esté oculta.
              </small>
            </Field>

          </Section>

          {/* PREGUNTAS FRECUENTES */}

          <Section
            title="Preguntas frecuentes"
            toggle={
              <label className={styles.visibility_control}>
                <input
                  type="checkbox"
                  {...register("preguntas_frecuentes.visible")}
                />
                Mostrar sección
              </label>
            }
          >

            {preguntas.fields.map((item, index) => (
              <div
                key={item.id}
                className={styles.dynamic_item}
              >

                <div className={styles.dynamic_item_header}>
                  <h4>Pregunta frecuente {index + 1}</h4>

                  <button
                    type="button"
                    className={styles.delete_item_button}
                    onClick={() => preguntas.remove(index)}
                  >
                    Eliminar
                  </button>
                </div>

                <Field
                  label="Pregunta"
                  error={
                    errors.preguntas_frecuentes
                      ?.items?.[index]?.pregunta?.message
                  }
                >
                  <input
                    {...register(
                      `preguntas_frecuentes.items.${index}.pregunta`
                    )}
                  />
                </Field>

                <Field
                  label="Respuesta"
                  error={
                    errors.preguntas_frecuentes
                      ?.items?.[index]?.respuesta?.message
                  }
                >
                  <textarea
                    className={styles.text_area}
                    {...register(
                      `preguntas_frecuentes.items.${index}.respuesta`
                    )}
                  />
                </Field>

              </div>
            ))}

            <button
              type="button"
              className={styles.add_item_button}
              onClick={() =>
                preguntas.append({
                  pregunta: "",
                  respuesta: "",
                })
              }
            >
              + Agregar pregunta frecuente
            </button>

          </Section>

          {/* PUBLICACIÓN */}

          <Section title="Publicación">

            <Field
              label="Estado de publicación"
              error={errors.activo?.message}
            >
              <Controller
                name="activo"
                control={control}
                render={({ field }) => (
                  <select
                    value={String(field.value)}
                    onChange={(e) =>
                      field.onChange(e.target.value === "true")
                    }
                  >
                    <option value="false">
                      No publicada
                    </option>

                    <option value="true">
                      Publicada
                    </option>
                  </select>
                )}
              />
            </Field>

            <div className={styles.form_buttons}>

              <button
                type="button"
                className={styles.red_button}
                onClick={() =>
                  editing ? reset() : reset(defaultValues)
                }
                disabled={saving}
              >
                {editing ? "Restaurar cambios" : "Limpiar"}
              </button>

              <button
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "Guardando..."
                  : editing
                  ? "Guardar cambios"
                  : "Crear guía"}
              </button>

            </div>

          </Section>

        </div>
      </form>
    </div>
  );
}
