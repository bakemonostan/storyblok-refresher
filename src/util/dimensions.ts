import { useCallback, useEffect, useMemo, useState } from 'react'

export interface Dimensions {
  width:  number
  height: number
}

export const useDimensions = (element: HTMLElement | null): Dimensions => {
  const [dimensions, setDimensions] = useState<Dimensions>({width: 0, height: 0})
  const [screenWidth, setScreenWidth] = useState<number>(0)

  const calculateDimensions = useCallback(() => {
    if (window.innerWidth !== screenWidth) {
      setScreenWidth(window.innerWidth)
    }
    if (element!= null) {
      setDimensions({
        width:  element.clientWidth,
        height: element.clientHeight
      })
    }
  }, [screenWidth, setScreenWidth, setDimensions, element])

  useEffect(() => {
    calculateDimensions()
    window.addEventListener('resize', calculateDimensions)
    return () => window.removeEventListener('resize', calculateDimensions)
  }, [calculateDimensions])

  useEffect(() => { 
    calculateDimensions()
  }, [calculateDimensions])

  return dimensions
}