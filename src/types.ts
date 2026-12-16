export type Environment = 'תרגילית' | 'תוכנה'
export type FlowStatus = 'Flowing' | 'Failed' | 'Idle' | 'Unknown'

export interface InterfaceItem {
  id: string
  name: string
  ipAddress: string
  port: number
  protocol: string
  direction: 'Outbound' | 'Inbound' | 'Bidirectional'
  flowStatus: FlowStatus
  color?: string
}

export interface SystemItem {
  id: string
  name: string
  description: string
  environment: Environment
  ipAddress: string
  status: 'תקינה' | 'אזהרה' | 'תקלה' | 'Unknown'
  x: number
  y: number
  color?: string
  interfaces: InterfaceItem[]
}

export interface ConnectionItem {
  id: string
  sourceInterfaceId: string
  targetInterfaceId: string
  direction: 'Outbound' | 'Bidirectional'
  flowStatus: FlowStatus
  reverseFlowStatus?: FlowStatus
  connectivityStatus: 'Connected' | 'Disconnected' | 'Unknown'
  reverseConnectivityStatus?: 'Connected' | 'Disconnected' | 'Unknown'
}
