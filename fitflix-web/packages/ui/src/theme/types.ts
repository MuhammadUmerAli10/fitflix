import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    surface: {
      background: string;
      card: string;
      elevated: string;
    };
    brand: {
      primary: string;
      primaryHover: string;
      accent: string;
    };
    status: {
      success: string;
      warning: string;
      error: string;
      info: string;
    };
    border: {
      default: string;
    };
  }
  interface PaletteOptions {
    surface?: {
      background?: string;
      card?: string;
      elevated?: string;
    };
    brand?: {
      primary?: string;
      primaryHover?: string;
      accent?: string;
    };
    status?: {
      success?: string;
      warning?: string;
      error?: string;
      info?: string;
    };
    border?: {
      default?: string;
    };
  }
}
