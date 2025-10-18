"use client"

import { GrainGradient } from "@paper-design/shaders-react"
import { useEffect, useState } from "react"

const colorPalettes = [
  // Beautiful cycling soft colors - never goes to pure black
  [
    "hsl(25, 85%, 75%)",   // Soft warm cream
    "hsl(30, 80%, 70%)",   // Gentle peach
    "hsl(35, 75%, 65%)",   // Soft coral
    "hsl(40, 70%, 60%)",   // Warm amber
    "hsl(45, 65%, 55%)",   // Golden honey
    "hsl(50, 60%, 50%)",   // Rich gold
  ],
  [
    "hsl(50, 60%, 50%)",   // Rich gold
    "hsl(45, 65%, 45%)",   // Deeper gold
    "hsl(40, 70%, 40%)",   // Warm bronze
    "hsl(35, 75%, 35%)",   // Deep copper
    "hsl(30, 80%, 30%)",   // Rich terracotta
    "hsl(25, 85%, 25%)",   // Deep rust
  ],
  [
    "hsl(25, 85%, 25%)",   // Deep rust
    "hsl(20, 80%, 30%)",   // Dark terracotta
    "hsl(15, 75%, 35%)",   // Deep burgundy
    "hsl(10, 70%, 40%)",   // Rich mahogany
    "hsl(5, 65%, 45%)",    // Deep wine
    "hsl(0, 60%, 50%)",    // Rich red
  ],
  [
    "hsl(0, 60%, 50%)",    // Rich red
    "hsl(355, 55%, 45%)",  // Deep rose
    "hsl(350, 50%, 40%)",  // Rich burgundy
    "hsl(345, 45%, 35%)",  // Deep plum
    "hsl(340, 40%, 30%)",  // Rich purple
    "hsl(335, 35%, 25%)",  // Deep violet
  ],
  [
    "hsl(335, 35%, 25%)",  // Deep violet
    "hsl(330, 40%, 30%)",  // Rich purple
    "hsl(325, 45%, 35%)",  // Deep indigo
    "hsl(320, 50%, 40%)",  // Rich blue-purple
    "hsl(315, 55%, 45%)",  // Deep blue
    "hsl(310, 60%, 50%)",  // Rich navy
  ],
  [
    "hsl(310, 60%, 50%)",  // Rich navy
    "hsl(305, 55%, 45%)",  // Deep blue
    "hsl(300, 50%, 40%)",  // Rich blue
    "hsl(295, 45%, 35%)",  // Deep teal
    "hsl(290, 40%, 30%)",  // Rich teal
    "hsl(285, 35%, 25%)",  // Deep green-teal
  ],
  [
    "hsl(285, 35%, 25%)",  // Deep green-teal
    "hsl(280, 40%, 30%)",  // Rich teal
    "hsl(275, 45%, 35%)",  // Deep emerald
    "hsl(270, 50%, 40%)",  // Rich green
    "hsl(265, 55%, 45%)",  // Deep forest
    "hsl(260, 60%, 50%)",  // Rich olive
  ],
  [
    "hsl(260, 60%, 50%)",  // Rich olive
    "hsl(255, 55%, 45%)",  // Deep forest
    "hsl(250, 50%, 40%)",  // Rich green
    "hsl(245, 45%, 35%)",  // Deep emerald
    "hsl(240, 40%, 30%)",  // Rich teal
    "hsl(235, 35%, 25%)",  // Deep blue-green
  ],
  [
    "hsl(235, 35%, 25%)",  // Deep blue-green
    "hsl(230, 40%, 30%)",  // Rich teal
    "hsl(225, 45%, 35%)",  // Deep cyan
    "hsl(220, 50%, 40%)",  // Rich blue
    "hsl(215, 55%, 45%)",  // Deep sky
    "hsl(210, 60%, 50%)",  // Rich blue
  ],
  [
    "hsl(210, 60%, 50%)",  // Rich blue
    "hsl(205, 55%, 45%)",  // Deep sky
    "hsl(200, 50%, 40%)",  // Rich cyan
    "hsl(195, 45%, 35%)",  // Deep teal
    "hsl(190, 40%, 30%)",  // Rich aqua
    "hsl(185, 35%, 25%)",  // Deep mint
  ],
  [
    "hsl(185, 35%, 25%)",  // Deep mint
    "hsl(180, 40%, 30%)",  // Rich aqua
    "hsl(175, 45%, 35%)",  // Deep seafoam
    "hsl(170, 50%, 40%)",  // Rich mint
    "hsl(165, 55%, 45%)",  // Deep lime
    "hsl(160, 60%, 50%)",  // Rich green
  ],
  [
    "hsl(160, 60%, 50%)",  // Rich green
    "hsl(155, 55%, 45%)",  // Deep lime
    "hsl(150, 50%, 40%)",  // Rich mint
    "hsl(145, 45%, 35%)",  // Deep seafoam
    "hsl(140, 40%, 30%)",  // Rich aqua
    "hsl(135, 35%, 25%)",  // Deep sage
  ],
  [
    "hsl(135, 35%, 25%)",  // Deep sage
    "hsl(130, 40%, 30%)",  // Rich olive
    "hsl(125, 45%, 35%)",  // Deep forest
    "hsl(120, 50%, 40%)",  // Rich green
    "hsl(115, 55%, 45%)",  // Deep emerald
    "hsl(110, 60%, 50%)",  // Rich lime
  ],
  [
    "hsl(110, 60%, 50%)",  // Rich lime
    "hsl(105, 55%, 45%)",  // Deep emerald
    "hsl(100, 50%, 40%)",  // Rich green
    "hsl(95, 45%, 35%)",   // Deep forest
    "hsl(90, 40%, 30%)",   // Rich olive
    "hsl(85, 35%, 25%)",   // Deep sage
  ],
  [
    "hsl(85, 35%, 25%)",   // Deep sage
    "hsl(80, 40%, 30%)",   // Rich olive
    "hsl(75, 45%, 35%)",   // Deep forest
    "hsl(70, 50%, 40%)",   // Rich green
    "hsl(65, 55%, 45%)",   // Deep emerald
    "hsl(60, 60%, 50%)",   // Rich yellow-green
  ],
  [
    "hsl(60, 60%, 50%)",   // Rich yellow-green
    "hsl(55, 55%, 45%)",   // Deep emerald
    "hsl(50, 50%, 40%)",   // Rich green
    "hsl(45, 45%, 35%)",   // Deep forest
    "hsl(40, 40%, 30%)",   // Rich olive
    "hsl(35, 35%, 25%)",   // Deep sage
  ],
  [
    "hsl(35, 35%, 25%)",   // Deep sage
    "hsl(30, 40%, 30%)",   // Rich olive
    "hsl(25, 45%, 35%)",   // Deep forest
    "hsl(20, 50%, 40%)",   // Rich green
    "hsl(15, 55%, 45%)",   // Deep emerald
    "hsl(10, 60%, 50%)",   // Rich yellow-green
  ],
  [
    "hsl(10, 60%, 50%)",   // Rich yellow-green
    "hsl(15, 55%, 45%)",    // Deep emerald
    "hsl(20, 50%, 40%)",    // Rich green
    "hsl(25, 45%, 35%)",    // Deep forest
    "hsl(30, 40%, 30%)",    // Rich olive
    "hsl(35, 35%, 25%)",    // Deep sage
  ],
  [
    "hsl(35, 35%, 25%)",   // Deep sage
    "hsl(40, 40%, 30%)",   // Rich olive
    "hsl(45, 45%, 35%)",   // Deep forest
    "hsl(50, 50%, 40%)",   // Rich green
    "hsl(55, 55%, 45%)",   // Deep emerald
    "hsl(60, 60%, 50%)",   // Rich yellow-green
  ],
  [
    "hsl(60, 60%, 50%)",   // Rich yellow-green
    "hsl(65, 55%, 45%)",   // Deep emerald
    "hsl(70, 50%, 40%)",   // Rich green
    "hsl(75, 45%, 35%)",   // Deep forest
    "hsl(80, 40%, 30%)",   // Rich olive
    "hsl(85, 35%, 25%)",   // Deep sage
  ],
  [
    "hsl(85, 35%, 25%)",   // Deep sage
    "hsl(90, 40%, 30%)",   // Rich olive
    "hsl(95, 45%, 35%)",   // Deep forest
    "hsl(100, 50%, 40%)",  // Rich green
    "hsl(105, 55%, 45%)",  // Deep emerald
    "hsl(110, 60%, 50%)",  // Rich lime
  ],
  [
    "hsl(110, 60%, 50%)",  // Rich lime
    "hsl(115, 55%, 45%)",  // Deep emerald
    "hsl(120, 50%, 40%)",  // Rich green
    "hsl(125, 45%, 35%)",  // Deep forest
    "hsl(130, 40%, 30%)",  // Rich olive
    "hsl(135, 35%, 25%)",  // Deep sage
  ],
  [
    "hsl(135, 35%, 25%)",  // Deep sage
    "hsl(140, 40%, 30%)",  // Rich aqua
    "hsl(145, 45%, 35%)",  // Deep seafoam
    "hsl(150, 50%, 40%)",  // Rich mint
    "hsl(155, 55%, 45%)",  // Deep lime
    "hsl(160, 60%, 50%)",  // Rich green
  ],
  [
    "hsl(160, 60%, 50%)",  // Rich green
    "hsl(165, 55%, 45%)",  // Deep lime
    "hsl(170, 50%, 40%)",  // Rich mint
    "hsl(175, 45%, 35%)",  // Deep seafoam
    "hsl(180, 40%, 30%)",  // Rich aqua
    "hsl(185, 35%, 25%)",  // Deep mint
  ],
  [
    "hsl(185, 35%, 25%)",  // Deep mint
    "hsl(190, 40%, 30%)",  // Rich aqua
    "hsl(195, 45%, 35%)",  // Deep teal
    "hsl(200, 50%, 40%)",  // Rich cyan
    "hsl(205, 55%, 45%)",  // Deep sky
    "hsl(210, 60%, 50%)",  // Rich blue
  ],
  [
    "hsl(210, 60%, 50%)",  // Rich blue
    "hsl(215, 55%, 45%)",  // Deep sky
    "hsl(220, 50%, 40%)",  // Rich blue
    "hsl(225, 45%, 35%)",  // Deep cyan
    "hsl(230, 40%, 30%)",  // Rich teal
    "hsl(235, 35%, 25%)",  // Deep blue-green
  ],
  [
    "hsl(235, 35%, 25%)",  // Deep blue-green
    "hsl(240, 40%, 30%)",  // Rich teal
    "hsl(245, 45%, 35%)",  // Deep emerald
    "hsl(250, 50%, 40%)",  // Rich green
    "hsl(255, 55%, 45%)",  // Deep forest
    "hsl(260, 60%, 50%)",  // Rich olive
  ],
  [
    "hsl(260, 60%, 50%)",  // Rich olive
    "hsl(265, 55%, 45%)",  // Deep forest
    "hsl(270, 50%, 40%)",  // Rich green
    "hsl(275, 45%, 35%)",  // Deep emerald
    "hsl(280, 40%, 30%)",  // Rich teal
    "hsl(285, 35%, 25%)",  // Deep green-teal
  ],
  [
    "hsl(285, 35%, 25%)",  // Deep green-teal
    "hsl(290, 40%, 30%)",  // Rich teal
    "hsl(295, 45%, 35%)",  // Deep teal
    "hsl(300, 50%, 40%)",  // Rich blue
    "hsl(305, 55%, 45%)",  // Deep blue
    "hsl(310, 60%, 50%)",  // Rich navy
  ],
  [
    "hsl(310, 60%, 50%)",  // Rich navy
    "hsl(315, 55%, 45%)",  // Deep blue
    "hsl(320, 50%, 40%)",  // Rich blue-purple
    "hsl(325, 45%, 35%)",  // Deep indigo
    "hsl(330, 40%, 30%)",  // Rich purple
    "hsl(335, 35%, 25%)",  // Deep violet
  ],
  [
    "hsl(335, 35%, 25%)",  // Deep violet
    "hsl(340, 40%, 30%)",  // Rich purple
    "hsl(345, 45%, 35%)",  // Deep plum
    "hsl(350, 50%, 40%)",  // Rich burgundy
    "hsl(355, 55%, 45%)",  // Deep rose
    "hsl(0, 60%, 50%)",    // Rich red
  ],
  [
    "hsl(0, 60%, 50%)",    // Rich red
    "hsl(5, 65%, 45%)",    // Deep wine
    "hsl(10, 70%, 40%)",   // Rich mahogany
    "hsl(15, 75%, 35%)",   // Deep burgundy
    "hsl(20, 80%, 30%)",   // Dark terracotta
    "hsl(25, 85%, 25%)",   // Deep rust
  ],
  [
    "hsl(25, 85%, 25%)",   // Deep rust
    "hsl(30, 80%, 30%)",   // Rich terracotta
    "hsl(35, 75%, 35%)",   // Deep copper
    "hsl(40, 70%, 40%)",   // Warm bronze
    "hsl(45, 65%, 45%)",   // Deeper gold
    "hsl(50, 60%, 50%)",   // Rich gold
  ],
  [
    "hsl(50, 60%, 50%)",   // Rich gold
    "hsl(45, 65%, 55%)",   // Golden honey
    "hsl(40, 70%, 60%)",   // Warm amber
    "hsl(35, 75%, 65%)",   // Soft coral
    "hsl(30, 80%, 70%)",   // Gentle peach
    "hsl(25, 85%, 75%)",   // Soft warm cream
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

export function GradientBackground() {
  const [paletteIndex, setPaletteIndex] = useState(0)
  const [transitionProgress, setTransitionProgress] = useState(0)

  useEffect(() => {
    let animationFrame: number
    let startTime = Date.now()
    const transitionDuration = 8000 // 8 seconds per palette transition - faster for more constant changes

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / transitionDuration, 1)

      // Smooth ease-in-out for beautiful transitions
      const easedProgress = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 3) / 2

      setTransitionProgress(easedProgress)

      if (progress >= 1) {
        setPaletteIndex((prev) => (prev + 1) % colorPalettes.length)
        startTime = Date.now()
        setTransitionProgress(0)
      }

      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [paletteIndex])

  const currentPalette = colorPalettes[paletteIndex]
  const nextPalette = colorPalettes[(paletteIndex + 1) % colorPalettes.length]

  const interpolatedColors = currentPalette.map((color, i) => interpolateHSL(color, nextPalette[i], transitionProgress))

  return (
    <div className="absolute inset-0 -z-10">
      <GrainGradient
        style={{ height: "100vh", width: "100%" }}
        colorBack="hsl(0, 0%, 0%)"
        softness={0.95}        // Fuller, softer blending for warmer feel
        intensity={0.65}        // Much more vibrant and colorful
        noise={0.85}           // High noise for rich, textured background
        shape={"blobs" as any}
        offsetX={0}
        offsetY={0}            // Start from top
        scale={2.5}            // Much larger, fuller shapes
        rotation={0}
        speed={0.35}           // Slightly faster for more life
        colors={interpolatedColors}
      />
    </div>
  )
}
