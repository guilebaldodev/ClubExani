
"use client";

import Image from "next/image";
import Link from "next/link";
import dataStyles from "@/app/ui/admin/DataTable.module.css";
import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import Select, { SingleValue } from "react-select";
import { SelectOption } from "@/types/simulador";
import { examenOptions } from "@/consts/options";
import ConfirmDeleteModal from "@/app/ui/admin/ConfirmModal";

interface Guia {
  _id: string;
  titulo: string;
  slug: string;
  examen: string;
  categoria: string;
  imagen: string;
  precio: number;
  precio_descuento: number | null;
  simuladores: string[];
  activo: boolean;
}

const estadoOptions = [
  { value: "true", label: "Publicada" },
  { value: "false", label: "Borrador" },
];

const formatPrecio = (precio: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(precio);

const Guias = () => {
  const [showConfirm, setShowConfirm] = useState("");
  const [guias, setGuias] = useState<Guia[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [menu, setMenu] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const limit = 10;

  const [filtroExamen, setFiltroExamen] =
    useState<SingleValue<SelectOption>>(null);

  const [filtroEstado, setFiltroEstado] =
    useState<SingleValue<SelectOption>>(null);

  // OBTENER GUÍAS

  const fetchGuias = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);

      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        titulo: busqueda,
      });

      if (filtroExamen) {
        queryParams.append("examen", filtroExamen.value);
      }

      if (filtroEstado) {
        queryParams.append("activo", filtroEstado.value);
      }

      const res = await fetch(
        `/api/guias?${queryParams.toString()}`,
        { signal }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al cargar");
      }

      if (signal?.aborted) return;

      setGuias(data.guias);
      setTotalPages(data.pages);
      setTotal(data.total);

    } catch (error) {
      if (signal?.aborted) return;

      toast.error("Error al cargar guías");

    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [busqueda, page, filtroExamen, filtroEstado]);

  // ELIMINAR GUÍA

  const deleteGuia = async () => {
    try {
      const res = await fetch(`/api/guias/${showConfirm}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Error al eliminar guía");
        return false;
      }

      toast.success("Guía eliminada correctamente");

      return true;

    } catch (error) {
      toast.error("Error del servidor");
      return false;
    }
  };

  // CARGAR GUÍAS

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      fetchGuias(controller.signal);
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [fetchGuias]);

  // CERRAR MENÚ AL HACER CLIC FUERA

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (
        !target.closest("[data-menu-content]") &&
        !target.closest("[data-menu-id]")
      ) {
        setMenu(null);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  return (
    <div className="admin-question-container">

      {/* MODAL DE CONFIRMACIÓN */}

      {showConfirm && (
        <ConfirmDeleteModal
          title="¿Eliminar guía?"
          message="Esta acción no se puede deshacer."
          onConfirm={async () => {
            const success = await deleteGuia();

            if (success) {
              if (guias.length === 1 && page > 1) {
                setPage(page - 1);
              } else {
                fetchGuias();
              }
            }

            setShowConfirm("");
            setMenu(null);
          }}
          onCancel={() => setShowConfirm("")}
        />
      )}

      {/* TÍTULO */}

      <div className="admin-question-title">
        <h2>Lista de guías</h2>
      </div>

      {/* TARJETAS */}

      <div className="admin-question-cards">
        <div className="admin-question-card">

          <div className="question-text">
            <p>Guías</p>
            <h4>{total}</h4>
          </div>

          <div className="admin-question-img">
            <div className="question-img">
              <Image
                src="/admin/blue-writing.svg"
                alt=""
                width={25}
                height={25}
              />
            </div>
          </div>

        </div>
      </div>

      {/* CONTENEDOR DE LA TABLA */}

      <div className={dataStyles["admin-table-container"]}>

        {/* CABECERA */}

        <div className={dataStyles["admin-table-header"]}>

          <div className={dataStyles["admin-table-right"]}>
            <div className={dataStyles["input-container"]}>

              <Image
                src="/admin/search.svg"
                alt=""
                width={25}
                height={25}
              />

              <input
                placeholder="Buscar guía..."
                type="text"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPage(1);
                }}
              />

            </div>
          </div>

          <div className={dataStyles["admin-table-left"]}>
            <Link href="/panel-de-control/crear-guia">
              <button>
                <Image
                  src="/admin/add-icon.png"
                  alt=""
                  width={20}
                  height={20}
                />
                Añadir
              </button>
            </Link>
          </div>

        </div>

        {/* FILTROS */}

        <div
          style={{
            padding: "0px 16px",
            display: "flex",
            gap: "10px",
            marginTop: "10px",
            flexWrap: "wrap",
          }}
        >

          <Select
            instanceId="filtro-examen-guia"
            placeholder="Filtrar por examen"
            options={examenOptions}
            value={filtroExamen}
            onChange={(op) => {
              setFiltroExamen(op);
              setPage(1);
            }}
            isClearable
            styles={{
              container: (base) => ({
                ...base,
                minWidth: 180,
              }),
            }}
          />

          <Select
            instanceId="filtro-estado-guia"
            placeholder="Estado"
            options={estadoOptions}
            value={filtroEstado}
            onChange={(op) => {
              setFiltroEstado(op);
              setPage(1);
            }}
            isClearable
            styles={{
              container: (base) => ({
                ...base,
                minWidth: 150,
              }),
            }}
          />

        </div>

        {/* TABLA */}

        <div className={dataStyles["admin-table"]}>
          <table>

            <thead>
              <tr>
                <th>Id</th>
                <th>Título</th>
                <th>Examen</th>
                <th>Categoría</th>

                <th className={dataStyles["th-center"]}>
                  Precio
                </th>

                <th className={dataStyles["th-center"]}>
                  Descuento
                </th>

                <th className={dataStyles["th-center"]}>
                  Simuladores
                </th>

                <th className={dataStyles["th-center"]}>
                  Estado
                </th>

                <th></th>
              </tr>
            </thead>

            <tbody>

              {/* ESTADO DE CARGA */}

              {loading && (
                <tr>
                  <td
                    colSpan={9}
                    style={{
                      textAlign: "center",
                      padding: "30px",
                    }}
                  >
                    Cargando guías...
                  </td>
                </tr>
              )}

              {/* SIN RESULTADOS */}

              {!loading && guias.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    style={{
                      textAlign: "center",
                      padding: "30px",
                    }}
                  >
                    No se encontraron guías.
                  </td>
                </tr>
              )}

              {/* LISTADO DE GUÍAS */}

              {!loading && guias.map((g, index) => (
                <tr key={g._id}>

                  <td>
                    {(page - 1) * limit + index + 1}
                  </td>

                  <td>{g.titulo}</td>

                  <td>{g.examen}</td>

                  <td>{g.categoria}</td>

                  <td className={dataStyles["td-center"]}>
                    {formatPrecio(g.precio)}
                  </td>

                  <td className={dataStyles["td-center"]}>
                    {g.precio_descuento != null
                      ? formatPrecio(g.precio_descuento)
                      : "—"}
                  </td>

                  <td className={dataStyles["td-center"]}>
                    {g.simuladores?.length || 0}
                  </td>

                  {/* ESTADO DE PUBLICACIÓN */}

                  <td className={dataStyles["td-center"]}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "5px 10px",
                        borderRadius: "5px",
                        fontSize: "12px",
                        fontWeight: 500,
                        backgroundColor: g.activo
                          ? "#dcfce7"
                          : "#f3f4f6",
                        color: g.activo
                          ? "#15803d"
                          : "#6b7280",
                      }}
                    >
                      {g.activo ? "Publicada" : "Borrador"}
                    </span>
                  </td>

                  {/* MENÚ DE ACCIONES */}

                  <td className={dataStyles["td-center"]}>

                    <div
                      className={dataStyles["container"]}
                      data-menu-id={g._id}
                    >

                      <Image
                        onClick={() =>
                          setMenu(
                            menu === g._id ? null : g._id
                          )
                        }
                        src="/admin/3points.png"
                        alt="Acciones"
                        width={20}
                        height={20}
                        style={{ cursor: "pointer" }}
                      />

                      <div
                        className={`
                          ${dataStyles["menu"]}
                          ${
                            menu === g._id
                              ? ""
                              : dataStyles["none"]
                          }
                        `}
                        data-menu-content
                      >

                        <button
                          onClick={() => {
                            window.open(
                              `/guias/${g.slug}`,
                              "_blank",
                              "noopener,noreferrer"
                            );
                            setMenu(null);
                          }}
                        >
                          Ver
                        </button>

                        <Link
                          href={`/panel-de-control/guias/${g._id}/editar`}
                        >
                          <button>Editar</button>
                        </Link>

                        <button
                          onClick={() => {
                            setShowConfirm(g._id);
                            setMenu(null);
                          }}
                        >
                          Eliminar
                        </button>

                      </div>

                    </div>

                  </td>

                </tr>
              ))}

            </tbody>
          </table>
        </div>

        {/* PAGINACIÓN */}

        <div className={dataStyles["admin-table-footer"]}>

          <div className={dataStyles["admin-footer-left"]}>
            <p>Guías por página: {limit}</p>
          </div>

          <div className={dataStyles["admin-footer-right"]}>

            <p>
              {total === 0 ? 0 : (page - 1) * limit + 1}
              {" - "}
              {Math.min(page * limit, total)}
              {" de "}
              {total}
            </p>

            <div
              className={`
                ${dataStyles["footer-button"]}
                ${dataStyles.rotate}
              `}
              onClick={() =>
                page > 1 && setPage(page - 1)
              }
            >
              <Image
                src="/admin/arrow.png"
                alt="Anterior"
                width={15}
                height={15}
              />
            </div>

            <div
              className={dataStyles["footer-button"]}
              onClick={() =>
                page < totalPages && setPage(page + 1)
              }
            >
              <Image
                src="/admin/arrow.png"
                alt="Siguiente"
                width={15}
                height={15}
              />
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Guias;
