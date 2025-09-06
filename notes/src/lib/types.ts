export interface Slide {
  title: string;
  bullets: string[];
}

export interface SlideGenerationResponse {
  slides: Slide[];
}
