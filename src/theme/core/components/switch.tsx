import type {Theme, Components} from '@mui/material/styles';

import {switchClasses} from '@mui/material/Switch';

import {varAlpha, stylesMode} from '../../styles';

// ----------------------------------------------------------------------

const MuiSwitch: Components<Theme>['MuiSwitch'] = {
  /** **************************************
   * STYLE
   *************************************** */
  styleOverrides: {
    root: {alignItems: 'center'},
    switchBase: ({ownerState, theme}) => ({
      top: 'unset',
      transform: 'translateX(6px)',
      [`&.${switchClasses.checked}`]: {
        [`& .${switchClasses.thumb}`]: {
          ...(ownerState.color === 'default' && {
            [stylesMode.dark]: {color: theme.vars.palette.grey[800]},
          }),
        },
        [`&+.${switchClasses.track}`]: {
          opacity: 1,
          ...(ownerState.color === 'default' && {
            backgroundColor: theme.vars.palette.text.primary,
          }),
        },
      },
      [`&.${switchClasses.disabled}`]: {
        [`& .${switchClasses.thumb}`]: {opacity: 1, [stylesMode.dark]: {opacity: 0.48}},
        [`&+.${switchClasses.track}`]: {opacity: 0.48},
      },
    }),
    track: ({theme}) => ({
      opacity: 1,
      borderRadius: 14,
      backgroundColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.48),
    }),
    thumb: ({theme}) => ({color: theme.vars.palette.common.white}),
    sizeMedium: {
      width: 70,
      [`& .${switchClasses.track}`]: {height: 24},
      [`& .${switchClasses.thumb}`]: {width: 18, height: 18},
      [`& .MuiSwitch-switchBase`]: {
        [`&.Mui-checked`]: {
          transform: 'translateX(28px)'
        }
      }
    },
    sizeSmall: {
      width: 50,
      [`& .${switchClasses.track}`]: {height: 20},
      [`& .${switchClasses.thumb}`]: {width: 14, height: 14},
      [`& .MuiSwitch-switchBase`]: {
        [`&.Mui-checked`]: {
          transform: 'translateX(22px)'
        }
      }
    },
  },
};

// ----------------------------------------------------------------------

export const switches = {MuiSwitch};
