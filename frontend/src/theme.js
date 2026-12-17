import { extendTheme } from '@chakra-ui/react';

const colors = {
  brand: {
    50: '#EBF3FF',
    100: '#D6E6FF',
    200: '#C5DCFF',
    300: '#8CBAFF',
    400: '#4C90FE',
    500: '#1D6EEB',
    600: '#0B5ED7',
    700: '#094BB3',
    800: '#073B8F',
    900: '#052A68',
  },
  navy: {
    950: '#08142E',
    900: '#0D1F44',
    800: '#163166',
    700: '#24417A',
    600: '#475569',
    500: '#64748B',
    400: '#94A3B8',
    300: '#CBD5E1',
    200: '#E2E8F0',
    100: '#F1F5F9',
    50: '#F8FAFC',
  },
  sun: {
    50: '#FFFDF0',
    100: '#FFF6CC',
    200: '#FFEE99',
    300: '#FFE26A',
    400: '#FFD426',
    500: '#F6C51B',
    600: '#E5B800',
  },
  emerald: {
    50: '#E8F7F0',
    100: '#C7ECD9',
    600: '#0E8A5F',
    700: '#096B49',
  },
};

const fonts = {
  heading: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  body: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const components = {
  Button: {
    baseStyle: {
      fontWeight: '700',
      borderRadius: 'xl',
      transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)',
    },
    variants: {
      primary: {
        bg: '#0B5ED7',
        color: 'white',
        borderRadius: 'xl',
        fontWeight: '700',
        boxShadow: '0 8px 20px -4px rgba(11, 94, 215, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
        _hover: {
          bg: '#094BB3',
          transform: 'translateY(-1px)',
          boxShadow: '0 12px 26px -4px rgba(11, 94, 215, 0.5)',
          _disabled: {
            bg: '#0B5ED7',
            opacity: 0.6,
            transform: 'none',
            boxShadow: 'none',
          },
        },
        _active: {
          bg: '#073B8F',
          transform: 'translateY(0)',
        },
      },
      outline: {
        bg: 'white',
        color: '#0D1F44',
        border: '1.5px solid rgba(13, 31, 68, 0.18)',
        borderRadius: 'xl',
        fontWeight: '700',
        _hover: {
          bg: '#F8FAFC',
          borderColor: '#0B5ED7',
          color: '#0B5ED7',
          _disabled: {
            bg: 'white',
            opacity: 0.6,
          },
        },
        _active: {
          bg: '#EBF3FF',
        },
      },
      navy: {
        bg: '#0D1F44',
        color: 'white',
        borderRadius: 'xl',
        fontWeight: '700',
        _hover: {
          bg: '#163166',
          transform: 'translateY(-1px)',
          _disabled: {
            bg: '#0D1F44',
            opacity: 0.6,
            transform: 'none',
          },
        },
        _active: {
          bg: '#08142E',
          transform: 'translateY(0)',
        },
      },
    },
  },
  Input: {
    defaultProps: {
      focusBorderColor: 'brand.600',
    },
    variants: {
      outline: {
        field: {
          bg: 'white',
          color: '#0D1F44',
          borderColor: '#CBD5E1',
          borderWidth: '1.5px',
          borderRadius: 'xl',
          _hover: { borderColor: '#94A3B8' },
          _focus: {
            borderColor: '#0B5ED7',
            boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.18)',
          },
          _placeholder: { color: '#64748B' },
        },
      },
    },
  },
  Select: {
    defaultProps: {
      focusBorderColor: 'brand.600',
    },
    variants: {
      outline: {
        field: {
          bg: 'white',
          color: '#0D1F44',
          borderColor: '#CBD5E1',
          borderWidth: '1.5px',
          borderRadius: 'xl',
          _hover: { borderColor: '#94A3B8' },
          _focus: {
            borderColor: '#0B5ED7',
            boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.18)',
          },
        },
      },
    },
  },
  Textarea: {
    defaultProps: {
      focusBorderColor: 'brand.600',
    },
    variants: {
      outline: {
        bg: 'white',
        color: '#0D1F44',
        borderColor: '#CBD5E1',
        borderWidth: '1.5px',
        borderRadius: 'xl',
        _hover: { borderColor: '#94A3B8' },
        _focus: {
          borderColor: '#0B5ED7',
          boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.18)',
        },
        _placeholder: { color: '#64748B' },
      },
    },
  },
  Heading: {
    baseStyle: {
      fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      color: '#0D1F44',
      letterSpacing: '-0.025em',
      fontWeight: '800',
    },
  },
};

const styles = {
  global: {
    'html, body': {
      bg: '#FFD426',
      color: '#0D1F44',
      fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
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
