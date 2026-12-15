import { extendTheme } from '@chakra-ui/react';

const colors = {
  brand: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',
    500: '#f97316',
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12',
  },
  cobalt: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
    900: '#0c4a6e',
  },
  carbon: {
    950: '#070B14',
    900: '#0B1120',
    800: '#111827',
    700: '#1E293B',
    600: '#334155',
    500: '#475569',
    400: '#64748B',
    300: '#94A3B8',
    200: '#CBD5E1',
    100: '#E2E8F0',
    50: '#F8FAFC',
  },
  emerald: {
    50: '#ecfdf5',
    100: '#d1fae5',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
  },
};

const fonts = {
  heading: "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const components = {
  Button: {
    baseStyle: {
      fontWeight: '600',
      borderRadius: 'xl',
      transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
    },
    variants: {
      primary: {
        bg: '#EA580C',
        color: 'white',
        _hover: {
          bg: '#C2410C',
          transform: 'translateY(-1px)',
          boxShadow: '0 10px 25px -5px rgba(234, 88, 12, 0.45)',
          _disabled: {
            bg: '#EA580C',
            opacity: 0.6,
            transform: 'none',
            boxShadow: 'none',
          },
        },
        _active: {
          bg: '#9A3412',
          transform: 'translateY(0)',
        },
      },
      darkOutline: {
        border: '1px solid',
        borderColor: 'rgba(148, 163, 184, 0.35)',
        color: 'white',
        bg: 'rgba(255, 255, 255, 0.04)',
        _hover: {
          bg: 'rgba(255, 255, 255, 0.1)',
          borderColor: 'rgba(255, 255, 255, 0.55)',
          transform: 'translateY(-1px)',
        },
      },
    },
  },
  Input: {
    defaultProps: {
      focusBorderColor: 'cobalt.600',
    },
    variants: {
      outline: {
        field: {
          bg: 'white',
          color: '#0F172A',
          borderColor: '#CBD5E1',
          borderWidth: '1.5px',
          borderRadius: 'xl',
          _hover: { borderColor: '#94A3B8' },
          _placeholder: { color: '#64748B' },
        },
      },
    },
  },
  Select: {
    defaultProps: {
      focusBorderColor: 'cobalt.600',
    },
    variants: {
      outline: {
        field: {
          bg: 'white',
          color: '#0F172A',
          borderColor: '#CBD5E1',
          borderWidth: '1.5px',
          borderRadius: 'xl',
          _hover: { borderColor: '#94A3B8' },
        },
      },
    },
  },
  Textarea: {
    defaultProps: {
      focusBorderColor: 'cobalt.600',
    },
    variants: {
      outline: {
        bg: 'white',
        color: '#0F172A',
        borderColor: '#CBD5E1',
        borderWidth: '1.5px',
        borderRadius: 'xl',
        _hover: { borderColor: '#94A3B8' },
        _placeholder: { color: '#64748B' },
      },
    },
  },
  Heading: {
    baseStyle: {
      fontFamily: "'Space Grotesk', 'Inter', sans-serif",
      letterSpacing: '-0.02em',
    },
  },
};

const styles = {
  global: {
    'html, body': {
      bg: '#F8FAFC',
      color: '#0F172A',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      overflowX: 'hidden',
    },
  },
};

const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const theme = extendTheme({
  colors,
  fonts,
  components,
  styles,
  config,
});

export default theme;
