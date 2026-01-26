import { getSleepComparison, SleepCompareResponse } from './sleep-compare.api';
import client from './client';

jest.mock('./client');

describe('getSleepComparison API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch sleep comparison data for multiple babies', async () => {
    const babyIds = [1, 2];
    const from = new Date('2024-01-01');
    const to = new Date('2024-01-31');

    const mockResponse: SleepCompareResponse = {
      range: {
        from: '2024-01-01T00:00:00.000Z',
        to: '2024-01-31T23:59:59.999Z',
      },
      babies: [
        {
          babyId: 1,
          name: 'Baby A',
          totalMinutes: 600,
          sessionsCount: 10,
          averageSessionMinutes: 60,
          sleepByDay: [
            { date: '2024-01-01', totalMinutes: 60 },
            { date: '2024-01-02', totalMinutes: 65 },
          ],
        },
        {
          babyId: 2,
          name: 'Baby B',
          totalMinutes: 580,
          sessionsCount: 9,
          averageSessionMinutes: 65,
          sleepByDay: [
            { date: '2024-01-01', totalMinutes: 65 },
            { date: '2024-01-02', totalMinutes: 60 },
          ],
        },
      ],
    };

    (client.get as jest.Mock).mockResolvedValue({ data: mockResponse });

    const result = await getSleepComparison(babyIds, from, to);

    expect(result).toEqual(mockResponse);
    expect(client.get).toHaveBeenCalledWith(
      expect.stringContaining('/sleep-events/stats/compare')
    );
  });

  it('should include baby IDs in query parameters', async () => {
    const babyIds = [1, 2, 3];

    const mockResponse: SleepCompareResponse = { babies: [] };
    (client.get as jest.Mock).mockResolvedValue({ data: mockResponse });

    await getSleepComparison(babyIds);

    const callUrl = (client.get as jest.Mock).mock.calls[0][0];
    expect(callUrl).toContain('babyIds=1%2C2%2C3'); // URL encoded comma
  });

  it('should include date range in query parameters when provided', async () => {
    const babyIds = [1];
    const from = new Date('2024-01-15T00:00:00Z');
    const to = new Date('2024-01-20T23:59:59Z');

    const mockResponse: SleepCompareResponse = { babies: [] };
    (client.get as jest.Mock).mockResolvedValue({ data: mockResponse });

    await getSleepComparison(babyIds, from, to);

    const callUrl = (client.get as jest.Mock).mock.calls[0][0];
    expect(callUrl).toContain('from=');
    expect(callUrl).toContain('to=');
  });

  it('should call API without date parameters if not provided', async () => {
    const babyIds = [1];

    const mockResponse: SleepCompareResponse = { babies: [] };
    (client.get as jest.Mock).mockResolvedValue({ data: mockResponse });

    await getSleepComparison(babyIds);

    const callUrl = (client.get as jest.Mock).mock.calls[0][0];
    expect(callUrl).not.toContain('from=');
    expect(callUrl).not.toContain('to=');
  });

  it('should handle API errors gracefully', async () => {
    const babyIds = [1];
    const error = new Error('Network error');

    (client.get as jest.Mock).mockRejectedValue(error);

    await expect(getSleepComparison(babyIds)).rejects.toThrow('Network error');
  });

  it('should return empty babies array when no data available', async () => {
    const babyIds = [1];

    const mockResponse: SleepCompareResponse = {
      range: {
        from: '2024-01-01T00:00:00.000Z',
        to: '2024-01-31T23:59:59.999Z',
      },
      babies: [],
    };

    (client.get as jest.Mock).mockResolvedValue({ data: mockResponse });

    const result = await getSleepComparison(babyIds);

    expect(result.babies).toEqual([]);
  });
});
