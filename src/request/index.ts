// eslint-disable-next-line max-classes-per-file
import type { AxiosResponse } from 'axios';

import qs from 'qs';
import axios from 'axios';
import { CookieStorage } from 'cookie-storage';

import services from './services.json';

export const ApiAxios = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

export const authCookieName = process.env.NEXT_PUBLIC_COOKIE_NAME || '';

export const cookieStorage = new CookieStorage({
  domain: process.env.NODE_ENV === 'production' ? '' : undefined,
  path: '/home',
});

// ApiAxios.defaults.headers.common['Content-Type'] = 'application/json';
// ApiAxios.defaults.headers.common.Authorization = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOnsiaWQiOiI2NzI1ODFkZjVhM2FkNDdjY2Q5ZDVmMjQifSwidXNlciI6eyJfaWQiOiI2NzI1ODFkZjVhM2FkNDdjY2Q5ZDVmMjQiLCJlbWFpbCI6InNvdWJoaWtnb24yMDA0QGdtYWlsLmNvbSIsInBhc3N3b3JkIjoiJDJiJDEwJEdUU3V4WXBxR24wSVZiWlFRS1h6SS5PSGp2OVk4UGttcTI3cVViZlRyYS8uT3p6TWR1clhtIiwiZmlyc3ROYW1lIjoiU291YmhpayIsImxhc3ROYW1lIjoiR29uIiwicm9sZSI6MzI3NjcsImRlbGV0ZWQiOmZhbHNlLCJjcmVhdGVkQXQiOiIyMDI0LTExLTAyVDAxOjM1OjI4LjAxMFoiLCJ1cGRhdGVkQXQiOiIyMDI0LTExLTAyVDAxOjM1OjI4LjAxMFoiLCJfX3YiOjB9LCJpYXQiOjE3MzA1MTIwNTIsImV4cCI6MTc2MjA0ODA1Mn0.8yWkqAwAW6l3CQXXzYc3JmUmO8B3q-8YjN886R0oWds`;
ApiAxios.defaults.headers.common['Content-Type'] = 'application/json';
ApiAxios.defaults.headers.common.Authorization = `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOnsiaWQiOiI2NzI1ODFkZjVhM2FkNDdjY2Q5ZDVmMjQifSwidXNlciI6eyJfaWQiOiI2NzI1ODFkZjVhM2FkNDdjY2Q5ZDVmMjQiLCJlbWFpbCI6InNvdWJoaWtnb24yMDA0QGdtYWlsLmNvbSIsInBhc3N3b3JkIjoiJDJiJDEwJEdUU3V4WXBxR24wSVZiWlFRS1h6SS5PSGp2OVk4UGttcTI3cVViZlRyYS8uT3p6TWR1clhtIiwiZmlyc3ROYW1lIjoiU291YmhpayIsImxhc3ROYW1lIjoiR29uIiwicm9sZSI6MzI3NjcsImRlbGV0ZWQiOmZhbHNlLCJjcmVhdGVkQXQiOiIyMDI0LTExLTAyVDAxOjM1OjI4LjAxMFoiLCJ1cGRhdGVkQXQiOiIyMDI0LTExLTAyVDAxOjM1OjI4LjAxMFoiLCJfX3YiOjB9LCJpYXQiOjE3MzA1MTIwNTIsImV4cCI6MTc2MjA0ODA1Mn0.8yWkqAwAW6l3CQXXzYc3JmUmO8B3q-8YjN886R0oWds`;

export class Service {
  protected path: string;

  protected ApiAxios = ApiAxios;

  constructor(path: string) {
    this.path = path;
  }

  // eslint-disable-next-line class-methods-use-this
  getUrlWithQuery(url: string, query?: Record<string, any>): string {
    if (!query) {
      return url;
    }
    const queryString = qs.stringify(query);
    return `${url}?${queryString}`;
  }

  public async get<T>(id: string, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(`${this.path}/${id}`, query);
    const response = await this.ApiAxios.get<T>(url);
    return response.data;
  }

  public async find<T>(query?: Record<string, any>): Promise<T[]> {
    const url = this.getUrlWithQuery(this.path, query);
    const response = await this.ApiAxios.get<T[]>(url);
    return response.data;
  }

  public async create<T>(data: T, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(this.path, query);
    const response = await this.ApiAxios.post<T>(url, data);
    return response.data;
  }

  public async createMultiPart<T>(data: T, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(this.path, query);
    const response = await this.ApiAxios.post<T>(url, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  public async update<T>(id: string, data: T, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(`${this.path}/${id}`, query);
    const response = await this.ApiAxios.put<T>(url, data);
    return response.data;
  }

  public async patch<T>(id: string, data: T, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(`${this.path}/${id}`, query);
    const response = await this.ApiAxios.patch<T>(url, data);
    return response.data;
  }

  public async patchWithoutID<T>(data: T, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(this.path, query);
    const response = await this.ApiAxios.patch<T>(url, data);
    return response.data;
  }

  public async delete<T>(id: string, query?: Record<string, any>): Promise<T> {
    const url = this.getUrlWithQuery(`${this.path}/${id}`, query);
    const response = await this.ApiAxios.delete<T>(url);
    return response.data;
  }
}

class AuthService extends Service {
  public async authenticate<T = any>(data: T): Promise<T> {
    const response = await this.create(data);
    // @ts-ignore
    const { access_token: token } = response;
    if (token) {
      this.ApiAxios.defaults.headers.common.Authorization = `Bearer ${token}`;
      cookieStorage.setItem(authCookieName, token);
    }
    return response;
  }

  public async validateToken<T = any>(data: { accessToken: string }): Promise<AxiosResponse<any>> {
    const response = await this.ApiAxios.get(`${this.path}/verify`, {
      headers: {
        Authorization: `Bearer ${data.accessToken}`,
      },
    });

    if (response) {
      this.ApiAxios.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
      cookieStorage.setItem(authCookieName, data.accessToken);
    } else {
      cookieStorage.removeItem(authCookieName);
    }
    return response.data;
  }

  public async logout() {
    this.ApiAxios.defaults.headers.common.Authorization = '';
    const authCookieName = process.env.NEXT_PUBLIC_COOKIE_NAME || '__skdc';
    const cookieDomain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN || 'localhost';
    document.cookie = `${authCookieName}=; Max-Age=0; path=/; domain=${cookieDomain};`;
  }
}

export const authService = new AuthService(services.authentication);
export const otpSendService = new AuthService(services.otpSendService);
export const otpVerifyService = new AuthService(services.otpVerifyService);
export const vendorKycService = new AuthService(services.vendorKyc);
export const packageService = new AuthService(services.package);
export const addOnsService = new AuthService(services.addons);
export const decorService = new AuthService(services.decor);
export const faqService = new AuthService(services.faq);
export const venueCalendarService = new AuthService(services.venueCalendar);
export const blockCalendarService = new AuthService(services.calendarBlock);









export const userService = new Service(services.users);
export const stateService = new Service(services.state);
export const countryService = new Service(services.country);

export const amenitiesService = new Service(services.amenities);
export const adminDashboardService = new Service(services.adminDashboard);
export const vendorDashboardService = new Service(services.vendorDashboard);
export const venueDashboardService = new Service(services.venueDashboard);

export const GetFormService = new Service(services.getForm);

export const menuService = new Service(services.menu);
export const menuItemService = new Service(services.menuItem);


export const cityService = new Service(services.city);
export const contactService = new Service(services.contactForm);


export const appUserService = new Service(services.appuser);
export const vendorService = new Service(services.vendors);
export const categoryService = new Service(services.category);
export const formFieldService = new Service(services.formFileds);

export const eventCategoryService = new Service(services.eventCategory);

export const venueCategoryService = new Service(services.venueCategory);
export const uploadService = new Service(services.upload);
export const bannerServices = new Service(services.banner);
export const venueServices = new Service(services.venue);
export const ratingServices = new Service(services.rating);

