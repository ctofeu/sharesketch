export const SUPPORTED_CH_CANTON_CODES = [
  'CH-ZH',
  'CH-GE',
  'CH-ZG',
  'CH-VD',
  'CH-BS',
  'CH-BE',
  'CH-AG',
  'CH-LU',
  'CH-SG',
  'CH-TI',
  'CH-BL',
  'CH-VS',
  'CH-TG',
  'CH-FR',
] as const;

export type ChCantonCode = (typeof SUPPORTED_CH_CANTON_CODES)[number];

export const SUPPORTED_US_STATE_CODES = [
  'US-CA',
  'US-NY',
  'US-TX',
  'US-FL',
  'US-IL',
  'US-WA',
] as const;

export type UsStateCode = (typeof SUPPORTED_US_STATE_CODES)[number];
