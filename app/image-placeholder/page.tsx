'use client';

import { useState, useRef } from 'react';

export default function ImageCompressor() {
  const [base64String, setBase64String] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // determine image width, using original image aspect ratio
        const aspectRatio = img.width / img.height;
        const newHeight = 50;
        const newWidth = Math.round(newHeight * aspectRatio);

        // set canvas dimensions
        canvas.width = newWidth;
        canvas.height = newHeight;

        // draw image onto canvas
        ctx.drawImage(img, 0, 0, newWidth, newHeight);

        // get base64 string
        const base64 = canvas.toDataURL('image/png');
        setBase64String(base64);
        setPreviewUrl(base64);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(base64String);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Image to Base64 (50px Height)
        </h1>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="image-upload"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Upload Image
            </label>
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {previewUrl && (
            <div className="space-y-4">
              <div className="flex flex-col items-center">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Preview (height: 50px, aspect ratio preserved):
                </p>
                <img
                  src={previewUrl}
                  alt="compressed preview"
                  className="border-2 border-gray-300 rounded pixelated h-12.5 w-auto"
                />
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Base64 String:
                </p>
                <div className="bg-gray-100 p-3 rounded border border-gray-300 max-h-32 overflow-y-auto">
                  <code className="text-xs break-all text-gray-600">
                    {base64String}
                  </code>
                </div>
              </div>

              <button
                onClick={copyToClipboard}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors"
              >
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}