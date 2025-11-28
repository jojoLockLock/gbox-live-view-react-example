import { NextRequest, NextResponse } from "next/server";
import GboxSDK from "gbox-sdk";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: "API Key is required" },
        { status: 400 }
      );
    }

    const gboxSDK = new GboxSDK({ apiKey });

    // Create a new Android box
    const box = await gboxSDK.create({ type: "android" });

    return NextResponse.json({
      box: {
        id: box.data.id,
        type: box.data.type,
        status: box.data.status,
        createdAt: box.data.createdAt,
      },
    });
  } catch (error: unknown) {
    console.error("Error creating box:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to create box";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
