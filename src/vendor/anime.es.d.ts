type AnimeTarget = HTMLElement | HTMLElement[] | Record<string, number>;

type MotionOptions = {
  targets: AnimeTarget;
  opacity?: [number, number] | number;
  translateX?: [number, number] | number;
  translateY?: [number, number] | number;
  width?: [number, number] | number;
  value?: [number, number] | number;
  round?: number;
  duration: number;
  delay?: (target: HTMLElement, index: number, total: number) => number;
  easing: string;
  update?: () => void;
};

declare function anime(options: MotionOptions): { pause(): void };

declare namespace anime {
  function stagger(ms: number): NonNullable<MotionOptions['delay']>;
}

export default anime;
