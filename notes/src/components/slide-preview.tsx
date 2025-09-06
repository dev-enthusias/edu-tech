"use client"

import type { Slide } from "@/lib/types"
import { motion } from "framer-motion"

interface SlidePreviewProps {
  slide: Slide
}

export default function SlidePreview({ slide }: SlidePreviewProps) {
  return (
    <div className="w-full h-full flex flex-col p-8 bg-white text-black">
      <h2 className="text-3xl font-bold mb-8 text-center">{slide.title}</h2>
      <ul className="space-y-4 flex-1">
        {slide.bullets.map((bullet, index) => (
          <motion.li
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start"
          >
            <span className="inline-block w-2 h-2 mt-2 mr-2 rounded-full bg-blue-500" />
            <span>{bullet}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
