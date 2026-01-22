import { NextRequest } from 'next/server';
import { scrapeRealEstateListings } from '@/lib/scraper';
import { generateScript } from '@/lib/textGenerator';
import { createVideoFrames } from '@/lib/videoRenderer';

export const runtime = 'edge';
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const { keyword } = await req.json();

        // Send progress update
        const sendProgress = (message: string) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ progress: message })}\n\n`)
          );
        };

        sendProgress('Searching for properties...');

        // Step 1: Scrape listings
        const listings = await scrapeRealEstateListings(keyword);

        if (listings.length === 0) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'No properties found' })}\n\n`)
          );
          controller.close();
          return;
        }

        sendProgress(`Found ${listings.length} properties`);

        // Step 2: Generate scripts
        sendProgress('Generating property descriptions...');
        const scripts = await generateScript(listings);

        // Step 3: Create video frames
        sendProgress('Creating video frames...');
        const frames = await createVideoFrames(listings, scripts);

        // Step 4: Generate video data URL (simplified for web)
        sendProgress('Rendering video...');

        // For web-based deployment, we'll create a video preview using HTML5 canvas
        // In a real implementation, this would use a video encoding service
        const videoData = {
          frames,
          listings,
          scripts
        };

        // Store video data temporarily and return URL
        const videoUrl = `/api/video-preview?data=${encodeURIComponent(JSON.stringify(videoData))}`;

        sendProgress('Video generation complete!');

        // Send final result
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ videoUrl, progress: 'Complete!' })}\n\n`)
        );

        controller.close();
      } catch (error) {
        console.error('Video generation error:', error);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ error: 'Failed to generate video' })}\n\n`
          )
        );
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
