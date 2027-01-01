import { extendTheme } from '@chakra-ui/react';

// Strict 4-colour Garagefy brand palette:
// Yellow (#FFD426), Black (#111111 + neutral ink scale), White (#FFFFFF), Blue (#0B5ED7 / #012EAF)
const colors = {
  brand: {
    50: '#EBF3FF',
    100: '#D6E6FF',
    200: '#B3D1FF',
    300: '#8CBAFF',
    400: '#4C90FE',
    500: '#1D6EEB',
    600: '#0B5ED7', // Primary action blue (6.0:1 vs white)
    700: '#094BB3', // Hover blue (8.1:1 vs white)
    800: '#012EAF', // Exact logo blue (8.4:1 vs #FFD426 yellow, 9.8:1 vs #EBF3FF)
    900: '#001F7A',
  },
  sun: {
    50: '#FFFDF2', // Warm subtle surface band
    100: '#FFF6CC', // Soft yellow tint chip / backing
    200: '#FFE57A', // Hairline border on yellow tints
    300: '#FFDF54',
    400: '#FFD426', // Signature Garagefy Yellow
    500: '#E5BC1A',
    600: '#C49F0E',
  },
  ink: {
    950: '#000000',
    900: '#111111', // Primary black text (18.9:1 on white, 13.3:1 on #FFD426)
    800: '#262626', // Secondary text on yellow (10.4:1 on #FFD426)
    700: '#3D3D3D', // Secondary body text on white (10.7:1 on white)
    600: '#595959', // Muted caption text on white (7.0:1 on white)
    500: '#737373',
    400: '#A3A3A3',
    300: '#CCCCCC', // Control borders
    200: '#E5E5E5', // Card & section hairlines
    100: '#F2F2F2', // Subtle hover surface
    50: '#F7F7F7',  // Flat tonal section surface
  },
};

const semanticTokens = {
  colors: {
    'surface.brand': 'sun.400',
    'surface.brandSoft': 'sun.50',
    'surface.brandTint': 'sun.100',
    'surface.canvas': '#FFFFFF',
    'surface.subtle': 'ink.50',
    'surface.accentSoft': 'brand.50',
    'text.primary': 'ink.900',
    'text.secondary': 'ink.700',
    'text.muted': 'ink.600',
    'text.onYellowSecondary': 'ink.800',
    'text.accent': 'brand.600',
    'text.accentStrong': 'brand.800',
    'border.subtle': 'ink.200',
    'border.default': 'ink.300',
    'border.strong': 'ink.900',
    'border.accent': 'brand.200',
    'border.onYellow': 'rgba(17, 17, 17, 0.16)',
  },
};

const fonts = {
  heading: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  body: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const radii = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '8px',   // Chips & specialty tags
  xl: '12px',  // Controls (buttons, inputs, selects, inner panels)
  '2xl': '16px', // Cards & primary containers
  full: '9999px',
};

const shadows = {
  none: 'none',
  floating: '0 8px 24px rgba(17, 17, 17, 0.12)',
  focusRing: '0 0 0 3px rgba(11, 94, 215, 0.25)',
};

const textStyles = {
  display: {
    fontFamily: 'heading',
    fontSize: { base: '32px', sm: '40px', md: '48px' },
    fontWeight: '800',
    lineHeight: '1.12',
    letterSpacing: '-0.03em',
    color: 'ink.900',
  },
  h1: {
    fontFamily: 'heading',
    fontSize: { base: '28px', md: '36px' },
    fontWeight: '800',
    lineHeight: '1.18',
    letterSpacing: '-0.025em',
    color: 'ink.900',
  },
  h2: {
    fontFamily: 'heading',
    fontSize: { base: '22px', md: '28px' },
    fontWeight: '700',
    lineHeight: '1.25',
    letterSpacing: '-0.02em',
    color: 'ink.900',
  },
  h3: {
    fontFamily: 'heading',
    fontSize: '18px',
    fontWeight: '700',
    lineHeight: '1.33',
    letterSpacing: '-0.01em',
    color: 'ink.900',
  },
  lead: {
    fontFamily: 'body',
    fontSize: { base: '16px', md: '18px' },
    fontWeight: '500',
    lineHeight: '1.6',
  },
  body: {
    fontFamily: 'body',
    fontSize: '16px',
    fontWeight: '400',
    lineHeight: '1.6',
  },
  bodySm: {
    fontFamily: 'body',
    fontSize: '14px',
    fontWeight: '400',
    lineHeight: '1.55',
  },
  label: {
    fontFamily: 'body',
    fontSize: '14px',
    fontWeight: '600',
    lineHeight: '1.4',
    color: 'ink.900',
  },
  caption: {
    fontFamily: 'body',
    fontSize: '12px',
    fontWeight: '600',
    lineHeight: '1.4',
  },
};

const components = {
  Button: {
    baseStyle: {
      fontWeight: '700',
      borderRadius: 'xl',
      transition: 'background-color 160ms ease, border-color 160ms ease, color 160ms ease',
      _focusVisible: {
        boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.30)',
        outline: 'none',
      },
    },
    sizes: {
      xs: {
        h: '32px',
        fontSize: '12px',
        px: 3,
      },
      sm: {
        h: '40px',
        fontSize: '14px',
        px: 4,
      },
      md: {
        h: '48px',
        fontSize: '15px',
        px: 6,
      },
      lg: {
        h: '56px',
        fontSize: '16px',
        px: 8,
      },
    },
    defaultProps: {
      size: 'md',
    },
    variants: {
      primary: {
        bg: 'brand.600',
        color: 'white',
        border: '1.5px solid',
        borderColor: 'brand.600',
        boxShadow: 'none',
        _hover: {
          bg: 'brand.700',
          borderColor: 'brand.700',
          _disabled: {
            bg: 'brand.600',
            borderColor: 'brand.600',
            opacity: 0.6,
          },
        },
        _active: {
          bg: 'brand.800',
          borderColor: 'brand.800',
        },
      },
      secondary: {
        bg: 'ink.900',
        color: 'white',
        border: '1.5px solid',
        borderColor: 'ink.900',
        boxShadow: 'none',
        _hover: {
          bg: 'ink.800',
          borderColor: 'ink.800',
          _disabled: {
            bg: 'ink.900',
            opacity: 0.6,
          },
        },
        _active: {
          bg: 'ink.950',
        },
      },
      outline: {
        bg: 'white',
        color: 'ink.900',
        border: '1.5px solid',
        borderColor: 'ink.300',
        boxShadow: 'none',
        _hover: {
          bg: 'ink.50',
          borderColor: 'brand.600',
          color: 'brand.600',
          _disabled: {
            bg: 'white',
            opacity: 0.6,
          },
        },
        _active: {
          bg: 'brand.50',
          borderColor: 'brand.800',
          color: 'brand.800',
        },
      },
      outlineOnYellow: {
        bg: 'white',
        color: 'ink.900',
        border: '1.5px solid',
        borderColor: 'ink.900',
        boxShadow: 'none',
        _hover: {
          bg: 'sun.50',
          borderColor: 'brand.800',
          color: 'brand.800',
        },
        _active: {
          bg: 'brand.50',
        },
      },
      ghost: {
        bg: 'transparent',
        color: 'ink.900',
        _hover: {
          bg: 'rgba(17, 17, 17, 0.08)',
        },
        _active: {
          bg: 'rgba(17, 17, 17, 0.14)',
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
          h: '48px',
          bg: 'white',
          color: 'ink.900',
          borderColor: 'ink.300',
          borderWidth: '1.5px',
          borderRadius: 'xl',
          fontSize: '15px',
          _hover: { borderColor: 'ink.600' },
          _focus: {
            borderColor: 'brand.600',
            boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.20)',
          },
          _invalid: {
            borderColor: 'ink.900',
            bg: 'sun.50',
            boxShadow: '0 0 0 1px #111111',
          },
          _placeholder: { color: 'ink.600' },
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
          h: '48px',
          bg: 'white',
          color: 'ink.900',
          borderColor: 'ink.300',
          borderWidth: '1.5px',
          borderRadius: 'xl',
          fontSize: '15px',
          _hover: { borderColor: 'ink.600' },
          _focus: {
            borderColor: 'brand.600',
            boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.20)',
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
        color: 'ink.900',
        borderColor: 'ink.300',
        borderWidth: '1.5px',
        borderRadius: 'xl',
        fontSize: '15px',
        p: 4,
        _hover: { borderColor: 'ink.600' },
        _focus: {
          borderColor: 'brand.600',
          boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.20)',
        },
        _placeholder: { color: 'ink.600' },
      },
    },
  },
  FormLabel: {
    baseStyle: {
      fontSize: '14px',
      fontWeight: '600',
      color: 'ink.900',
      mb: 2,
    },
  },
  FormErrorMessage: {
    baseStyle: {
      text: {
        color: 'ink.900',
        bg: 'sun.100',
        border: '1px solid',
        borderColor: 'ink.900',
        borderRadius: 'lg',
        px: 2,
        py: 1,
        mt: 2,
        fontSize: '12px',
        fontWeight: '700',
      },
    },
  },
  Checkbox: {
    baseStyle: {
      control: {
        borderColor: 'ink.600',
        borderWidth: '1.5px',
        borderRadius: 'sm',
        _checked: {
          bg: 'brand.600',
          borderColor: 'brand.600',
          color: 'white',
          _hover: {
            bg: 'brand.700',
            borderColor: 'brand.700',
          },
        },
      },
    },
  },
  Heading: {
    baseStyle: {
      fontFamily: 'heading',
      color: 'ink.900',
      letterSpacing: '-0.025em',
      fontWeight: '800',
    },
  },
  Alert: {
    variants: {
      solid: ({ status }) => {
        if (status === 'error' || status === 'warning') {
          return {
            container: {
              bg: 'sun.400',
              color: 'ink.900',
              border: '1.5px solid',
              borderColor: 'ink.900',
              borderRadius: 'xl',
            },
            icon: { color: 'ink.900' },
          };
        }
        return {
          container: {
            bg: 'brand.600',
            color: 'white',
            border: '1.5px solid',
            borderColor: 'brand.800',
            borderRadius: 'xl',
          },
          icon: { color: 'white' },
        };
      },
    },
  },
};

const styles = {
  global: {
    'html, body': {
      bg: '#FFFFFF',
      color: 'ink.900',
      fontFamily: 'body',
      overflowX: 'hidden',
      fontSize: '16px',
      lineHeight: '1.6',
    },
  },
};

const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const theme = extendTheme({
  colors,
  semanticTokens,
  fonts,
  radii,
  shadows,
  textStyles,
  components,
  styles,
  config,
});

export default theme;
