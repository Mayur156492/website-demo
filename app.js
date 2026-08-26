/* -------------------------------------------------------------
 * AeroX Scroll-driven Animation Engine
 * Preloads frames and implements smooth canvas scrubbing with LERP
 * ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('productCanvas');
  const ctx = canvas.getContext('2d');
  
  const loaderBar = document.getElementById('loaderBar');
  const loaderPercent = document.getElementById('loaderPercent');
  const preloader = document.getElementById('preloader');
  
  const totalFrames = 240;
  const images = [];
  let loadedCount = 0;
  
  // Create padded frame paths
  function getFramePath(index) {
    const paddedIndex = String(index).padStart(3, '0');
    return `ezgif-162a1fadbc2fa609-jpg/ezgif-frame-${paddedIndex}.jpg`;
  }
  
  // Canvas resizing logic (object-fit: cover equivalent)
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    renderCurrentFrame();
  }
  
  // Render a specific frame onto the canvas
  function renderFrame(img) {
    if (!img) return;
    
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;
    
    if (!imgWidth || !imgHeight) return;

    // Object-fit cover math
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;
    
    let drawWidth, drawHeight, drawX, drawY;
    
    if (canvasRatio > imgRatio) {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      drawX = 0;
      drawY = (canvasHeight - drawHeight) / 2;
    } else {
      drawWidth = canvasHeight * imgRatio;
      drawHeight = canvasHeight;
      drawX = (canvasWidth - drawWidth) / 2;
      drawY = 0;
    }
    
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }
  
  // State for rendering loop
  let currentFrameIndex = 1;
  let targetFrameIndex = 1;
  const lerpFactor = 0.08; // Smoothness factor
  
  function renderCurrentFrame() {
    const img = images[Math.round(currentFrameIndex) - 1];
    if (img && img.complete) {
      renderFrame(img);
    }
  }
  
  // LERP Loop for smooth transition
  function updateAnimationLoop() {
    // Smoothly interpolate current frame toward target frame
    const diff = targetFrameIndex - currentFrameIndex;
    if (Math.abs(diff) > 0.01) {
      currentFrameIndex += diff * lerpFactor;
      renderCurrentFrame();
      updateActiveTriggers(currentFrameIndex);
    }
    requestAnimationFrame(updateAnimationLoop);
  }
  
  // Manage visibility of description callout triggers
  const triggers = [
    { el: document.getElementById('trigger1'), min: 20, max: 60 },
    { el: document.getElementById('trigger2'), min: 80, max: 120 },
    { el: document.getElementById('trigger3'), min: 140, max: 180 },
    { el: document.getElementById('trigger4'), min: 195, max: 235 }
  ];
  
  function updateActiveTriggers(frameIndex) {
    triggers.forEach(trigger => {
      if (frameIndex >= trigger.min && frameIndex <= trigger.max) {
        trigger.el.classList.add('active');
      } else {
        trigger.el.classList.remove('active');
      }
    });
  }
  
  // Handle Scroll to calculate target frame
  const scrollSection = document.getElementById('scroll-section');
  
  function handleScroll() {
    const sectionRect = scrollSection.getBoundingClientRect();
    const sectionTop = scrollSection.offsetTop;
    const sectionHeight = scrollSection.scrollHeight;
    const viewportHeight = window.innerHeight;
    
    // Relative scroll position inside the scrollable showcase section
    const scrollOffset = window.scrollY - sectionTop;
    const maxScroll = sectionHeight - viewportHeight;
    
    if (maxScroll <= 0) return;
    
    const scrollFraction = Math.max(0, Math.min(1, scrollOffset / maxScroll));
    
    // Determine target frame index (1 to 240)
    targetFrameIndex = 1 + scrollFraction * (totalFrames - 1);
  }
  
  // Preload frames
  function preloadImages() {
    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      img.onload = () => {
        loadedCount++;
        const progress = Math.round((loadedCount / totalFrames) * 100);
        
        loaderBar.style.width = `${progress}%`;
        loaderPercent.textContent = `${progress}%`;
        
        // Show first frame as soon as it's loaded to avoid blank canvas
        if (i === 1) {
          renderFrame(img);
        }
        
        if (loadedCount === totalFrames) {
          // All images cached
          setTimeout(() => {
            preloader.classList.add('fade-out');
          }, 400);
        }
      };
      
      img.onerror = () => {
        console.error(`Failed to load frame: ${getFramePath(i)}`);
        // Count as loaded to allow landing page to function even if a frame fails
        loadedCount++;
      };
      
      images.push(img);
    }
  }
  
  // Event listeners
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('scroll', handleScroll, { passive: true });
  
  // Initialize
  resizeCanvas();
  preloadImages();
  
  // Start linear interpolation render loop
  requestAnimationFrame(updateAnimationLoop);
});
