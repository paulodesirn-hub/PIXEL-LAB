
export type Gender = 'masculino' | 'feminino';

export interface CustomizationOptions {
  gender: Gender;
  hairStyle: string;
  hairColor: string;
  clothing: string;
  clothingColors: string[]; // Support up to 3 colors
  accessory: string;
}

export interface Character {
  id: string;
  name: string;
  alias: string;
  description: string;
  imageUrl: string;
  createdAt: number;
  frames: number;
  rows: number;
  customization: CustomizationOptions;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  GENERATING_INFO = 'GENERATING_INFO',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export type AnimationState = 'idle' | 'walk' | 'up' | 'down';
