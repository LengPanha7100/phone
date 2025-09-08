"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [wallpaperImage, setWallpaperImage] = useState(null);
  const [wallpaperPreview, setWallpaperPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isWallpaperUploading, setIsWallpaperUploading] = useState(false);
  const fileInputRef = useRef(null);
  const wallpaperInputRef = useRef(null);

  // Optimized image processing function
  const processImage = (file, callback) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new window.Image();

    img.onload = () => {
      // Calculate optimal size (max 800px width/height for faster processing)
      const maxSize = 800;
      let { width, height } = img;

      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.8); // 80% quality
      callback(compressedDataUrl);
    };

    img.src = URL.createObjectURL(file);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsUploading(true);
      processImage(file, (compressedImage) => {
        setUploadedImage(compressedImage);
        setImagePreview(compressedImage);
        setIsUploading(false);
      });
    }
  };

  const handleWallpaperUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsWallpaperUploading(true);
      processImage(file, (compressedImage) => {
        setWallpaperImage(compressedImage);
        setWallpaperPreview(compressedImage);
        setIsWallpaperUploading(false);
      });
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const resetImage = () => {
    setUploadedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetWallpaper = () => {
    setWallpaperImage(null);
    setWallpaperPreview(null);
    if (wallpaperInputRef.current) {
      wallpaperInputRef.current.value = "";
    }
  };

  const downloadImage = async () => {
    if (!imagePreview && !wallpaperPreview) return;

    try {
      // Create a canvas to render the phone mockup
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas context not supported");
      }

      // Set canvas size for ultra high quality (4x resolution for professional screenshots)
      const scale = 4; // 4x resolution for maximum quality
      canvas.width = 320 * scale; // 1280px width
      canvas.height = 640 * scale; // 2560px height

      // Scale the context to match the higher resolution
      ctx.scale(scale, scale);

      // Enable ultra high-quality image rendering
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Set high-quality text rendering
      ctx.textRenderingOptimization = "optimizeQuality";
      ctx.fontKerning = "normal";

      // Create phone frame
      const phoneFrame = document.createElement("div");
      phoneFrame.style.width = "400px";
      phoneFrame.style.height = "640px";
      phoneFrame.style.backgroundColor = "#1f2937";
      phoneFrame.style.borderRadius = "48px";
      phoneFrame.style.padding = "8px";
      phoneFrame.style.position = "relative";
      phoneFrame.style.overflow = "hidden";

      // Create screen
      const screen = document.createElement("div");
      screen.style.width = "100%";
      screen.style.height = "100%";
      screen.style.backgroundColor = "#000000";
      screen.style.borderRadius = "40px";
      screen.style.position = "relative";
      screen.style.overflow = "hidden";

      // Create image elements
      const img = new window.Image();
      const wallpaperImg = new window.Image();
      img.crossOrigin = "anonymous";
      wallpaperImg.crossOrigin = "anonymous";

      let imagesLoaded = 0;
      const totalImages = (imagePreview ? 1 : 0) + (wallpaperPreview ? 1 : 0);

      const drawMockup = () => {
        // Draw background
        ctx.fillStyle = "#f3e8ff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw phone frame (gray-800 background)
        ctx.fillStyle = "#1f2937";
        if (ctx.roundRect) {
          ctx.roundRect(8, 8, 304, 624, 48);
          ctx.fill();
        } else {
          // Fallback for browsers that don't support roundRect
          ctx.fillRect(8, 8, 304, 624);
        }

        // Draw screen (black background)
        ctx.fillStyle = "#000000";
        if (ctx.roundRect) {
          ctx.roundRect(16, 16, 288, 608, 40);
          ctx.fill();
        } else {
          // Fallback for browsers that don't support roundRect
          ctx.fillRect(16, 16, 288, 608);
        }

        // Draw dynamic island (centered at top)
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.ellipse(160, 32, 45, 13, 0, 0, 2 * Math.PI);
        ctx.fill();

        // Draw status bar elements with enhanced quality
        ctx.fillStyle = "#ffffff";
        ctx.font =
          "bold 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        // Enhanced text rendering quality
        ctx.textRenderingOptimization = "optimizeQuality";
        ctx.fontKerning = "normal";

        // Draw time (left side)
        ctx.fillText("09:41", 24, 28);

        // Draw signal indicators (right side)
        ctx.fillRect(240, 20, 2, 4);
        ctx.fillRect(244, 18, 2, 6);
        ctx.fillRect(248, 16, 2, 8);

        // Draw WiFi icon (simplified)
        ctx.beginPath();
        ctx.arc(260, 24, 3, 0, 2 * Math.PI);
        ctx.fill();

        // Draw battery
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeRect(270, 18, 16, 10);
        ctx.fillRect(272, 20, 12, 6);

        // Draw background (wallpaper or gradient)
        if (wallpaperPreview && wallpaperImg.complete && !imagePreview) {
          // Only show wallpaper if no main image is uploaded
          ctx.save();
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(16, 16, 288, 608, 40);
          } else {
            ctx.rect(16, 16, 288, 608);
          }
          ctx.clip();

          // Calculate wallpaper dimensions to fill screen
          const wallpaperAspect = wallpaperImg.width / wallpaperImg.height;
          const screenAspect = 288 / 608;

          let wallpaperWidth, wallpaperHeight, wallpaperX, wallpaperY;

          if (wallpaperAspect > screenAspect) {
            wallpaperHeight = 608;
            wallpaperWidth = 608 * wallpaperAspect;
            wallpaperX = 16 - (wallpaperWidth - 288) / 2;
            wallpaperY = 16;
          } else {
            wallpaperWidth = 288;
            wallpaperHeight = 288 / wallpaperAspect;
            wallpaperX = 16;
            wallpaperY = 16 - (wallpaperHeight - 608) / 2;
          }

          ctx.drawImage(
            wallpaperImg,
            wallpaperX,
            wallpaperY,
            wallpaperWidth,
            wallpaperHeight
          );
          ctx.restore();
        } else if (!imagePreview) {
          // Draw gradient background if no main image
          ctx.save();
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(16, 16, 288, 608, 40);
          } else {
            ctx.rect(16, 16, 288, 608);
          }
          ctx.clip();

          // Create gradient
          const gradient = ctx.createLinearGradient(16, 16, 304, 624);
          gradient.addColorStop(0, "#a855f7");
          gradient.addColorStop(0.5, "#f472b6");
          gradient.addColorStop(1, "#fb7185");
          ctx.fillStyle = gradient;
          ctx.fillRect(16, 16, 288, 608);
          ctx.restore();
        }

        // Draw main image (full screen, covers wallpaper if present)
        if (imagePreview && img.complete) {
          ctx.save();
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(16, 16, 288, 608, 40);
          } else {
            ctx.rect(16, 16, 288, 608);
          }
          ctx.clip();

          // Calculate main image dimensions (full screen like wallpaper)
          const imgAspect = img.width / img.height;
          const screenAspect = 288 / 608;

          let drawWidth, drawHeight, drawX, drawY;

          if (imgAspect > screenAspect) {
            // Image is wider than screen
            drawHeight = 608;
            drawWidth = 608 * imgAspect;
            drawX = 16 - (drawWidth - 288) / 2;
            drawY = 16;
          } else {
            // Image is taller than screen
            drawWidth = 288;
            drawHeight = 288 / imgAspect;
            drawX = 16;
            drawY = 16 - (drawHeight - 608) / 2;
          }

          ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
          ctx.restore();
        }

        // Draw home indicator
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.ellipse(160, 620, 48, 4, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Reset line properties
        ctx.lineWidth = 1;
        ctx.lineCap = "butt";
        ctx.lineJoin = "miter";

        // Convert canvas to blob and download with ultra high quality
        canvas.toBlob(
          (blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "phone-mockup-ultra-hq.png";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          },
          "image/png",
          1.0 // Maximum quality (lossless PNG)
        );
      };

      // Image loading handlers
      const onImageLoad = () => {
        imagesLoaded++;
        if (imagesLoaded >= totalImages || totalImages === 0) {
          drawMockup();
        }
      };

      const onImageError = () => {
        alert("Error loading image. Please try again.");
      };

      // Load images
      if (imagePreview) {
        img.onload = onImageLoad;
        img.onerror = onImageError;
        img.src = imagePreview;
      }

      if (wallpaperPreview) {
        wallpaperImg.onload = onImageLoad;
        wallpaperImg.onerror = onImageError;
        wallpaperImg.src = wallpaperPreview;
      }

      // If no images to load, draw immediately
      if (totalImages === 0) {
        drawMockup();
      }
    } catch (error) {
      console.error("Download error:", error);
      alert("Failed to generate download. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-100 to-pink-100 p-4 relative">
      {/* Main Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-32 h-32 bg-purple-400 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-pink-400 rounded-full blur-2xl"></div>
        <div className="absolute bottom-32 left-32 w-28 h-28 bg-rose-400 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-purple-300 rounded-full blur-2xl"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-0 items-start min-h-[600px] relative">
          {/* Red dividing line */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-1 bg-red-500 transform -translate-x-1/2 z-10"></div>

          {/* Upload Section */}
          <div className="space-y-6 bg-purple-50 p-6 relative overflow-hidden">
            {/* Dynamic Background from Uploaded Image */}
            {imagePreview ? (
              <div className="absolute inset-0 opacity-15">
                <Image
                  src={imagePreview}
                  alt="Background"
                  fill
                  className="object-cover blur-3xl scale-150"
                  style={{ objectFit: "cover" }}
                />
              </div>
            ) : (
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-8 right-8 w-24 h-24 bg-purple-300 rounded-full blur-2xl"></div>
                <div className="absolute top-40 left-12 w-16 h-16 bg-indigo-300 rounded-full blur-lg"></div>
                <div className="absolute bottom-16 right-12 w-20 h-20 bg-purple-400 rounded-full blur-xl"></div>
                <div className="absolute bottom-8 left-8 w-18 h-18 bg-violet-300 rounded-full blur-lg"></div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-lg p-6 relative z-10">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Upload Your Image
              </h2>

              <div
                className="border-2 border-dashed border-purple-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <div>
                    {isUploading ? (
                      <>
                        <div className="animate-spin w-8 h-8 mx-auto mb-2 border-2 border-purple-600 border-t-transparent rounded-full"></div>
                        <p className="text-lg font-medium text-gray-700">
                          Processing image...
                        </p>
                        <p className="text-sm text-gray-500">Please wait</p>
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-medium text-gray-700">
                          Drop your image here
                        </p>
                        <p className="text-sm text-gray-500">
                          or click to browse
                        </p>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">
                    Supports JPG, PNG, GIF up to 10MB
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              {uploadedImage && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={downloadImage}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2 font-semibold"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Download Ultra HD
                  </button>
                  <button
                    onClick={resetImage}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Remove Image
                  </button>
                </div>
              )}

              {/* Ultra High Quality Download Button */}
              <div className="mt-6 text-center">
                <button
                  onClick={downloadImage}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-2xl flex items-center gap-3 font-semibold text-lg mx-auto"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Download Ultra HD (4K Quality)
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  Downloads at 1280×2560 resolution for professional quality
                </p>
              </div>
            </div>

            {/* Wallpaper Upload Section */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Upload Wallpaper (Optional)
              </h3>
              <input
                ref={wallpaperInputRef}
                type="file"
                accept="image/*"
                onChange={handleWallpaperUpload}
                className="hidden"
              />
              <div
                onClick={() => wallpaperInputRef.current?.click()}
                className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center cursor-pointer hover:border-purple-400 transition-colors"
              >
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    {isWallpaperUploading ? (
                      <>
                        <div className="animate-spin w-8 h-8 mx-auto mb-2 border-2 border-purple-600 border-t-transparent rounded-full"></div>
                        <p className="text-lg font-medium text-gray-700">
                          Processing wallpaper...
                        </p>
                        <p className="text-sm text-gray-500">Please wait</p>
                      </>
                    ) : (
                      <>
                        <p className="text-lg font-medium text-gray-700">
                          Drop wallpaper here
                        </p>
                        <p className="text-sm text-gray-500">
                          or click to browse
                        </p>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">
                    This will be the phone's background
                  </p>
                </div>
              </div>

              {wallpaperPreview && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={resetWallpaper}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Remove Wallpaper
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Phone Mockup Section */}
          <div className="flex flex-col items-center space-y-4 bg-pink-50 p-6 relative overflow-hidden">
            {/* Dynamic Background from Uploaded Image */}
            {imagePreview ? (
              <div className="absolute inset-0 opacity-25">
                <Image
                  src={imagePreview}
                  alt="Background"
                  fill
                  className="object-cover blur-3xl scale-150 brightness-110"
                  style={{ objectFit: "cover" }}
                />
                {/* Add warm glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-orange-200/20 via-yellow-200/20 to-orange-200/20"></div>
              </div>
            ) : (
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 left-10 w-20 h-20 bg-pink-300 rounded-full blur-xl"></div>
                <div className="absolute top-32 right-16 w-16 h-16 bg-purple-300 rounded-full blur-lg"></div>
                <div className="absolute bottom-20 left-20 w-24 h-24 bg-rose-300 rounded-full blur-2xl"></div>
                <div className="absolute bottom-32 right-10 w-18 h-18 bg-pink-400 rounded-full blur-lg"></div>
              </div>
            )}

            <div className="relative z-10">
              {/* iPhone 15 Pro Max Mockup */}
              <div className="relative w-80 h-[640px] bg-gray-800 rounded-[3rem] p-2 shadow-2xl">
                {/* Screen */}
                <div className="w-full h-full bg-black rounded-[2.5rem] overflow-hidden relative">
                  {/* Dynamic Island */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 rounded-full z-10">
                    <svg
                      width="91"
                      height="27"
                      viewBox="0 0 91 27"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M77.2591 26.9156H13.1979C5.99699 26.9156 0.155823 21.0745 0.155823 13.8736C0.155823 6.67266 5.99699 0.812347 13.1979 0.812347H77.2591C84.46 0.812347 90.3012 6.6535 90.3012 13.8736C90.3012 21.0745 84.46 26.9156 77.2591 26.9156Z"
                        fill="#1D1D1B"
                      />
                      {/* Detailed camera lens */}
                      <path
                        d="M73.4837 18.7683C76.6356 18.7683 79.1908 16.2132 79.1908 13.0612C79.1908 9.90928 76.6356 7.35413 73.4837 7.35413C70.3317 7.35413 67.7766 9.90928 67.7766 13.0612C67.7766 16.2132 70.3317 18.7683 73.4837 18.7683Z"
                        fill="url(#paint0_linear_505_64)"
                      />
                      <path
                        d="M73.4836 16.3169C75.2817 16.3169 76.7393 14.8593 76.7393 13.0612C76.7393 11.2631 75.2817 9.8055 73.4836 9.8055C71.6855 9.8055 70.2279 11.2631 70.2279 13.0612C70.2279 14.8593 71.6855 16.3169 73.4836 16.3169Z"
                        fill="url(#paint1_linear_505_64)"
                      />
                      <path
                        d="M76.3372 13.0612C76.3372 14.6316 75.0541 15.9148 73.4837 15.9148C71.9133 15.9148 70.6301 14.6316 70.6301 13.0612C70.6301 11.4908 71.8941 10.2077 73.4837 10.2077C75.0732 10.2077 76.3372 11.4717 76.3372 13.0612Z"
                        fill="url(#paint2_linear_505_64)"
                      />
                      <path
                        style={{ mixBlendMode: "multiply" }}
                        d="M76.3372 13.0612C76.3372 14.6316 75.0541 15.9148 73.4837 15.9148C71.9133 15.9148 70.6301 14.6316 70.6301 13.0612C70.6301 11.4908 71.8941 10.2077 73.4837 10.2077C75.0732 10.2077 76.3372 11.4717 76.3372 13.0612Z"
                        fill="url(#paint3_radial_505_64)"
                      />
                      <path
                        style={{ mixBlendMode: "screen" }}
                        d="M76.0691 14.555C76.0691 13.9996 75.6095 13.54 75.0541 13.54C74.4987 13.54 74.0391 13.9996 74.0391 14.555C74.0391 15.1104 74.4987 15.57 75.0541 15.57C75.6095 15.57 76.0691 15.1104 76.0691 14.555Z"
                        fill="url(#paint4_radial_505_64)"
                      />
                      <defs>
                        <linearGradient
                          id="paint0_linear_505_64"
                          x1="73.4837"
                          y1="18.4044"
                          x2="73.4837"
                          y2="7.18176"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#666666" />
                          <stop offset="1" stopColor="#010104" />
                        </linearGradient>
                        <linearGradient
                          id="paint1_linear_505_64"
                          x1="73.5028"
                          y1="10.0162"
                          x2="73.5028"
                          y2="16.4319"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#0B131C" />
                          <stop offset="1" stopColor="#354039" />
                        </linearGradient>
                        <linearGradient
                          id="paint2_linear_505_64"
                          x1="75.4946"
                          y1="15.0721"
                          x2="71.4728"
                          y2="11.0503"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#231F20" />
                          <stop offset="0.08" stopColor="#212226" />
                          <stop offset="0.2" stopColor="#1F2C37" />
                          <stop offset="0.33" stopColor="#1A3C53" />
                          <stop offset="0.47" stopColor="#13537B" />
                          <stop offset="0.62" stopColor="#0A70AE" />
                          <stop offset="0.78" stopColor="#0095EE" />
                          <stop offset="0.8" stopColor="#0387D6" />
                          <stop offset="0.84" stopColor="#0D689F" />
                          <stop offset="0.88" stopColor="#154D71" />
                          <stop offset="0.91" stopColor="#1B394E" />
                          <stop offset="0.95" stopColor="#1F2A34" />
                          <stop offset="0.98" stopColor="#222225" />
                          <stop offset="1" stopColor="#231F20" />
                        </linearGradient>
                        <radialGradient
                          id="paint3_radial_505_64"
                          cx="0"
                          cy="0"
                          r="1"
                          gradientUnits="userSpaceOnUse"
                          gradientTransform="translate(73.4837 13.0612) scale(2.85354 2.85355)"
                        >
                          <stop stopColor="#231F20" />
                          <stop offset="0.2" stopColor="#165068" />
                          <stop offset="0.38" stopColor="#0C78A1" />
                          <stop offset="0.54" stopColor="#0594CB" />
                          <stop offset="0.66" stopColor="#01A6E4" />
                          <stop offset="0.73" stopColor="#00ADEE" />
                          <stop offset="0.76" stopColor="#01A5E3" />
                          <stop offset="0.81" stopColor="#0693C8" />
                          <stop offset="0.87" stopColor="#0D749B" />
                          <stop offset="0.94" stopColor="#184A5E" />
                          <stop offset="1" stopColor="#231F20" />
                        </radialGradient>
                        <radialGradient
                          id="paint4_radial_505_64"
                          cx="0"
                          cy="0"
                          r="1"
                          gradientUnits="userSpaceOnUse"
                          gradientTransform="translate(75.0541 14.555) scale(1.01502 1.01502)"
                        >
                          <stop stopColor="#CCCCCC" />
                          <stop offset="0.02" stopColor="#C4C4C4" />
                          <stop offset="0.22" stopColor="#898989" />
                          <stop offset="0.41" stopColor="#585858" />
                          <stop offset="0.59" stopColor="#313131" />
                          <stop offset="0.75" stopColor="#161616" />
                          <stop offset="0.89" stopColor="#050505" />
                          <stop offset="1" />
                        </radialGradient>
                      </defs>
                    </svg>
                  </div>

                  {/* Status Bar */}
                  <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-10">
                    <svg
                      width="35"
                      height="17"
                      viewBox="0 0 45 17"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5.86009 15.2354C4.866 15.2354 4.01278 14.9839 3.30043 14.4808C2.59209 13.9737 2.04676 13.2433 1.66442 12.2894C1.2861 11.3316 1.09695 10.1785 1.09695 8.83026C1.10097 7.48201 1.29214 6.33499 1.67045 5.3892C2.05279 4.43939 2.59813 3.71496 3.30646 3.21591C4.01882 2.71686 4.87003 2.46733 5.86009 2.46733C6.85014 2.46733 7.70135 2.71686 8.41371 3.21591C9.12607 3.71496 9.6714 4.43939 10.0497 5.3892C10.4321 6.33901 10.6232 7.48603 10.6232 8.83026C10.6232 10.1825 10.4321 11.3376 10.0497 12.2955C9.6714 13.2493 9.12607 13.9777 8.41371 14.4808C7.70537 14.9839 6.85417 15.2354 5.86009 15.2354ZM5.86009 13.3459C6.63281 13.3459 7.24254 12.9656 7.68928 12.2049C8.14003 11.4402 8.36541 10.3153 8.36541 8.83026C8.36541 7.84825 8.26278 7.0232 8.05753 6.35511C7.85227 5.68703 7.5625 5.18395 7.18821 4.84588C6.81392 4.50379 6.37121 4.33274 5.86009 4.33274C5.09138 4.33274 4.48366 4.71508 4.03693 5.47976C3.5902 6.24041 3.36482 7.35724 3.3608 8.83026C3.35677 9.81629 3.45537 10.6454 3.65661 11.3175C3.86186 11.9896 4.15163 12.4967 4.52592 12.8388C4.90021 13.1768 5.34493 13.3459 5.86009 13.3459ZM16.4213 2.46733C17.0129 2.47135 17.5884 2.57599 18.1478 2.78125C18.7113 2.98248 19.2184 3.3125 19.6691 3.77131C20.1199 4.22609 20.4781 4.83582 20.7437 5.6005C21.0093 6.36518 21.1421 7.31096 21.1421 8.43785C21.1462 9.50035 21.0335 10.4502 20.8041 11.2873C20.5787 12.1204 20.2547 12.8247 19.8321 13.4002C19.4095 13.9757 18.9004 14.4144 18.3048 14.7163C17.7091 15.0181 17.039 15.169 16.2945 15.169C15.5137 15.169 14.8215 15.0161 14.2178 14.7102C13.6181 14.4044 13.1331 13.9858 12.7629 13.4545C12.3926 12.9233 12.1652 12.3156 12.0807 11.6314H14.2842C14.3969 12.1224 14.6263 12.5128 14.9724 12.8026C15.3225 13.0883 15.7632 13.2312 16.2945 13.2312C17.1517 13.2312 17.8118 12.8589 18.2746 12.1143C18.7374 11.3698 18.9688 10.3355 18.9688 9.01136H18.8843C18.6871 9.36553 18.4316 9.6714 18.1176 9.92898C17.8037 10.1825 17.4475 10.3777 17.0491 10.5146C16.6547 10.6514 16.2361 10.7198 15.7934 10.7198C15.069 10.7198 14.417 10.5468 13.8374 10.2006C13.2619 9.85452 12.8051 9.37962 12.4671 8.77592C12.133 8.17223 11.964 7.48201 11.96 6.70526C11.96 5.90033 12.1451 5.17791 12.5154 4.538C12.8896 3.89406 13.4108 3.38696 14.0789 3.01669C14.747 2.6424 15.5278 2.45928 16.4213 2.46733ZM16.4273 4.27841C15.9926 4.27841 15.6002 4.38506 15.2501 4.59837C14.904 4.80765 14.6303 5.09339 14.4291 5.45561C14.2319 5.8138 14.1333 6.21425 14.1333 6.65696C14.1373 7.09564 14.2359 7.49408 14.4291 7.85227C14.6263 8.21046 14.8939 8.4942 15.232 8.70348C15.5741 8.91276 15.9645 9.0174 16.4031 9.0174C16.7291 9.0174 17.033 8.95502 17.3147 8.83026C17.5964 8.70549 17.8419 8.53243 18.0512 8.31108C18.2645 8.0857 18.4295 7.83014 18.5463 7.54439C18.667 7.25864 18.7253 6.95679 18.7213 6.63885C18.7213 6.21626 18.6207 5.82588 18.4195 5.46768C18.2223 5.10949 17.9506 4.82173 17.6045 4.6044C17.2624 4.38707 16.87 4.27841 16.4273 4.27841ZM24.0228 13.5149C23.6566 13.5149 23.3427 13.3861 23.0811 13.1286C22.8195 12.867 22.6907 12.553 22.6947 12.1868C22.6907 11.8246 22.8195 11.5147 23.0811 11.2571C23.3427 10.9995 23.6566 10.8707 24.0228 10.8707C24.377 10.8707 24.6849 10.9995 24.9465 11.2571C25.2121 11.5147 25.3469 11.8246 25.3509 12.1868C25.3469 12.4323 25.2825 12.6557 25.1578 12.8569C25.037 13.0581 24.876 13.2191 24.6748 13.3398C24.4776 13.4566 24.2603 13.5149 24.0228 13.5149ZM24.0228 7.38743C23.6566 7.38743 23.3427 7.25864 23.0811 7.00106C22.8195 6.73946 22.6907 6.42554 22.6947 6.0593C22.6907 5.69709 22.8195 5.38719 23.0811 5.12962C23.3427 4.86802 23.6566 4.73722 24.0228 4.73722C24.377 4.73722 24.6849 4.86802 24.9465 5.12962C25.2121 5.38719 25.3469 5.69709 25.3509 6.0593C25.3469 6.30078 25.2825 6.52214 25.1578 6.72337C25.037 6.9246 24.876 7.08558 24.6748 7.20632C24.4776 7.32706 24.2603 7.38743 24.0228 7.38743ZM26.8597 12.706V10.9251L32.1058 2.63636H33.5909V5.17188H32.6854L29.1538 10.7681V10.8647H36.4766V12.706H26.8597ZM32.7578 15V12.1626L32.782 11.3658V2.63636H34.8949V15H32.7578ZM42.7681 2.63636V15H40.5284V4.8157H40.456L37.5643 6.663V4.61044L40.6371 2.63636H42.7681Z"
                        fill="white"
                      />
                    </svg>

                    <svg
                      width="65"
                      height="13"
                      viewBox="0 0 79 13"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M19.5033 0.499931H18.3367C17.6923 0.499931 17.17 1.00361 17.17 1.62493V11.3749C17.17 11.9963 17.6923 12.4999 18.3367 12.4999H19.5033C20.1477 12.4999 20.67 11.9963 20.67 11.3749V1.62493C20.67 1.00361 20.1477 0.499931 19.5033 0.499931ZM12.8465 3.12507H14.0131C14.6575 3.12507 15.1798 3.62875 15.1798 4.25007V11.3751C15.1798 11.9964 14.6575 12.5001 14.0131 12.5001H12.8465C12.2021 12.5001 11.6798 11.9964 11.6798 11.3751V4.25007C11.6798 3.62875 12.2021 3.12507 12.8465 3.12507ZM8.52293 5.74985H7.35626C6.71193 5.74985 6.1896 6.25353 6.1896 6.87485V11.3749C6.1896 11.9962 6.71193 12.4999 7.35626 12.4999H8.52293C9.16726 12.4999 9.6896 11.9962 9.6896 11.3749V6.87485C9.6896 6.25353 9.16726 5.74985 8.52293 5.74985ZM3.03274 7.99982H1.86607C1.22174 7.99982 0.699402 8.5035 0.699402 9.12482V11.3748C0.699402 11.9961 1.22174 12.4998 1.86607 12.4998H3.03274C3.67707 12.4998 4.1994 11.9961 4.1994 11.3748V9.12482C4.1994 8.5035 3.67707 7.99982 3.03274 7.99982Z"
                        fill="white"
                      />
                      <path
                        d="M33.711 9.82617C35.1309 8.59632 37.2101 8.59632 38.6299 9.82617C38.7013 9.89232 38.7432 9.98543 38.7452 10.084C38.7471 10.1825 38.7093 10.2776 38.6407 10.3467L36.4171 12.6445C36.3519 12.712 36.2627 12.75 36.17 12.75C36.0775 12.7499 35.9889 12.7119 35.9239 12.6445L33.7003 10.3467C33.6316 10.2776 33.5937 10.1826 33.5958 10.084C33.5978 9.98541 33.6396 9.89227 33.711 9.82617ZM30.7442 6.76074C33.8033 3.84665 38.5406 3.84665 41.5997 6.76074C41.6685 6.82897 41.708 6.92244 41.709 7.02051C41.71 7.11878 41.6722 7.21346 41.6046 7.2832L40.3194 8.61328C40.187 8.74908 39.9728 8.7523 39.837 8.62012C38.8324 7.68856 37.5252 7.17277 36.17 7.17285C34.8159 7.17354 33.5107 7.68939 32.5069 8.62012C32.3711 8.7523 32.1569 8.749 32.0245 8.61328L30.7393 7.2832C30.6716 7.21356 30.6339 7.11882 30.6348 7.02051C30.6359 6.92234 30.6752 6.82896 30.7442 6.76074ZM27.7774 3.70312C32.4692 -0.901157 39.8707 -0.901095 44.5626 3.70312C44.6305 3.77154 44.6694 3.86534 44.67 3.96289C44.6705 4.06044 44.6326 4.15442 44.5655 4.22363L43.2794 5.55371C43.1468 5.69006 42.9315 5.69097 42.7969 5.55664C41.0093 3.81632 38.6364 2.84581 36.17 2.8457C33.7034 2.84582 31.3307 3.81626 29.543 5.55664C29.4085 5.69121 29.1931 5.69036 29.0606 5.55371L27.7735 4.22363C27.7065 4.15439 27.6694 4.06039 27.67 3.96289C27.6706 3.86534 27.7094 3.77148 27.7774 3.70312Z"
                        fill="white"
                      />
                      <rect
                        opacity="0.4"
                        x="52.17"
                        y="0.5"
                        width="24"
                        height="12"
                        rx="3.5"
                        stroke="white"
                      />
                      <path
                        opacity="0.5"
                        d="M77.67 4.5V8.5C78.4759 8.16122 79 7.37313 79 6.5C79 5.62687 78.4759 4.83878 77.67 4.5"
                        fill="white"
                      />
                      <rect
                        x="53.67"
                        y="2"
                        width="17"
                        height="9"
                        rx="2"
                        fill="white"
                      />
                    </svg>
                  </div>

                  {/* Image Display Area */}
                  <div className="w-full h-full relative">
                    {/* Wallpaper Background */}
                    {wallpaperPreview ? (
                      <div className="absolute inset-0">
                        <Image
                          src={wallpaperPreview}
                          alt="Wallpaper"
                          fill
                          className="object-cover rounded-[2.5rem]"
                          style={{ objectFit: "cover" }}
                          priority
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-300 to-rose-300 rounded-[2.5rem]"></div>
                    )}

                    {/* Main Image Overlay - Full Screen */}
                    {imagePreview ? (
                      <div className="absolute inset-0">
                        <Image
                          src={imagePreview}
                          alt="Uploaded image"
                          fill
                          className="object-cover rounded-[2.5rem]"
                          style={{ objectFit: "cover" }}
                          priority
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-white">
                          <div className="w-16 h-16 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
                            <svg
                              className="w-8 h-8"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                          <p className="text-lg font-medium">Upload an image</p>
                          <p className="text-sm opacity-80">to see it here</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Lock Screen Icons */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-36">
                    {/* Flashlight Icon */}
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 46 100"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M45.6402 16.5091H0.580775C0.0716291 19.3094 0.122544 25.9793 4.39937 30.2561C8.6762 34.5329 9.49084 43.4939 9.36355 47.4398V91.7355C9.36355 97.2343 13.1821 99.1181 15.0914 99.3727H31.5114C36.0937 99.3727 36.7302 94.2812 36.4756 91.7355V47.4398C36.4756 37.8933 36.8574 36.3658 41.8216 30.2561C45.793 25.3683 46.0221 19.0549 45.6402 16.5091Z"
                          fill="white"
                        />
                        <path
                          d="M45.64 10.7812H0.962402C0.962402 2.53307 3.25356 0.471029 7.07216 0.471029H38.0028C45.029 0.471029 46.0219 7.3445 45.64 10.7812Z"
                          fill="white"
                        />
                      </svg>
                    </div>
                    {/* Camera Icon */}
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Home Indicator */}
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-white rounded-full opacity-60"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Next.js Logo in bottom left */}
        <div className="fixed bottom-4 left-4 z-20">
          <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">N</span>
          </div>
        </div>
      </div>
    </div>
  );
}
