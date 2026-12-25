export interface ConnectionConfig {
  uri: string;
  serverSelectionTimeoutMS?: number;
}

export interface ConnectionConfig {
    uri: string;
    serverSelectionTimeoutMS?: number;
    connectTimeoutMS?: number;
    maxPoolSize?: number;
    minPoolSize?: number;
    maxIdleTimeMS?: number;
    waitQueueTimeoutMS?: number;
}

export type ConnectionStatus =
    | "disconnected"
    | "connecting"
    | "connected"
    | "disconnecting"
    | "error";

export interface ConnectionProfile {
    id: string;
    name: string;
    config: ConnectionConfig;
}

export interface ConnectionInfo {
    id: string;
    name: string;
    status: ConnectionStatus;
}

export interface ConnectionHealth {
    healthy: boolean;
    latencyMs: number;
    checkedAt: Date;
}