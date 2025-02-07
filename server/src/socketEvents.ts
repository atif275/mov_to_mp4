export interface ServerToClientEvents {
  video: (filePath: string) => void;
}

export interface ClientToServerEvents {
  convert: (fileName: string) => void;
}

export interface InterServerEvents {}

export interface SocketData {} 