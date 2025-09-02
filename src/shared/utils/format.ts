/**
 * Formatting utilities for consistent data presentation
 */

export const formatters = {
  /**
   * Format currency with proper locale and currency symbol
   */
  currency: (
    amount: number,
    options: {
      locale?: string;
      currency?: string;
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
    } = {}
  ): string => {
    const {
      locale = 'en-PH',
      currency = 'PHP',
      minimumFractionDigits = 2,
      maximumFractionDigits = 2,
    } = options;

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(amount);
  },

  /**
   * Format numbers with proper grouping
   */
  number: (
    value: number,
    options: {
      locale?: string;
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
    } = {}
  ): string => {
    const {
      locale = 'en-PH',
      minimumFractionDigits = 0,
      maximumFractionDigits = 2,
    } = options;

    return new Intl.NumberFormat(locale, {
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(value);
  },

  /**
   * Format dates consistently
   */
  date: (
    date: Date | string,
    options: {
      locale?: string;
      style?: 'full' | 'long' | 'medium' | 'short';
      dateStyle?: 'full' | 'long' | 'medium' | 'short';
      timeStyle?: 'full' | 'long' | 'medium' | 'short';
    } = {}
  ): string => {
    const {
      locale = 'en-US',
      style,
      dateStyle,
      timeStyle,
    } = options;

    const dateObj = typeof date === 'string' ? new Date(date) : date;

    if (style) {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: style,
      }).format(dateObj);
    }

    return new Intl.DateTimeFormat(locale, {
      dateStyle,
      timeStyle,
    }).format(dateObj);
  },

  /**
   * Format relative time (e.g., "2 days ago")
   */
  relativeTime: (
    date: Date | string,
    options: {
      locale?: string;
      numeric?: 'always' | 'auto';
    } = {}
  ): string => {
    const { locale = 'en-US', numeric = 'auto' } = options;
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    
    const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
    
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric });
    
    const units: [string, number][] = [
      ['year', 31536000],
      ['month', 2628000],
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
      ['second', 1],
    ];
    
    for (const [unit, secondsInUnit] of units) {
      const amount = Math.floor(Math.abs(diffInSeconds) / secondsInUnit);
      if (amount >= 1) {
        return rtf.format(diffInSeconds < 0 ? amount : -amount, unit as Intl.RelativeTimeFormatUnit);
      }
    }
    
    return rtf.format(0, 'second');
  },

  /**
   * Format percentage values
   */
  percentage: (
    value: number,
    options: {
      locale?: string;
      minimumFractionDigits?: number;
      maximumFractionDigits?: number;
    } = {}
  ): string => {
    const {
      locale = 'en-US',
      minimumFractionDigits = 0,
      maximumFractionDigits = 2,
    } = options;

    return new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(value / 100);
  },

  /**
   * Truncate text with ellipsis
   */
  truncate: (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  },

  /**
   * Format file sizes
   */
  fileSize: (bytes: number): string => {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
  },
};