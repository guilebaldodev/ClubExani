"use client";

import Image from "next/image";
import styles from "./questions.module.css";
import dataStyles from "@/app/ui/admin/DataTable.module.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pregunta } from "@/types/pregunta";
import Select, { SingleValue } from "react-select";
import { SelectOption } from "@/types/shared";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import {
  AsignadoOptions,
  examenOptions,
  OrigenOptions,
} from "@/consts/options";
import ViewQuestionModal from "@/app/ui/admin/QuestionViewModal";
import ConfirmDeleteModal from "@/app/ui/admin/ConfirmModal";

const QuestionsPage = () => {
  const router = useRouter();

  const [viewQuestion, setViewQuestion] = useState<Pregunta | null>(null);
  const [showConfirm, setShowConfirm] = useState("");

  const [preguntas, setPreguntas] = useState<Pregunta[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [page, setPage] = useState(1);
  const [TotalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [menu, setMenu] = useState<string | null>(null);
  const limit = 10;
  const ultimaSolicitud = useRef(0);
  const [cargando, setCargando] = useState(true);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [eliminando, setEliminando] = useState(false);
  const [simuladores, setSimuladores] = useState<SelectOption[]>([]);
  const visibles = preguntas.map(p => p._id);
  const todasMarcadas = visibles.length > 0 && visibles.every(id => seleccionadas.includes(id));

  useEffect(() => {
    fetch("/api/simuladores/all")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setSimuladores(data.simuladores.map((s: { _id: string; titulo: string; examen: string }) => ({value:s._id,label:s.examen + " · " + s.titulo}))))
      .catch(() => toast.error("No se pudieron cargar los simuladores"));
  }, []);

  function marcar(id: string, checked: boolean) {
    setSeleccionadas(prev => checked ? [...new Set([...prev,id])] : prev.filter(x => x !== id));
  }


  const [filtroAsignado, setFiltroAsignado] =
    useState<SingleValue<SelectOption>>(null);
  const [filtroOrigen, setFiltroOrigen] =
    useState<SingleValue<SelectOption>>(null);
  const [filtroSimulador, setSimulador] =
    useState<SingleValue<SelectOption>>(null);
  const [filtroExamen, setFiltroExamen] =
    useState<SingleValue<SelectOption>>(null);

  const fetchPreguntas = async () => {
    const solicitud = ++ultimaSolicitud.current;
    setCargando(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        titulo: busqueda,
      });

      if (filtroAsignado) queryParams.append("asignado", filtroAsignado.value);
      if (filtroSimulador)
        queryParams.append("simulador", filtroSimulador.value);
      if (filtroOrigen) queryParams.append("origen", filtroOrigen.value);
      if (filtroExamen) queryParams.append("examen", filtroExamen.value);

      const res = await fetch(`/api/preguntas?${queryParams.toString()}`);
      const data = await res.json();

      console.log(data);

      if (!res.ok) throw new Error();

      if (solicitud !== ultimaSolicitud.current) return;
      setPreguntas(data.preguntas);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (error) {
      if (solicitud === ultimaSolicitud.current) { setPreguntas([]); toast.error("Error al cargar las preguntas"); }
    } finally { if (solicitud === ultimaSolicitud.current) setCargando(false); }
  };

  const eliminarSeleccionadas = async () => {
    if (eliminando || !seleccionadas.length) return;
    const destino = filtroSimulador?.value;
    const alcance = destino ? "solo de " + filtroSimulador?.label : "de todos los simuladores a los que pertenezcan";
    if (prompt(`Retirar ${seleccionadas.length} preguntas ${alcance}. Se conservarán los documentos históricos; las preguntas sin uso podrán eliminarse definitivamente si elegiste un simulador. Escribe ELIMINAR para confirmar.`) !== "ELIMINAR") return;
    setEliminando(true);
    try {
      const res = await fetch("/api/preguntas/eliminar-masivo", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({questionIds: seleccionadas, simulatorId: destino, confirmacion:"ELIMINAR"})
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "Error al retirar preguntas");
      toast.success(data.eliminadas + " preguntas retiradas.");
      setSeleccionadas([]);
      if (page !== 1) setPage(1); else await fetchPreguntas();
    } catch (e) { toast.error((e as Error).message); }
    finally { setEliminando(false); }
  };

  const deleteQuestion = async (questionId: string) => {
    try {
      const res = await fetch(`/api/preguntas/${questionId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Error al eliminar pregunta");
        return false;
      }

      toast.success("Pregunta eliminada correctamente");
      return true;
    } catch (error) {
      toast.error("Error del servidor");
      return false;
    }
  };

  useEffect(() => {
    setSeleccionadas([]);
    fetchPreguntas();
  }, [
    busqueda,
    page,
    filtroAsignado,
    filtroExamen,
    filtroOrigen,
    filtroSimulador,
  ]);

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

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      {viewQuestion && (
        <ViewQuestionModal
          question={viewQuestion}
          closeModal={() => setViewQuestion(null)}
        />
      )}

      {showConfirm && (
        <ConfirmDeleteModal
          title="¿Eliminar pregunta?"
          message="La pregunta se retirará de todos los simuladores; se conservará para resultados históricos."
          onConfirm={async () => {
            const success = await deleteQuestion(showConfirm);
            if (success) {
              fetchPreguntas();
            }
            setShowConfirm("");
          }}
          onCancel={() => setShowConfirm("")}
        />
      )}

      <div className={styles["admin-question-container"]}>
        <div className={styles["admin-question-title"]}>
          <h2>Lista de preguntas</h2>
        </div>

        <div className={styles["admin-question-cards"]}>
          <div className={styles["admin-question-card"]}>
            <div className={styles["question-text"]}>
              <p>Total de preguntas</p>
              <h4>0</h4>
            </div>
            <div className={styles["admin-question-img"]}>
              <div className={styles["question-img"]}>
                <Image
                  src="/admin/blue-question.png"
                  alt="Total preguntas"
                  width={25}
                  height={25}
                />
              </div>
            </div>
          </div>

          <div className={styles["admin-question-card"]}>
            <div className={styles["question-text"]}>
              <p>Preguntas este mes</p>
              <h4>0</h4>
            </div>
            <div className={styles["admin-question-img"]}>
              <div className={styles["question-img"]}>
                <Image
                  src="/admin/blue-calendar.png"
                  alt="Preguntas este mes"
                  width={25}
                  height={25}
                />
              </div>
            </div>
          </div>

          <div className={styles["admin-question-card"]}>
            <div className={styles["question-text"]}>
              <p>Preguntas asignadas</p>
              <h4>0</h4>
            </div>
            <div className={styles["admin-question-img"]}>
              <div className={styles["question-img"]}>
                <Image
                  src="/admin/blue-pointer.png"
                  alt="Preguntas asignadas"
                  width={25}
                  height={25}
                />
              </div>
            </div>
          </div>

          <div className={styles["admin-question-card"]}>
            <div className={styles["question-text"]}>
              <p>Categorías</p>
              <h4>0</h4>
            </div>
            <div className={styles["admin-question-img"]}>
              <div className={styles["question-img"]}>
                <Image
                  src="/admin/blue-category.png"
                  alt="Categorías"
                  width={25}
                  height={25}
                />
              </div>
            </div>
          </div>
        </div>

        <div className={dataStyles["admin-table-container"]}>
          <div className={dataStyles["admin-table-header"]}>
            <div className={dataStyles["admin-table-right"]}>
              <div className={dataStyles["input-container"]}>
                <Image
                  src="/admin/search.svg"
                  alt="Buscar"
                  width={25}
                  height={25}
                />
                <input
                  placeholder="Buscar..."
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
              {/* <button className={dataStyles.bordered}>
              <Image src="/admin/filters.png" alt="Filtros" width={20} height={20} />
              Filtros
            </button> */}
              <Link href="/panel-de-control/preguntas/json/importar" style={{ color: "#0056d2", fontWeight: 600, padding: "10px" }}>Importar JSON</Link>
              <Link href="/panel-de-control/preguntas/json/eliminar" style={{ color: "#ae2938", fontWeight: 600, padding: "10px" }}>Eliminar preguntas</Link>
              <Link href="/panel-de-control/preguntas/json/exportar" style={{ color: "#0056d2", fontWeight: 600, padding: "10px" }}>Exportar JSON</Link>
              <Link href={"/panel-de-control/crear-pregunta"}>
                <button>
                  <Image
                    src="/admin/add-icon.png"
                    alt="Añadir"
                    width={20}
                    height={20}
                  />
                  Añadir
                </button>
              </Link>
            </div>
          </div>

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
              placeholder="Filtrar por examen"
              options={examenOptions}
              value={filtroExamen}
              onChange={(op) => {
                setFiltroExamen(op);
                setPage(1);
              }}
              isClearable
            />

            <Select
              placeholder="Filtrar por asignada"
              options={AsignadoOptions}
              value={filtroAsignado}
              onChange={(op) => {
                setFiltroAsignado(op);
                setPage(1);
              }}
              isClearable
            ></Select>

            <Select
              placeholder="Filtrar por origen"
              options={OrigenOptions}
              value={filtroOrigen}
              onChange={(op) => {
                setFiltroOrigen(op);
                setPage(1);
              }}
              isClearable
            ></Select>
            <Select
              placeholder="Filtrar por simulador"
              options={simuladores}
              value={filtroSimulador}
              onChange={(op) => { setSimulador(op); setPage(1); }}
              isClearable
              isDisabled={eliminando}
            />
            <button disabled={cargando || eliminando || !seleccionadas.length} onClick={eliminarSeleccionadas}
              style={{color:"#a82020", padding:"8px", cursor:"pointer"}}>
              Eliminar selección ({seleccionadas.length})
            </button>
          </div>

          <div className={dataStyles["admin-table"]}>
            <table>
              <thead>
                <tr>
                  <th><input type="checkbox" aria-label="Seleccionar todas las preguntas de esta página"
                    checked={todasMarcadas} disabled={cargando || eliminando || !visibles.length}
                    onChange={e => setSeleccionadas(prev => e.target.checked ? [...new Set([...prev,...visibles])] : prev.filter(id => !visibles.includes(id)))} /></th>
                  <th>Id</th>
                  <th>Pregunta</th>
                  <th>Origen</th>
                  <th>Examen</th>
                  <th>Asignado</th>
                  <th className={dataStyles["th-center"]}></th>
                </tr>
              </thead>
              <tbody>
                {preguntas.map((pregunta, index) => (
                  <tr key={pregunta._id}>
                    <td><input type="checkbox" aria-label={"Seleccionar pregunta " + pregunta.resumen}
                      checked={seleccionadas.includes(pregunta._id)} disabled={cargando || eliminando}
                      onChange={e => marcar(pregunta._id,e.target.checked)} /></td>
                    <td>{(page - 1) * limit + index + 1}</td>
                    <td>{pregunta.resumen}</td>
                    <td>{pregunta.origen}</td>
                    <td>{pregunta.examen}</td>

                    {pregunta.simuladores.length > 0 ? (
                      <td
                        className={`${dataStyles["color-td"]} ${dataStyles.green}`}
                      >
                        <span>Asignada</span>
                      </td>
                    ) : (
                      <td
                        className={`${dataStyles["color-td"]} ${dataStyles.red}`}
                      >
                        <span>Pendiente</span>
                      </td>
                    )}

                    <td className={dataStyles["td-center"]}>
                      <div className={dataStyles.container}>
                        <Image
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenu(
                              menu === pregunta._id ? null : pregunta._id
                            );
                          }}
                          src="/admin/3points.png"
                          alt="Más opciones"
                          width={20}
                          height={20}
                        />
                        <div
                          className={`${dataStyles["menu"]} ${
                            menu === pregunta._id ? "" : dataStyles["none"]
                          }`}
                          data-menu-content
                        >
                          <button
                            onClick={() => {
                              localStorage.setItem(
                                "preview-question",
                                JSON.stringify(pregunta)
                              );

                              window.open(
                                "/panel-de-control/vista-previa-pregunta",
                                "_blank"
                              );
                            }}
                          >
                            Ver
                          </button>
                          <button
                            onClick={() => {
                              console.log(pregunta, "Preguntaa");
                              setViewQuestion(pregunta);
                            }}
                          >
                            Asignar
                          </button>
                          <button onClick={() => setShowConfirm(pregunta._id)}>
                            Eliminar
                          </button>
                          <button>Editar</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={dataStyles["admin-table-footer"]}>
            <div className={dataStyles["admin-footer-left"]}>
              <p>Preguntas por página: {limit}</p>
            </div>
            <div className={dataStyles["admin-footer-right"]}>
              <p>
                {(page - 1) * limit + 1} - {Math.min(page * limit, total)} de{" "}
                {total}
              </p>

              <div
                className={`${dataStyles["footer-button"]} ${dataStyles.rotate}`}
                onClick={() => page > 1 && setPage(page - 1)}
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
                onClick={() => page < TotalPages && setPage(page + 1)}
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
    </>
  );
};

export default QuestionsPage;

