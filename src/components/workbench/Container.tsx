/**
 * @file workbench/Container.tsx
 *
 * Generic max-width layout wrapper. Centers content horizontally and applies
 * consistent horizontal padding across breakpoints.
 *
 * This is a workbench (smart-UI) primitive — it has no Storyblok dependency.
 * Use it inside blok content-type and element components to constrain width.
 */

import type { ReactNode } from 'react';

/** Size variants that control the max-width constraint. */
export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ContainerProps {
  children: ReactNode;
  /**
   * Controls the maximum width of the inner content.
   * - sm  → max-w-2xl  (672px)
   * - md  → max-w-4xl  (896px)
   * - lg  → max-w-6xl  (1152px) — default
   * - xl  → max-w-7xl  (1280px)
   * - full → no max-width cap
   */
  size?: ContainerSize;
  className?: string;
}

const sizeClass: Record<ContainerSize, string> = {
  sm: 'max-w-2xl',
  md: 'max-w-4xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl',
  full: '',
};

/**
 * Centers and constrains content width with consistent horizontal padding.
 *
 * @example
 * <Container size="md">
 *   <p>Constrained prose content</p>
 * </Container>
 */
export default function Container({
  children,
  size = 'lg',
  className = '',
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${sizeClass[size]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
