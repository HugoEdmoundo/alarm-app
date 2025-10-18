import { PrayerTimes, Location } from '../types';

const MY_QURAN_API = 'https://api.myquran.com/v2/sholat';
const ALADHAN_API = 'https://api.aladhan.com/v1';

export class PrayerTimeService {
  private static instance: PrayerTimeService;
  private cache: Map<string, { data: PrayerTimes; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  static getInstance(): PrayerTimeService {
    if (!PrayerTimeService.instance) {
      PrayerTimeService.instance = new PrayerTimeService();
    }
    return PrayerTimeService.instance;
  }

  async getPrayerTimes(location: Location, date: Date = new Date()): Promise<PrayerTimes> {
    const cacheKey = `${location.city}-${date.toDateString()}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // Try MyQuran API first
      const data = await this.fetchFromMyQuran(location, date);
      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      console.warn('MyQuran API failed, trying Aladhan API');
      // Fallback to Aladhan API
      const data = await this.fetchFromAladhan(location, date);
      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    }
  }

  private async fetchFromMyQuran(location: Location, date: Date): Promise<PrayerTimes> {
    // First get city ID
    const citiesResponse = await fetch(`${MY_QURAN_API}/kota/semua`);
    const citiesData = await citiesResponse.json();
    
    const city = citiesData.data.find((c: any) => 
      c.lokasi.toLowerCase().includes(location.city.toLowerCase())
    );
    
    if (!city) throw new Error('City not found');

    const dateStr = date.toISOString().split('T')[0];
    const scheduleResponse = await fetch(`${MY_QURAN_API}/jadwal/${city.id}/${dateStr}`);
    const scheduleData = await scheduleResponse.json();

    if (!scheduleData.data || !scheduleData.data.jadwal) {
      throw new Error('Invalid prayer times data');
    }

    return {
      subuh: scheduleData.data.jadwal.subuh,
      dzuhur: scheduleData.data.jadwal.dzuhur,
      ashar: scheduleData.data.jadwal.ashar,
      maghrib: scheduleData.data.jadwal.maghrib,
      isya: scheduleData.data.jadwal.isya,
      date: dateStr
    };
  }

  private async fetchFromAladhan(location: Location, date: Date): Promise<PrayerTimes> {
    const timestamp = Math.floor(date.getTime() / 1000);
    const response = await fetch(
      `${ALADHAN_API}/timings/${timestamp}?latitude=${location.lat}&longitude=${location.lng}&method=2`
    );
    const data = await response.json();

    if (!data.data || !data.data.timings) {
      throw new Error('Invalid prayer times data from Aladhan');
    }

    const timings = data.data.timings;
    return {
      subuh: timings.Fajr,
      dzuhur: timings.Dhuhr,
      ashar: timings.Asr,
      maghrib: timings.Maghrib,
      isya: timings.Isha,
      date: data.data.date.readable
    };
  }

  clearCache(): void {
    this.cache.clear();
  }

  // Get prayer times for multiple days
  async getWeeklyPrayerTimes(location: Location): Promise<PrayerTimes[]> {
    const days: PrayerTimes[] = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const times = await this.getPrayerTimes(location, date);
      days.push(times);
    }
    
    return days;
  }
}