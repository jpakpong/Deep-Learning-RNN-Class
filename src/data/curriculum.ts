import { SlidePage } from '../types/curriculum';
import { CHAPTERS, COURSE_METADATA } from './chapters';
import { SLIDES_CH_1_TO_2 } from './slidesCh1to2';
import { SLIDES_CH_3_TO_4 } from './slidesCh3to4';
import { SLIDES_CH_5_TO_6 } from './slidesCh5to6';
import { SLIDES_CH_7_TO_8 } from './slidesCh7to8';

export { CHAPTERS, COURSE_METADATA };

export const SLIDES: SlidePage[] = [
  ...SLIDES_CH_1_TO_2,
  ...SLIDES_CH_3_TO_4,
  ...SLIDES_CH_5_TO_6,
  ...SLIDES_CH_7_TO_8,
].sort((a, b) => a.id - b.id);

export function getSlideById(id: number): SlidePage {
  return SLIDES.find((s) => s.id === id) ?? SLIDES[0];
}

export function getChapterById(id: number) {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}
