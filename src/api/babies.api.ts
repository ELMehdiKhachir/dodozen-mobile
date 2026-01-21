import client from './client';

export interface Baby {
  id: string;
  name: string;
  birthDate: string;
}

export const createBaby = async (baby: Omit<Baby, 'id'>): Promise<Baby> => {
  const response = await client.post('/babies', baby);
  return response.data;
};

export const getBabies = async (): Promise<Baby[]> => {
  const response = await client.get('/babies');
  return response.data;
};
