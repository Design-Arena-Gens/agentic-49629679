import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const data = searchParams.get('data');

  if (!data) {
    return new NextResponse('No video data provided', { status: 400 });
  }

  try {
    const videoData = JSON.parse(decodeURIComponent(data));
    const { frames } = videoData;

    // Generate an HTML page that displays the video slideshow
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Real Estate Video</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      font-family: Arial, sans-serif;
    }
    #video-container {
      position: relative;
      width: 100%;
      max-width: 1920px;
      aspect-ratio: 16/9;
      background: #000;
      overflow: hidden;
    }
    .slide {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      transition: opacity 1s ease-in-out;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .slide.active {
      opacity: 1;
    }
    .slide img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      animation: kenBurns 8s ease-in-out infinite;
    }
    @keyframes kenBurns {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.15); }
    }
    .caption {
      position: absolute;
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.85);
      color: white;
      padding: 20px 40px;
      border-radius: 12px;
      font-size: 20px;
      max-width: 85%;
      text-align: center;
      line-height: 1.5;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
    }
    .controls {
      position: absolute;
      top: 20px;
      right: 20px;
      z-index: 100;
      display: flex;
      gap: 10px;
    }
    .controls button {
      background: rgba(255, 255, 255, 0.2);
      border: 2px solid white;
      color: white;
      padding: 10px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.3s;
    }
    .controls button:hover {
      background: rgba(255, 255, 255, 0.3);
    }
    .progress {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: rgba(255, 255, 255, 0.2);
    }
    .progress-bar {
      height: 100%;
      background: #4f46e5;
      width: 0%;
      transition: width 0.3s;
    }
  </style>
</head>
<body>
  <div id="video-container">
    <div class="controls">
      <button id="playPause">Pause</button>
      <button id="restart">Restart</button>
    </div>
    <div id="slides"></div>
    <div class="progress">
      <div class="progress-bar" id="progressBar"></div>
    </div>
  </div>

  <script>
    const frames = ${JSON.stringify(frames)};
    let currentIndex = 0;
    let isPlaying = true;
    let timeoutId = null;

    const slidesContainer = document.getElementById('slides');
    const playPauseBtn = document.getElementById('playPause');
    const restartBtn = document.getElementById('restart');
    const progressBar = document.getElementById('progressBar');

    // Create slides
    frames.forEach((frame, index) => {
      const slide = document.createElement('div');
      slide.className = 'slide';
      if (index === 0) slide.classList.add('active');

      const img = document.createElement('img');
      img.src = frame.imageUrl;
      img.alt = 'Property image';

      const caption = document.createElement('div');
      caption.className = 'caption';
      caption.textContent = frame.text;

      slide.appendChild(img);
      slide.appendChild(caption);
      slidesContainer.appendChild(slide);
    });

    function showSlide(index) {
      const slides = document.querySelectorAll('.slide');
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === index);
      });

      const progress = ((index + 1) / frames.length) * 100;
      progressBar.style.width = progress + '%';
    }

    function nextSlide() {
      if (!isPlaying) return;

      currentIndex++;
      if (currentIndex >= frames.length) {
        currentIndex = 0;
      }

      showSlide(currentIndex);

      const duration = frames[currentIndex].duration * 1000;
      timeoutId = setTimeout(nextSlide, duration);
    }

    function startSlideshow() {
      const duration = frames[currentIndex].duration * 1000;
      timeoutId = setTimeout(nextSlide, duration);
    }

    function togglePlayPause() {
      isPlaying = !isPlaying;
      playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';

      if (isPlaying) {
        startSlideshow();
      } else {
        clearTimeout(timeoutId);
      }
    }

    function restart() {
      clearTimeout(timeoutId);
      currentIndex = 0;
      showSlide(0);
      if (isPlaying) {
        startSlideshow();
      }
    }

    playPauseBtn.addEventListener('click', togglePlayPause);
    restartBtn.addEventListener('click', restart);

    // Start the slideshow
    startSlideshow();
  </script>
</body>
</html>
    `;

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Error generating video preview:', error);
    return new NextResponse('Failed to generate video preview', { status: 500 });
  }
}
