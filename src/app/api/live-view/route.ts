import { NextRequest, NextResponse } from "next/server";
import GboxSDK from "gbox-sdk";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, boxId } = body;

    if (!apiKey || !boxId) {
      return NextResponse.json(
        { error: "API Key and Box ID are required" },
        { status: 400 }
      );
    }

    const gboxSDK = new GboxSDK({ apiKey });

    // Get the box operator
    const box = await gboxSDK.get(boxId);

    // Get live view
    const liveView = await box.liveView();

    return NextResponse.json({
      url: liveView.url,
      rawUrl: liveView.rawUrl || liveView.url, // Prefer rawUrl for iframe embedding
    });
  } catch (error: any) {
    console.error("Error getting live view:", error);
    return NextResponse.json(
      { error: error.message || "Failed to get live view" },
      { status: 500 }
    );
  }
}
