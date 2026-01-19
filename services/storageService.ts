
import { Couple } from '../types';

const STORAGE_KEY = 'couples_data';

export const storageService = {
  getCouples: (): Couple[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveCouples: (couples: Couple[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(couples));
  },

  addCouple: (couple: Couple) => {
    const couples = storageService.getCouples();
    couples.push(couple);
    storageService.saveCouples(couples);
  },

  updateCouple: (id: string, updatedData: Partial<Couple>) => {
    const couples = storageService.getCouples();
    const index = couples.findIndex(c => c.id === id);
    if (index !== -1) {
      couples[index] = { ...couples[index], ...updatedData };
      storageService.saveCouples(couples);
    }
  },

  findCoupleByName: (search: string): Couple | undefined => {
    const couples = storageService.getCouples();
    const term = search.toLowerCase();
    return couples.find(c => 
      c.husbandName.toLowerCase().includes(term) || 
      c.wifeName.toLowerCase().includes(term)
    );
  }
};
