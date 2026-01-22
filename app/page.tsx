'use client';

import { useState } from 'react';

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setVideoUrl('');
    setProgress('Starting...');

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate video');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.slice(6));

              if (data.error) {
                setError(data.error);
                setLoading(false);
                return;
              }

              if (data.progress) {
                setProgress(data.progress);
              }

              if (data.videoUrl) {
                setVideoUrl(data.videoUrl);
                setLoading(false);
                setProgress('Complete!');
              }
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl w-full">
        <h1 className="text-5xl font-bold text-center mb-2 text-gray-800">
          Real Estate Video Generator
        </h1>
        <p className="text-center text-gray-600 mb-12">
          Turn property listings into professional videos automatically
        </p>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Enter search (e.g., Luxury Homes in Florida under $500k)"
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-gray-800"
                disabled={loading}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !keyword}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-xl text-lg transition-colors shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
            >
              {loading ? 'Generating...' : 'Generate Video'}
            </button>
          </form>

          {progress && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-blue-800 text-center font-medium">{progress}</p>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-800 text-center">{error}</p>
            </div>
          )}

          {videoUrl && (
            <div className="mt-6 space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-green-800 text-center font-medium">✓ Video generated successfully!</p>
              </div>

              <video
                controls
                className="w-full rounded-xl shadow-lg"
                src={videoUrl}
              >
                Your browser does not support the video tag.
              </video>

              <a
                href={videoUrl}
                download="real-estate-video.mp4"
                className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl text-center transition-colors"
              >
                Download Video
              </a>
            </div>
          )}
        </div>

        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>Demo Mode: Generates sample video with mock data</p>
        </div>
      </div>
    </div>
  );
}
