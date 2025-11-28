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

    // List all boxes and filter for Android boxes
    const boxesResponse = await gboxSDK.listInfo();

    console.info(boxesResponse);

    // Filter for Android boxes only - BoxListResponse has data array
    const androidBoxes = boxesResponse.data
      .filter((box) => box.type === "android")
      .map((box) => ({
        id: box.id,
        type: box.type,
        status: box.status,
        createdAt: box.createdAt,
      }));

    return NextResponse.json({
      boxes: androidBoxes,
    });
  } catch (error: unknown) {
    console.error("Error fetching boxes:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to fetch boxes";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
