import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { qrQuerySchema } from "@/lib/api-schemas";
import { createRequestContext, elapsedMs, getRequestHeaders, logError, logInfo } from "@/lib/server-logger";

export async function GET(req: Request) {
  const context = createRequestContext(req, "/api/qr");

  try {
    logInfo(context, "request.received");

    const { searchParams } = new URL(req.url);
    const parsedQuery = qrQuerySchema.safeParse({ data: searchParams.get("data") ?? "" });

    if (!parsedQuery.success) {
      logInfo(context, "request.invalid", { status: 400, durationMs: elapsedMs(context) });
      return NextResponse.json(
        {
          error: "Invalid QR data.",
          code: "BAD_REQUEST",
          retriable: false,
          details: parsedQuery.error.flatten(),
        },
        { status: 400, headers: getRequestHeaders(context) }
      );
    }

    let parsedQrTarget: URL;

    try {
      parsedQrTarget = new URL(parsedQuery.data.data);
    } catch {
      return NextResponse.json(
        {
          error: "QR target must be a valid absolute URL.",
          code: "BAD_REQUEST",
          retriable: false,
        },
        { status: 400, headers: getRequestHeaders(context) }
      );
    }

    if (parsedQrTarget.pathname !== "/profile" || !parsedQrTarget.searchParams.get("p")) {
      return NextResponse.json(
        {
          error: "QR target must point to a profile payload URL.",
          code: "BAD_REQUEST",
          retriable: false,
        },
        { status: 400, headers: getRequestHeaders(context) }
      );
    }

    const svg = await QRCode.toString(parsedQrTarget.toString(), {
      type: "svg",
      margin: 0,
      width: 96,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0F172A",
        light: "#00000000",
      },
    });

    logInfo(context, "request.succeeded", { status: 200, durationMs: elapsedMs(context) });

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "content-type": "image/svg+xml; charset=utf-8",
        "cache-control": "public, max-age=300",
        ...getRequestHeaders(context),
      },
    });
  } catch (error) {
    logError(context, "request.failed", {
      status: 500,
      durationMs: elapsedMs(context),
      details: error instanceof Error ? { message: error.message } : undefined,
    });

    return NextResponse.json(
      {
        error: "Failed to generate QR image.",
        code: "INTERNAL_ERROR",
        retriable: false,
        requestId: context.requestId,
      },
      { status: 500, headers: getRequestHeaders(context) }
    );
  }
}
