export interface BrandingConfig {
  id?: number;
  menuId?: number;
  restaurantName: string;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  quaternaryColor: string;
  boxColor: string;
  borderColor: string;
  fontStyle: string;
  logoUrl?: string;
  showCalories: boolean;
  showAllergens: boolean;
  footerLeftText?: string;
  footerRightText?: string;
}

export interface ColorPalette {
  name: string;
  primary: string;
  secondary: string;
  tertiary: string;
  quaternary: string;
  box: string;
}

export const DEFAULT_BRANDING: BrandingConfig = {
  restaurantName: '',
  primaryColor: '#000000',
  secondaryColor: '#404040',
  tertiaryColor: '#737373',
  quaternaryColor: '#ffffff',
  boxColor: '#ffffff',
  borderColor: '#F5F5F5',
  fontStyle: 'sans',
  showCalories: true,
  showAllergens: true,
  footerLeftText: '',
  footerRightText: ''
};
