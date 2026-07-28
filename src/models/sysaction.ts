export interface sysaction {
  action: string;
  description: string;
  progExec: string;
  isActive: boolean;
  isAnonymous: boolean;
  isSecure: boolean;
  isLog: boolean;
  isAudit: boolean;
  roles: string;
  userids: string;
  addrs: string;
  createDate: Date;
  emails: string;
  emailSuccess: string;
  emailFailure: string;
  isEventsEnabled: boolean;
  comments: string;
  isQueueable: boolean;
  isDestination: boolean;
  name: string;
  htmlEmail: string;
  subject: string;
  progQueue: string;
  templateID: number;
  SavePayload: string;
}