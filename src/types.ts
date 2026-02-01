import { Request } from 'express';

export interface UserRequest extends Request {
  userId: number;
}

export interface TokenPayload {
  userId: number;
  email: string;
}

export interface QueryByConditions {
  fragment?: string;
  from?: Date;
  to?: Date;
  plannedWeek?: number;
  withNotes?: boolean;
  expiried?: boolean;
  incoming?: boolean;
  withoutDate?: boolean;
  underControl?: boolean;
  suspect?: boolean;
  isLastTime?: boolean;
}
