"use client";

import Image from "next/image";
import dataStyles from "@/app/ui/admin/DataTable.module.css";
import { useEffect, useState } from "react";
import { Usuarios } from "@/types/usuarios";
import { toast } from "react-toastify";
import ViewUserModal from "@/app/ui/admin/UserViewModal";

const UsersPage = () => {
  const [viewUser, setViewUser] = useState<Usuarios | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [usuarios, setUsuarios] = useState<Usuarios[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const limit = 10;

  function getDate(fechaISO: string | Date) {
    const fecha = new Date(fechaISO);

    if (Number.isNaN(fecha.getTime())) {
      return "Sin fecha";
    }

    return fecha.toISOString().split("T")[0];
  }

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsuarios = async () => {
      try {
        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          titulo: busqueda,
        });

        const res = await fetch(
          `/api/usuarios?${queryParams.toString()}`,
          { signal: controller.signal }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Error al cargar usuarios");
        }

        setUsuarios(data.usuarios);
        setTotalPages(data.pages);
        setTotal(data.total);
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error(error);
        toast.error("Error al cargar usuarios");
      }
    };

    fetchUsuarios();

    return () => controller.abort();
  }, [busqueda, page]);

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
      {viewUser && (
        <ViewUserModal
          user={viewUser}
          closeModal={() => setViewUser(null)}
        />
      )}

      <div className="admin-question-container">
        <div className="admin-question-title">
          <h2>Lista de usuarios</h2>
        </div>

        <div className="admin-question-cards">
          <div className="admin-question-card">
            <div className="question-text">
              <p>
                {busqueda ? "Usuarios encontrados" : "Usuarios registrados"}
              </p>
              <h4>{total}</h4>
            </div>

            <div className="admin-question-img">
              <div className="question-img">
                <Image
                  className="fill-blue"
                  src="/admin/blue-user.png"
                  alt=""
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
                  alt=""
                  width={25}
                  height={25}
                />

                <input
                  placeholder="Buscar usuario..."
                  type="text"
                  value={busqueda}
                  onChange={(e) => {
                    setBusqueda(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>
          </div>

          <div className={dataStyles["admin-table"]}>
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Usuario</th>

                  <th className={dataStyles["th-center"]}>
                    Registro
                  </th>

                  <th className={dataStyles["th-center"]}>
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((user, i) => (
                  <tr key={user._id}>
                    <td>{(page - 1) * limit + i + 1}</td>

                    <td>{user.nombre || user._id}</td>

                    <td className={dataStyles["td-center"]}>
                      {user.createdAt
                        ? getDate(user.createdAt)
                        : "Sin fecha"}
                    </td>

                    <td className={dataStyles["td-center"]}>
                      <div
                        className={dataStyles["container"]}
                        data-menu-id={user._id}
                      >
                        <Image
                          onClick={() =>
                            setMenu(
                              menu === user._id ? null : user._id
                            )
                          }
                          src="/admin/3points.png"
                          alt="Opciones"
                          width={20}
                          height={20}
                        />

                        <div
                          className={`${dataStyles["menu"]} ${
                            menu === user._id
                              ? ""
                              : dataStyles["none"]
                          }`}
                          data-menu-content
                        >
                          <button
                            onClick={() => {
                              setViewUser(user);
                              setMenu(null);
                            }}
                          >
                            Ver
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}

                {usuarios.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className={dataStyles["td-center"]}
                    >
                      No se encontraron usuarios.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className={dataStyles["admin-table-footer"]}>
            <div className={dataStyles["admin-footer-left"]}>
              <p>Usuarios por página: {limit}</p>
            </div>

            <div className={dataStyles["admin-footer-right"]}>
              <p>
                {total === 0 ? 0 : (page - 1) * limit + 1}
                {" - "}
                {Math.min(page * limit, total)} de {total}
              </p>

              <div
                className={`${dataStyles["footer-button"]} ${dataStyles["rotate"]}`}
                onClick={() => page > 1 && setPage(page - 1)}
              >
                <Image
                  src="/admin/arrow.png"
                  alt="Página anterior"
                  width={13}
                  height={13}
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
                  alt="Página siguiente"
                  width={13}
                  height={13}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UsersPage;