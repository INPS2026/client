import { ApiResponse } from '../../types';

export const NEWSLETTER_TYPES = ['NEWSLETTER', 'ANNOUNCEMENT'] as const;
export type NewsLetterType = (typeof NEWSLETTER_TYPES)[number];

export const NEWSLETTER_TARGETS = ['ALL', 'PARENT', 'STAFF'] as const;
export type NewsletterTarget = (typeof NEWSLETTER_TARGETS)[number];

export const NEWSLETTER_STATUSES = ['DRAFT', 'PUBLISHED'] as const;
export type NewsletterStatus = (typeof NEWSLETTER_STATUSES)[number];

export interface Newsletter {
  id: string;
  title: string;
  content: string;
  type: NewsLetterType;
  target: NewsletterTarget;
  status: NewsletterStatus;
  publishedAt: Date;
  sentAt: Date;
  createdAt: Date;
}

export type GetNewsLettersRequestParams = Omit<
  Newsletter,
  'id' | 'createdAt' | 'publishedAt' | 'sentAt'
>;
export type CreateNewsLetterPayload = GetNewsLettersRequestParams;
export type UpdateNewsletterPayload = Omit<
  Newsletter,
  'id' | 'createdAt' | 'publishedAt' | 'sentAt' | 'type'
>;
export type GetNewsLettersResponse = ApiResponse<Newsletter[]>;
