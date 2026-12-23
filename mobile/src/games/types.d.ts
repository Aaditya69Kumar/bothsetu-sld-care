declare module './dyslexia/DyslexiaModule' {
  import type { ComponentType } from 'react';
  export interface GameModuleProps {
    user: {
      id?: string;
      name?: string;
      email?: string;
      phone?: string;
      role?: string;
      isGuest?: boolean;
    };
    childId?: string;
    onExit: () => void;
    onScoreUpdated?: () => void;
  }
  export const DyslexiaModule: ComponentType<GameModuleProps>;
}

declare module './dysgraphia/DysgraphiaModule' {
  import type { GameModuleProps } from './dyslexia/DyslexiaModule';
  import type { ComponentType } from 'react';
  export const DysgraphiaModule: ComponentType<GameModuleProps>;
}

declare module './dyscalculia/DyscalculiaModule' {
  import type { GameModuleProps } from './dyslexia/DyslexiaModule';
  import type { ComponentType } from 'react';
  export const DyscalculiaModule: ComponentType<GameModuleProps>;
}

declare module './utils/backendSync' {
  export function resolveGameUserId(user: any): string;
  export function formatPlayedTime(isoStr?: string | null): string;
  export function formatItemHistoryLine(entry: any, lookupEntry?: any): string | null;
}
