"use client";

import { useState } from "react";

interface Box {
  id: string;
  type: string;
  status?: string;
  createdAt?: string;
}

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [selectedBoxId, setSelectedBoxId] = useState<string>("");
  const [liveViewUrl, setLiveViewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [hasLoadedBoxes, setHasLoadedBoxes] = useState(false);

  const handleLoadBoxes = async () => {
    if (!apiKey.trim()) {
      setError("Please enter an API Key");
      return;
    }

    setLoading(true);
    setError("");
    setBoxes([]);
    setSelectedBoxId("");
    setLiveViewUrl("");

    try {
      const response = await fetch("/api/boxes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch boxes");
      }

      setBoxes(data.boxes || []);
      setHasLoadedBoxes(true);
      if (data.boxes && data.boxes.length === 0) {
        setError("");
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load boxes";
      setError(errorMessage);
      setHasLoadedBoxes(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBox = async () => {
    if (!apiKey.trim()) {
      setError("Please enter an API Key");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/boxes/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create box");
      }

      // Reload boxes after creating
      await handleLoadBoxes();
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create box";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleBoxSelect = async (boxId: string) => {
    if (!apiKey.trim() || !boxId) {
      return;
    }

    setLoading(true);
    setError("");
    setLiveViewUrl("");

    try {
      const response = await fetch("/api/live-view", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey, boxId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get live view");
      }

      setSelectedBoxId(boxId);
      setLiveViewUrl(data.rawUrl || data.url);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to get live view";
      setError(errorMessage);
      setSelectedBoxId("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">GBOX Live View Demo</h1>

        {/* API Key Input */}
        <div className="mb-6">
          <label htmlFor="apiKey" className="block text-sm font-medium mb-2">
            GBOX API Key
          </label>
          <div className="flex gap-2">
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your GBOX API Key"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLoadBoxes();
                }
              }}
            />
            <button
              onClick={handleLoadBoxes}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Loading..." : "Load Boxes"}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* No Boxes Message and Create Button */}
        {hasLoadedBoxes && boxes.length === 0 && !error && (
          <div className="mb-6 p-6 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-blue-800 mb-4">
              No Android boxes found. Would you like to create one?
            </p>
            <button
              onClick={handleCreateBox}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create Android Box"}
            </button>
          </div>
        )}

        {/* Box Selection */}
        {boxes.length > 0 && (
          <div className="mb-6">
            <label
              htmlFor="boxSelect"
              className="block text-sm font-medium mb-2"
            >
              Select Android Box
            </label>
            <select
              id="boxSelect"
              value={selectedBoxId}
              onChange={(e) => handleBoxSelect(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">-- Select a box --</option>
              {boxes.map((box) => (
                <option key={box.id} value={box.id}>
                  {box.id} {box.status ? `(${box.status})` : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Live View Iframe */}
        {liveViewUrl && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Live View</h2>
            <div
              className="border border-gray-300 rounded-md overflow-hidden"
              style={{ height: "800px" }}
            >
              <iframe
                src={liveViewUrl}
                width="100%"
                height="100%"
                style={{ border: "none" }}
                allow="camera; microphone; fullscreen"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
