"use client";

import { useDashboardStore } from "@/stores/progessStore";
import Header from "../ui/landingPage/LandingHeader";
import Footer from "../ui/landingPage/Footer";
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";

const Layout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const setStats = useDashboardStore(
    (s) => s.setDashboardData
  );

  const { isLoaded, isSignedIn } = useUser();
  const pathname = usePathname();

  const isSimulator = pathname?.startsWith(
    "/plataforma/simular/"
  );

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    const fetchStats = async () => {
      try {
        const res = await fetch("/api/progreso/stats");

        if (!res.ok) {
          throw new Error("Error al cargar estadísticas");
        }

        const data = await res.json();

        setStats({
          stats: data.stats,
          lastProgress: data.lastProgress,
        });
      } catch (error) {
        console.error(
          "Error al obtener estadísticas:",
          error
        );
      }
    };

    fetchStats();
  }, [isLoaded, isSignedIn, setStats]);

  return (
    <div className="colum-container">
      {!isSimulator && <Header />}

      <main>{children}</main>

      {!isSimulator && <Footer />}
    </div>
  );
};

export default Layout;