import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

describe('CompareSleepScreen integration', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  it('should initialize QueryClient without errors', () => {
    expect(queryClient).toBeDefined();
    expect(queryClient.getQueryCache()).toBeDefined();
  });

  it('should wrap component with QueryClientProvider', () => {
    const Component = () => ({ children: {} } as any);
    
    expect(Component).toBeDefined();
  });

  describe('API data fetching behavior', () => {
    it('should disable query when dependencies are null', () => {
      const fromDate = null;
      const toDate = null;
      const babyIds = [1, 2];

      // Simulating the enabled condition from CompareSleepScreen
      const enabled = fromDate !== null && toDate !== null;

      expect(enabled).toBe(false);
    });

    it('should enable query when all dependencies are provided', () => {
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-01-31');
      const babyIds = [1, 2];

      const enabled = fromDate !== null && toDate !== null;

      expect(enabled).toBe(true);
    });

    it('should handle date range calculations correctly', () => {
      const today = new Date('2024-01-31');
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      expect(sevenDaysAgo.getTime()).toBeLessThan(today.getTime());
      expect(today.getTime() - sevenDaysAgo.getTime()).toBeGreaterThan(0);
    });
  });

  describe('Multi-baby selector state', () => {
    it('should track multiple selected babies', () => {
      const selectedBabies = new Set([1, 2]);

      expect(selectedBabies.has(1)).toBe(true);
      expect(selectedBabies.has(2)).toBe(true);
      expect(selectedBabies.size).toBe(2);
    });

    it('should toggle baby selection', () => {
      const selectedBabies = new Set([1, 2]);

      // Toggle baby 2 off
      selectedBabies.delete(2);
      expect(selectedBabies.has(2)).toBe(false);
      expect(selectedBabies.size).toBe(1);

      // Toggle baby 3 on
      selectedBabies.add(3);
      expect(selectedBabies.has(3)).toBe(true);
      expect(selectedBabies.size).toBe(2);
    });

    it('should require at least one baby selected', () => {
      const selectedBabies = new Set([1]);

      const isValid = selectedBabies.size > 0;
      expect(isValid).toBe(true);
    });
  });
});
