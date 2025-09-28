class ImageProcessor {
  static async enhanceImage(file: File, onProgress?: (progress: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      
      img.onload = () => {
        try {
          onProgress?.(5);
          
          // Step 1: Create high-resolution canvas with super-sampling
          const result = this.applySuperResolution(img, onProgress);
          resolve(result);
          
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  private static applySuperResolution(img: HTMLImageElement, onProgress?: (progress: number) => void): string {
    // Super-sampling factor for ultra-smooth results
    const superSampleFactor = 4; // 4x internal resolution
    const finalScaleFactor = 2; // 2x final output
    
    const originalWidth = img.width;
    const originalHeight = img.height;
    const superWidth = originalWidth * superSampleFactor;
    const superHeight = originalHeight * superSampleFactor;
    const finalWidth = originalWidth * finalScaleFactor;
    const finalHeight = originalHeight * finalScaleFactor;

    onProgress?.(10);

    // Step 1: Create super-sampled canvas
    const superCanvas = document.createElement('canvas');
    const superCtx = superCanvas.getContext('2d')!;
    superCanvas.width = superWidth;
    superCanvas.height = superHeight;

    // Ultra-high quality settings
    superCtx.imageSmoothingEnabled = true;
    superCtx.imageSmoothingQuality = 'high';
    superCtx.drawImage(img, 0, 0, superWidth, superHeight);

    onProgress?.(20);

    // Step 2: Apply advanced anti-aliasing
    this.applyAdvancedAntiAliasing(superCtx, superWidth, superHeight);
    onProgress?.(35);

    // Step 3: Apply edge-preserving smoothing
    this.applyEdgePreservingSmoothing(superCtx, superWidth, superHeight);
    onProgress?.(50);

    // Step 4: Apply sub-pixel rendering
    this.applySubPixelRendering(superCtx, superWidth, superHeight);
    onProgress?.(65);

    // Step 5: Create final canvas with perfect downsampling
    const finalCanvas = document.createElement('canvas');
    const finalCtx = finalCanvas.getContext('2d')!;
    finalCanvas.width = finalWidth;
    finalCanvas.height = finalHeight;

    // Perfect downsampling with Lanczos-like filtering
    this.applyPerfectDownsampling(superCtx, finalCtx, superWidth, superHeight, finalWidth, finalHeight);
    onProgress?.(80);

    // Step 6: Apply additional smoothing for ultra-smooth results
    this.applyUltraSmoothing(finalCtx, finalWidth, finalHeight);
    onProgress?.(85);

    // Step 7: Final enhancement pass with increased contrast
    this.applyFinalEnhancement(finalCtx, finalWidth, finalHeight);
    onProgress?.(90);
    
    // Step 8: Apply color vibrancy to make colors more lively
    this.applyColorVibrancy(finalCtx, finalWidth, finalHeight);
    onProgress?.(95);

    // Step 9: Apply contrast enhancement for more vivid colors
    this.enhanceContrast(finalCtx, finalWidth, finalHeight);
    onProgress?.(99);

    // Convert to high-quality blob
    const dataURL = finalCanvas.toDataURL('image/png', 1.0);
    onProgress?.(100);
    
    return dataURL;
  }

  private static applyAdvancedAntiAliasing(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const original = new Uint8ClampedArray(data);

    // Multi-directional anti-aliasing kernel
    const kernelSize = 5;
    const kernel = [
      1,  4,  6,  4, 1,
      4, 16, 24, 16, 4,
      6, 24, 36, 24, 6,
      4, 16, 24, 16, 4,
      1,  4,  6,  4, 1
    ];
    const kernelSum = kernel.reduce((a, b) => a + b, 0);

    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let ky = -2; ky <= 2; ky++) {
            for (let kx = -2; kx <= 2; kx++) {
              const pixelIndex = ((y + ky) * width + (x + kx)) * 4 + c;
              const kernelIndex = (ky + 2) * kernelSize + (kx + 2);
              sum += original[pixelIndex] * kernel[kernelIndex];
            }
          }
          const outputIndex = (y * width + x) * 4 + c;
          data[outputIndex] = sum / kernelSum;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private static applyEdgePreservingSmoothing(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const original = new Uint8ClampedArray(data);

    const threshold = 30; // Edge detection threshold

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        for (let c = 0; c < 3; c++) {
          const centerIndex = (y * width + x) * 4 + c;
          const centerValue = original[centerIndex];
          
          let sum = centerValue * 4; // Center weight
          let count = 4;

          // Check 8 neighbors
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              
              const neighborIndex = ((y + dy) * width + (x + dx)) * 4 + c;
              const neighborValue = original[neighborIndex];
              const diff = Math.abs(centerValue - neighborValue);
              
              // Only smooth if the difference is small (preserve edges)
              if (diff < threshold) {
                const weight = Math.exp(-diff * diff / (2 * threshold * threshold));
                sum += neighborValue * weight;
                count += weight;
              }
            }
          }
          
          data[centerIndex] = sum / count;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private static applySubPixelRendering(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const original = new Uint8ClampedArray(data);

    // Sub-pixel smoothing for ultra-smooth gradients
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        for (let c = 0; c < 3; c++) {
          const centerIndex = (y * width + x) * 4 + c;
          
          // Calculate gradient in both directions
          const gradX = (original[((y) * width + (x + 1)) * 4 + c] - original[((y) * width + (x - 1)) * 4 + c]) / 2;
          const gradY = (original[((y + 1) * width + (x)) * 4 + c] - original[((y - 1) * width + (x)) * 4 + c]) / 2;
          
          // Apply sub-pixel correction
          const gradientMagnitude = Math.sqrt(gradX * gradX + gradY * gradY);
          if (gradientMagnitude > 5) {
            const smoothingFactor = Math.min(0.3, 10 / gradientMagnitude);
            const neighbors = [
              original[((y - 1) * width + (x - 1)) * 4 + c],
              original[((y - 1) * width + (x)) * 4 + c],
              original[((y - 1) * width + (x + 1)) * 4 + c],
              original[((y) * width + (x - 1)) * 4 + c],
              original[((y) * width + (x + 1)) * 4 + c],
              original[((y + 1) * width + (x - 1)) * 4 + c],
              original[((y + 1) * width + (x)) * 4 + c],
              original[((y + 1) * width + (x + 1)) * 4 + c]
            ];
            
            const avgNeighbor = neighbors.reduce((a, b) => a + b, 0) / neighbors.length;
            data[centerIndex] = original[centerIndex] * (1 - smoothingFactor) + avgNeighbor * smoothingFactor;
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private static applyPerfectDownsampling(
    sourceCtx: CanvasRenderingContext2D,
    targetCtx: CanvasRenderingContext2D,
    sourceWidth: number,
    sourceHeight: number,
    targetWidth: number,
    targetHeight: number
  ): void {
    const sourceData = sourceCtx.getImageData(0, 0, sourceWidth, sourceHeight);
    const targetData = targetCtx.createImageData(targetWidth, targetHeight);
    
    const scaleX = sourceWidth / targetWidth;
    const scaleY = sourceHeight / targetHeight;
    
    // Lanczos-3 kernel for perfect downsampling
    const lanczos = (x: number): number => {
      if (x === 0) return 1;
      if (Math.abs(x) >= 3) return 0;
      const piX = Math.PI * x;
      return (3 * Math.sin(piX) * Math.sin(piX / 3)) / (piX * piX);
    };

    for (let targetY = 0; targetY < targetHeight; targetY++) {
      for (let targetX = 0; targetX < targetWidth; targetX++) {
        const sourceX = targetX * scaleX;
        const sourceY = targetY * scaleY;
        
        let r = 0, g = 0, b = 0, a = 0, totalWeight = 0;
        
        // Sample from a 6x6 area around the source pixel
        for (let dy = -3; dy < 3; dy++) {
          for (let dx = -3; dx < 3; dx++) {
            const sampleX = Math.round(sourceX + dx);
            const sampleY = Math.round(sourceY + dy);
            
            if (sampleX >= 0 && sampleX < sourceWidth && sampleY >= 0 && sampleY < sourceHeight) {
              const weight = lanczos(dx) * lanczos(dy);
              const sourceIndex = (sampleY * sourceWidth + sampleX) * 4;
              
              r += sourceData.data[sourceIndex] * weight;
              g += sourceData.data[sourceIndex + 1] * weight;
              b += sourceData.data[sourceIndex + 2] * weight;
              a += sourceData.data[sourceIndex + 3] * weight;
              totalWeight += weight;
            }
          }
        }
        
        const targetIndex = (targetY * targetWidth + targetX) * 4;
        targetData.data[targetIndex] = Math.max(0, Math.min(255, r / totalWeight));
        targetData.data[targetIndex + 1] = Math.max(0, Math.min(255, g / totalWeight));
        targetData.data[targetIndex + 2] = Math.max(0, Math.min(255, b / totalWeight));
        targetData.data[targetIndex + 3] = Math.max(0, Math.min(255, a / totalWeight));
      }
    }
    
    targetCtx.putImageData(targetData, 0, 0);
  }

  private static applyUltraSmoothing(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const original = new Uint8ClampedArray(data);

    // Ultra-light smoothing with very low threshold
    const threshold = 10; // Lower threshold for more smoothing

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        for (let c = 0; c < 3; c++) {
          const centerIndex = (y * width + x) * 4 + c;
          const centerValue = original[centerIndex];
          
          let sum = centerValue * 8; // Higher center weight
          let count = 8;

          // Check 8 neighbors
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              
              const neighborIndex = ((y + dy) * width + (x + dx)) * 4 + c;
              const neighborValue = original[neighborIndex];
              const diff = Math.abs(centerValue - neighborValue);
              
              // Only smooth if the difference is very small
              if (diff < threshold) {
                const weight = Math.exp(-diff * diff / (2 * threshold * threshold));
                sum += neighborValue * weight;
                count += weight;
              }
            }
          }
          
          data[centerIndex] = sum / count;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private static applyFinalEnhancement(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Final pass: subtle enhancement with moderate contrast
    for (let i = 0; i < data.length; i += 4) {
      // Moderate contrast enhancement with S-curve
      for (let c = 0; c < 3; c++) {
        const normalized = data[i + c] / 255;
        const enhanced = this.applyModerateSCurve(normalized);
        data[i + c] = Math.max(0, Math.min(255, enhanced * 255));
      }
      
      // Moderate saturation to balance colors
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const saturation = max === 0 ? 0 : (max - min) / max;
      
      // Apply balanced saturation
      if (saturation > 0.1) {
        const saturationFactor = 1.05; // Slight saturation boost
        const gray = (r + g + b) / 3;
        
        data[i] = Math.max(0, Math.min(255, (gray + (r - gray) * saturationFactor) * 255));
        data[i + 1] = Math.max(0, Math.min(255, (gray + (g - gray) * saturationFactor) * 255));
        data[i + 2] = Math.max(0, Math.min(255, (gray + (b - gray) * saturationFactor) * 255));
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private static applyColorVibrancy(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    // Color vibrancy factor
    const vibrancyFactor = 1.15; // 15% vibrancy boost
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Convert to HSL for better color manipulation
      const hsl = this.rgbToHsl(r, g, b);
      
      // Increase saturation moderately
      hsl[1] = Math.min(1, hsl[1] * vibrancyFactor);
      
      // Convert back to RGB
      const rgb = this.hslToRgb(hsl[0], hsl[1], hsl[2]);
      
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
    }
    
    ctx.putImageData(imageData, 0, 0);
  }

  private static enhanceContrast(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Increase contrast by expanding the dynamic range
    const factor = 1.2; // 20% contrast increase

    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        // Normalize to 0-1 range
        const value = data[i + c] / 255;
        // Apply contrast enhancement
        const enhancedValue = Math.pow(value, 1 / factor);
        // Convert back
        data[i + c] = Math.max(0, Math.min(255, enhancedValue * 255));
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private static applyModerateSCurve(x: number): number {
    // Moderate S-curve for balanced contrast enhancement
    return 1 / (1 + Math.exp(-8 * (x - 0.5)));
  }

  // Helper function to convert RGB to HSL
  private static rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      
      h /= 6;
    } else {
      s = 0;
    }

    return [h, s, l];
  }

  // Helper function to convert HSL to RGB
  private static hslToRgb(h: number, s: number, l: number): [number, number, number] {
    let r, g, b;

    if (s === 0) {
      r = g = b = l; // achromatic
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }

    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }
}

export default ImageProcessor;