import { extendTheme } from '@chakra-ui/react';

const colors = {
  brand: {
    50: '#EEF2FF',
    100: '#DCE5FD',
    200: '#BACBFC',
    300: '#8DA9F8',
    400: '#587DF2',
    500: '#2E61E8',
    600: '#1B4FD8',
    700: '#143FB0',
    800: '#0F318C',
    900: '#0C2569',
  },
  navy: {
    950: '#091529',
    900: '#0F213D',
    800: '#1B3154',
    700: '#2C446B',
    600: '#42526B',
    500: '#64748B',
    400: '#8B9BB0',
    300: '#B8C4D4',
    200: '#E2E7EE',
    100: '#EFF2F6',
    50: '#F6F7F9',
  },
  emerald: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    600: '#0E8A5F',
    700: '#066B48',
  },
};

const fonts = {
  heading: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  body: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const components = {
  Button: {
    baseStyle: {
      fontWeight: '600',
      borderRadius: 'lg',
      transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)',
    },
    variants: {
      primary: {
        bg: '#1B4FD8',
        color: 'white',
        boxShadow: '0 1px 2px rgba(15, 33, 61, 0.08)',
        _hover: {
          bg: '#143FB0',
          boxShadow: '0 4px 14px rgba(27, 79, 216, 0.28)',
          _disabled: {
            bg: '#1B4FD8',
            opacity: 0.6,
            boxShadow: 'none',
          },
        },
        _active: {
          bg: '#0F318C',
        },
      },
      navy: {
        bg: '#0F213D',
        color: 'white',
        _hover: {
          bg: '#1B3154',
        },
        _active: {
          bg: '#091529',
        },
      },
      subtleOutline: {
        bg: 'white',
        color: '#0F213D',
        border: '1px solid',
        borderColor: '#CBD5E1',
        _hover: {
          bg: '#F6F7F9',
          borderColor: '#94A3B8',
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
          color: '#0F213D',
          borderColor: '#CBD5E1',
          borderWidth: '1.5px',
          borderRadius: 'lg',
          _hover: { borderColor: '#94A3B8' },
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
          color: '#0F213D',
          borderColor: '#CBD5E1',
          borderWidth: '1.5px',
          borderRadius: 'lg',
          _hover: { borderColor: '#94A3B8' },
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
        color: '#0F213D',
        borderColor: '#CBD5E1',
        borderWidth: '1.5px',
        borderRadius: 'lg',
        _hover: { borderColor: '#94A3B8' },
        _placeholder: { color: '#64748B' },
      },
    },
  },
  Heading: {
    baseStyle: {
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      color: '#0F213D',
      letterSpacing: '-0.025em',
      fontWeight: '700',
    },
  },
};

const styles = {
  global: {
    'html, body': {
      bg: '#F6F7F9',
      color: '#0F213D',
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
