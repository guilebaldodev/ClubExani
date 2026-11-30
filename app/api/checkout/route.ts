import Stripe from "stripe";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";
import Paquete from "@/models/Paquete";
import Guia from "@/models/Guia";
import Usuario from "@/models/Usuario";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
});

export async function POST(req: NextRequest) {
  try {
    // Identificar al comprador mediante Clerk
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para comprar" },
        { status: 401 }
      );
    }

    // Recibir el producto solicitado
    const { tipoProducto, productoId } = await req.json();

    if (
      !["simulador", "paquete", "guia"].includes(tipoProducto) ||
      typeof productoId !== "string" ||
      !Types.ObjectId.isValid(productoId)
    ) {
      return NextResponse.json(
        { error: "Producto inválido" },
        { status: 400 }
      );
    }

    await connectDB();

    // Verificar que el usuario existe en MongoDB
    const usuario = await Usuario.findOne({
      clerkId: userId,
    });

    if (!usuario) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // Buscar el producto en MongoDB
    let producto;

    if (tipoProducto === "simulador") {
      producto = await Simulador.findOne({
        _id: productoId,
        activo: true,
        tipo: { $ne: "Diagnostico" },
      });

    } else if (tipoProducto === "paquete") {
      producto = await Paquete.findOne({
        _id: productoId,
        activo: true,
      });

    } else {
      producto = await Guia.findOne({
        _id: productoId,
        activo: true,
      });
    }

    if (!producto) {
      return NextResponse.json(
        { error: "Producto no disponible" },
        { status: 404 }
      );
    }

    // Obtener el precio regular
    let precio = producto.precio;

    // Aplicar descuento a cualquier tipo de producto
    if (
      typeof producto.precio_descuento === "number" &&
      Number.isFinite(producto.precio_descuento) &&
      producto.precio_descuento >= 0 &&
      producto.precio_descuento < producto.precio
    ) {
      precio = producto.precio_descuento;
    }

    // Validar el precio en pesos mexicanos
    if (
      typeof precio !== "number" ||
      !Number.isFinite(precio) ||
      precio <= 0 ||
      Math.abs(
        precio * 100 - Math.round(precio * 100)
      ) > 0.000001
    ) {
      return NextResponse.json(
        { error: "Precio del producto inválido" },
        { status: 400 }
      );
    }

    const baseUrl =
      process.env.NODE_ENV === "production"
        ? "https://www.simulandum.com"
        : "http://localhost:3000";

    // Obtener la descripción correspondiente
    const descripcionOriginal =
      tipoProducto === "guia"
        ? producto.descripcion_corta || producto.descripcion || ""
        : producto.descripcion || "";

    // Limpiar la descripción para Stripe
    const descripcion = descripcionOriginal
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 500);

    // Redirección después de una compra exitosa
    const successUrl =
      tipoProducto === "guia"
        ? `${baseUrl}/plataforma/mis-guias`
        : `${baseUrl}/plataforma/mis-simuladores`;

    // Redirección cuando el usuario cancela la compra
    const identificador = producto.slug || productoId;

    const cancelUrl =
      tipoProducto === "guia"
        ? `${baseUrl}/guias/${identificador}`
        : tipoProducto === "paquete"
        ? `${baseUrl}/paquetes/${identificador}`
        : `${baseUrl}/simuladores/${identificador}`;

    // Crear sesión de pago en Stripe
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],

      line_items: [
        {
          price_data: {
            currency: "mxn",
            unit_amount: Math.round(precio * 100),

            product_data: {
              name: producto.titulo,
              ...(descripcion
                ? { description: descripcion }
                : {}),
              images: [producto.imagen],
            },
          },
          quantity: 1,
        },
      ],

      // Datos necesarios para entregar la compra
      metadata: {
        userId,
        tipoProducto,
        productoId,
      },

      // Redirecciones después del pago
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return NextResponse.json({
      url: session.url,
    });

  } catch (err) {
    console.error(
      "Error al crear sesión de checkout:",
      err
    );

    return NextResponse.json(
      { error: "Error creando sesión de pago" },
      { status: 500 }
    );
  }
}