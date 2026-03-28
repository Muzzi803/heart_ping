import { NextRequest, NextResponse } from "next/server";
import { sendAttentionNotification } from "@/lib/notify";

const ipCooldowns = new Map<string, number>();

function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }

  return "unknown";
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { accessKey?: string };
    const configuredAccessKey = process.env.BUTTON_ACCESS_KEY;
    const cooldownMs = Number(process.env.PRESS_COOLDOWN_MS ?? "30000");

    if (configuredAccessKey && body.accessKey !== configuredAccessKey) {
      return NextResponse.json(
        {
          ok: false,
          message: "This love button link is missing its private key."
        },
        { status: 401 }
      );
    }

    const ip = getClientIp(request);
    const now = Date.now();
    const lastPressedAt = ipCooldowns.get(ip) ?? 0;

    if (now - lastPressedAt < cooldownMs) {
      const retryInMs = cooldownMs - (now - lastPressedAt);

      return NextResponse.json(
        {
          ok: false,
          message: `That was so fast. Try again in ${Math.ceil(retryInMs / 1000)} seconds.`,
          cooldownMs: retryInMs
        },
        { status: 429 }
      );
    }

    await sendAttentionNotification({
      ipAddress: ip,
      pressedAt: new Date(now).toISOString()
    });

    ipCooldowns.set(ip, now);

    return NextResponse.json({
      ok: true,
      message: "Muzzi has been notified.",
      cooldownMs
    });
  } catch (error) {
    console.error("Failed to process love ping", error);

    return NextResponse.json(
      {
        ok: false,
        message: "The love ping could not be delivered right now."
      },
      { status: 500 }
    );
  }
}
