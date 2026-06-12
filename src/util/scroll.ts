import { useEffect, useState, useCallback } from 'react'

export const useScroll = () => {
  const [position, setPosition] = useState<ScrollPosition>({x: 0, y: 0})
  const [direction, setDirection] = useState<ScrollDirection>({x: null, y: null})

  const handleScroll = useCallback(() => {
    const x = window.scrollX
    const y = window.scrollY

    const previousPosition = position
    
    if (position.x === x && position.y === y) { return }
    
    const directionX = x < previousPosition.x ? 'left' : 'right'
    const directionY = y < previousPosition.y ? 'up' : 'down'
    
    setPosition({x, y})
    setDirection({
      x: position.x !== x ? directionX : direction.x,
      y: position.y !== y ? directionY : direction.y
    })
  }, [position])

  useEffect(() => {
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  return {
    position: position,
    direction: direction
  }
}

export interface ScrollPosition {
  x: number
  y: number
}

export interface ScrollDirection {
  x: 'left' | 'right' | null
  y: 'up' | 'down' | null
}