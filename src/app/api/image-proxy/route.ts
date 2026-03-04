import { NextResponse } from "next/server";
import { imageProxyQuerySchema } from "@/lib/api-schemas";
import { getAiProviderConfig, isTrustedImageHost } from "@/lib/ai-config";
import { createRequestContext, elapsedMs, getRequestHeaders, logError, logInfo } from "@/lib/server-logger";

export async function GET(req: Request) {
  const context = createRequestContext(req, "/api/image-proxy");

  try {
    logInfo(context, "request.received");

    const { searchParams } = new URL(req.url);
    const parsedQuery = imageProxyQuerySchema.safeParse({ url: searchParams.get("url") ?? "" });

    if (!parsedQuery.success) {
      logInfo(context, "request.invalid", { status: 400, durationMs: elapsedMs(context) });
      return NextResponse.json(
        {
          error: "Invalid image URL.",
          code: "BAD_REQUEST",
          retriable: false,
          details: parsedQuery.error.flatten(),
        },
        { status: 400, headers: getRequestHeaders(context) }
      );
    }

    const sourceUrl = parsedQuery.data.url;
    const config = getAiProviderConfig();
    const sourceHost = sourceUrl.hostname.toLowerCase();

    if (!isTrustedImageHost(sourceHost, config.trustedImageHosts)) {
      logInfo(context, "request.blocked", {
        status: 403,
        durationMs: elapsedMs(context),
        sourceHost,
      });

      return NextResponse.json(
        {
          error: "Image host is not trusted.",
          code: "BAD_REQUEST",
          retriable: false,
        },
        { status: 403, headers: getRequestHeaders(context) }
      );
    }

    const upstreamResponse = await fetch(sourceUrl, {
      cache: "no-store",
    });

    if (!upstreamResponse.ok) {
      logError(context, "request.failed", {
        status: upstreamResponse.status,
        durationMs: elapsedMs(context),
      });
      return NextResponse.json(
        {
          error: "Failed to retrieve image from upstream provider.",
          code: "DASHSCOPE_HTTP_ERROR",
          retriable: upstreamResponse.status >= 500,
        },
        { status: 502, headers: getRequestHeaders(context) }
      );
    }

    const contentType = upstreamResponse.headers.get("content-type") ?? "image/png";
    const cacheControl = upstreamResponse.headers.get("cache-control") ?? "public, max-age=300";
    const buffer = await upstreamResponse.arrayBuffer();

    logInfo(context, "request.succeeded", { status: 200, durationMs: elapsedMs(context) });

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "content-type": contentType,
        "cache-control": cacheControl,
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
        error: "Unexpected proxy error.",
        code: "INTERNAL_ERROR",
        retriable: false,
        requestId: context.requestId,
      },
      { status: 500, headers: getRequestHeaders(context) }
    );
  }
}
