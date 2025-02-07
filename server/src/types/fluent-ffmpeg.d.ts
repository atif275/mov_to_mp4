declare module 'fluent-ffmpeg' {
  import { EventEmitter } from 'events';

  interface FfmpegCommand extends EventEmitter {
    input(path: string): this;
    output(path: string): this;
    on(event: string, callback: (...args: any[]) => void): this;
    run(): void;
  }

  function ffmpeg(input?: string): FfmpegCommand;

  export default ffmpeg;
} 