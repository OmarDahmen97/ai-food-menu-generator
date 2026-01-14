import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { MenuListItem, MenuDetail, MenuCreate, MenuItem, MenuSection } from '../models/menu.model';
import { BrandingConfig } from '../models/branding.model';

export interface MenuCountResponse {
  count: number;
  limit: number;
  canCreate: boolean;
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  private api = inject(ApiService);

  getMenuCount(): Observable<MenuCountResponse> {
    return this.api.get<MenuCountResponse>('/menus/count');
  }

  getMenus(): Observable<MenuListItem[]> {
    return this.api.get<MenuListItem[]>('/menus');
  }

  getMenu(id: number): Observable<MenuDetail> {
    return this.api.get<MenuDetail>(`/menus/${id}`);
  }

  createMenu(menu: MenuCreate): Observable<MenuDetail> {
    return this.api.post<MenuDetail>('/menus', menu);
  }

  updateMenu(id: number, updates: { title?: string; tagline?: string }): Observable<MenuDetail> {
    return this.api.put<MenuDetail>(`/menus/${id}`, updates);
  }

  fullUpdateMenu(id: number, menu: MenuCreate): Observable<MenuDetail> {
    return this.api.put<MenuDetail>(`/menus/${id}/full`, menu);
  }

  deleteMenu(id: number): Observable<void> {
    return this.api.delete<void>(`/menus/${id}`);
  }

  duplicateMenu(id: number): Observable<MenuDetail> {
    return this.api.post<MenuDetail>(`/menus/${id}/duplicate`, {});
  }

  updateItem(menuId: number, itemId: number, updates: Partial<MenuItem>): Observable<MenuItem> {
    return this.api.put<MenuItem>(`/menus/${menuId}/items/${itemId}`, updates);
  }

  updateSection(menuId: number, sectionId: number, updates: { title?: string }): Observable<MenuSection> {
    return this.api.put<MenuSection>(`/menus/${menuId}/sections/${sectionId}`, updates);
  }

  updateBranding(menuId: number, branding: Partial<BrandingConfig>): Observable<BrandingConfig> {
    return this.api.put<BrandingConfig>(`/menus/${menuId}/branding`, branding);
  }
}
