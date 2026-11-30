import type { Metadata } from "next";
import "./globals.css";
import "react-quill-new/dist/quill.snow.css";
import { poppins } from "./fonts";
import { ClerkProvider } from "@clerk/nextjs";
import { esMX } from "@clerk/localizations";
import InitUser from "./ui/InitUser";
import ScrollToTop from "./ui/landingPage/ScrollTop";
import { ToastContainer } from "react-toastify";
import { Analytics } from "@vercel/analytics/next";

const SITE_URL = "https://www.simulandum.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Simulandum",
    template: "%s | Simulandum",
  },
  description:
    "Simuladores de examen para EXANI-III, EGEL, ACREDITA-BACH y más. Preguntas alineadas al temario, práctica ilimitada y resultados inmediatos.",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Simulandum",
    title: "Simulandum",
    description:
      "Simuladores de examen para EXANI-III, EGEL, ACREDITA-BACH y más. Preguntas alineadas al temario, práctica ilimitada y resultados inmediatos.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider localization={esMX}>
      <html lang="es">
        <body className={`${poppins.className}`}>
          <ScrollToTop />

          <InitUser />

          {children}

          <ToastContainer
            position="bottom-right"
            autoClose={3000}
          />

          <Analytics />

          <script
            async
            src="https://www.googletagmanager.com/gtag/js?id=G-HV3B8VJRKF"
          />

          <script
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-HV3B8VJRKF');
              `,
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}