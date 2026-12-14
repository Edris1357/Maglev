import React from 'react';
import { EdrisMark } from '../brand/EdrisMark';

export interface BrandMarkProps {
  /** Rendered height in dp; width follows the mark's ratio. */
  height?: number;
}

/** The onboarding hero: the Edris Downloader mark. */
export function BrandMark({ height = 96 }: BrandMarkProps) {
  return <EdrisMark size={height} />;
}
