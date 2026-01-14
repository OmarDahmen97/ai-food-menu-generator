import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { MenuRequest, GeneratedMenuData } from '../models/menu.model';

interface ImageGenerateResponse {
  image_data: string;
}

@Injectable({ providedIn: 'root' })
export class GenerationService {
  private api = inject(ApiService);

  generateMenu(request: MenuRequest & { restaurant_name: string }): Observable<GeneratedMenuData> {
    // Convert to snake_case for API
    const apiRequest = {
      cuisines: request.cuisines,
      star_rating: request.starRating,
      region: request.region,
      categories: request.categories,
      language: request.language,
      restaurant_name: request.restaurant_name
    };
    return this.api.post<GeneratedMenuData>('/generate/menu', apiRequest);
  }

  generateImage(dishName: string, visualDescription: string): Observable<{ imageData: string }> {
    return this.api.post<{ imageData: string }>('/generate/image', {
      dish_name: dishName,
      visual_description: visualDescription
    });
  }
}
