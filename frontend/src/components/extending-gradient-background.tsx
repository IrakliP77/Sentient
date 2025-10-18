"use client"

import { GrainGradient } from "@paper-design/shaders-react"
import { useEffect, useState } from "react"

const extendingColorPalettes = [
  // Extending gradient - continues from hero section, gets darker
  [
    "hsl(45, 73%, 75%)",   // Start from hero's lightest tone
    "hsl(40, 75%, 65%)",   // Light
    "hsl(35, 77%, 55%)",   // Medium light
    "hsl(30, 79%, 45%)",   // Medium
    "hsl(25, 81%, 35%)",   // Dark
    "hsl(20, 83%, 25%)",   // Very dark at bottom
  ],
  [
    "hsl(5, 80%, 70%)",    // Start from hero's lightest tone
    "hsl(10, 82%, 60%)",   // Light
    "hsl(15, 84%, 50%)",   // Medium light
    "hsl(20, 86%, 40%)",   // Medium
    "hsl(25, 88%, 30%)",   // Dark
    "hsl(30, 90%, 20%)",   // Very dark at bottom
  ],
  [
    "hsl(350, 73%, 75%)",  // Start from hero's lightest tone
    "hsl(355, 75%, 65%)",  // Light
    "hsl(0, 77%, 55%)",     // Medium light
    "hsl(5, 79%, 45%)",    // Medium
    "hsl(10, 81%, 35%)",   // Dark
    "hsl(15, 83%, 25%)",   // Very dark at bottom
  ],
  [
    "hsl(8, 79%, 75%)",    // Start from hero's lightest tone
    "hsl(12, 81%, 65%)",   // Light
    "hsl(16, 83%, 55%)",   // Medium light
    "hsl(20, 85%, 45%)",   // Medium
    "hsl(24, 87%, 35%)",   // Dark
    "hsl(28, 89%, 25%)",   // Very dark at bottom
  ],
  [
    "hsl(345, 75%, 70%)",  // Start from hero's lightest tone
    "hsl(350, 77%, 60%)",  // Light
    "hsl(355, 79%, 50%)",  // Medium light
    "hsl(0, 81%, 40%)",    // Medium
    "hsl(5, 83%, 30%)",    // Dark
    "hsl(10, 85%, 20%)",   // Very dark at bottom
  ],
  [
    "hsl(14, 79%, 75%)",   // Start from hero's lightest tone
    "hsl(18, 81%, 65%)",   // Light
    "hsl(22, 83%, 55%)",   // Medium light
    "hsl(26, 85%, 45%)",   // Medium
    "hsl(30, 87%, 35%)",   // Dark
    "hsl(34, 89%, 25%)",   // Very dark at bottom
  ],
  [
    "hsl(16, 83%, 70%)",   // Start from hero's lightest tone
    "hsl(20, 85%, 60%)",   // Light
    "hsl(24, 87%, 50%)",   // Medium light
    "hsl(28, 89%, 40%)",   // Medium
    "hsl(32, 91%, 30%)",   // Dark
    "hsl(36, 93%, 20%)",   // Very dark at bottom
  ],
  [
    "hsl(11, 81%, 75%)",   // Start from hero's lightest tone
    "hsl(15, 83%, 65%)",   // Light
    "hsl(19, 85%, 55%)",   // Medium light
    "hsl(23, 87%, 45%)",   // Medium
    "hsl(27, 89%, 35%)",   // Dark
    "hsl(31, 91%, 25%)",   // Very dark at bottom
  ],
  [
    "hsl(0, 80%, 70%)",    // Start from hero's lightest tone
    "hsl(4, 82%, 60%)",    // Light
    "hsl(8, 84%, 50%)",    // Medium light
    "hsl(12, 86%, 40%)",   // Medium
    "hsl(16, 88%, 30%)",   // Dark
    "hsl(20, 90%, 20%)",   // Very dark at bottom
  ],
  [
    "hsl(330, 75%, 75%)",  // Start from hero's lightest tone
    "hsl(335, 77%, 65%)",  // Light
    "hsl(340, 79%, 55%)",  // Medium light
    "hsl(345, 81%, 45%)",  // Medium
    "hsl(350, 83%, 35%)",  // Dark
    "hsl(355, 85%, 25%)",  // Very dark at bottom
  ],
]

function interpolateHSL(color1: string, color2: string, factor: number): string {
  const hsl1 = color1.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/)
  const hsl2 = color2.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/)

  if (!hsl1 || !hsl2) return color1

  const h1 = Number.parseInt(hsl1[1]),
    s1 = Number.parseInt(hsl1[2]),
    l1 = Number.parseInt(hsl1[3])
  const h2 = Number.parseInt(hsl2[1]),
    s2 = Number.parseInt(hsl2[2]),
    l2 = Number.parseInt(hsl2[3])

  // Handle hue wrapping for shortest path
  let hDiff = h2 - h1
  if (hDiff > 180) hDiff -= 360
  if (hDiff < -180) hDiff += 360

  const h = Math.round(h1 + hDiff * factor) % 360
  const s = Math.round(s1 + (s2 - s1) * factor)
  const l = Math.round(l1 + (l2 - l1) * factor)

  return `hsl(${h < 0 ? h + 360 : h}, ${s}%, ${l}%)`
}

export function ExtendingGradientBackground() {
  const [paletteIndex, setPaletteIndex] = useState(0)
  const [transitionProgress, setTransitionProgress] = useState(0)

  useEffect(() => {
    let animationFrame: number
    let startTime = Date.now()
    const transitionDuration = 12000 // 12 seconds per palette transition

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / transitionDuration, 1)

      // Ease-in-out for smoother transitions
      const easedProgress = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2

      setTransitionProgress(easedProgress)

      if (progress >= 1) {
        setPaletteIndex((prev) => (prev + 1) % extendingColorPalettes.length)
        startTime = Date.now()
        setTransitionProgress(0)
      }

      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [paletteIndex])

  const currentPalette = extendingColorPalettes[paletteIndex]
  const nextPalette = extendingColorPalettes[(paletteIndex + 1) % extendingColorPalettes.length]

  const interpolatedColors = currentPalette.map((color, i) => interpolateHSL(color, nextPalette[i], transitionProgress))

  return (
    <div className="absolute inset-0 -z-10">
      <GrainGradient
        style={{ height: "100%", width: "100%" }}
        colorBack="hsl(0, 0%, 0%)"
        softness={0.95}        // Fuller, softer blending
        intensity={0.65}        // Much more vibrant and colorful
        noise={0.85}           // High noise for rich texture
        shape={"blobs" as any}
        offsetX={0}
        offsetY={0.5}
        scale={2.5}            // Much larger, fuller shapes
        rotation={0}
        speed={0.35}           // Consistent with main gradient
        colors={interpolatedColors}
      />
    </div>
  )
}
