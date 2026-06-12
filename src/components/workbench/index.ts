/**
 * @file workbench/index.ts
 *
 * Barrel export for the workbench component layer.
 *
 * Workbench components are smart, composed UI components with no Storyblok
 * coupling. They sit between generic ui/ primitives (shadcn/ui, raw HTML) and
 * the Storyblok blok components that feed them CMS data.
 */

export { default as Bloks } from './Bloks';
export { default as Container } from './Container';
export type { BloksProps } from './Bloks';
// Re-export SbBlokData so consumers can import it from the workbench barrel.
export type { SbBlokData } from '@storyblok/react';
export type { ContainerProps, ContainerSize } from './Container';
