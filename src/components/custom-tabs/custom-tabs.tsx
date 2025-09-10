import type {TabsProps} from '@mui/material/Tabs';
import type {Theme, SxProps} from '@mui/material/styles';

import NoSsr from '@mui/material/NoSsr';
import {tabClasses} from '@mui/material/Tab';
import Tabs, {tabsClasses} from '@mui/material/Tabs';

import {stylesMode} from 'src/theme/styles';

// ----------------------------------------------------------------------

export type CustomTabsProps = TabsProps & {
  slotProps?: TabsProps['slotProps'] & {
    scroller?: SxProps<Theme>;
    indicator?: SxProps<Theme>;
    tab?: SxProps<Theme>;
    selected?: SxProps<Theme>;
    scrollButtons?: SxProps<Theme>;
    flexContainer?: SxProps<Theme>;
  };
};

export function CustomTabs({children, slotProps, sx, ...other}: CustomTabsProps) {
  return (
    <Tabs
      sx={{
        gap: {sm: 0},
        minHeight: 36,
        flexShrink: 0,
        alignItems: 'center',
        [`& .${tabsClasses.scroller}`]: {
          p: 1,
          ...slotProps?.scroller,
        },
        [`& .${tabsClasses.flexContainer}`]: {
          gap: 1,
          ...slotProps?.flexContainer,
        },
        [`& .${tabsClasses.scrollButtons}`]: {
          borderRadius: 1,
          minHeight: 'inherit',
          ...slotProps?.scrollButtons,
        },
        [`& .${tabsClasses.indicator}`]: {
          py: 1,
          height: 1,
          bgcolor: 'transparent',
          '& > span': {
            width: 1,
            height: 1,
            display: 'block',
            bgcolor: 'primary.lighter',
            border: (theme) => `1px solid ${theme.vars.palette.primary.main}`,
            borderRadius: '1rem',
            [stylesMode.dark]: {bgcolor: 'grey.900'},
            ...slotProps?.indicator,
          },
        },
        [`& .${tabClasses.root}`]: {
          py: '0.375rem',
          px: '1rem',
          zIndex: 1,
          minHeight: 'auto',
          ...slotProps?.tab,
          [`&.${tabClasses.selected}`]: {
            ...slotProps?.selected,
            color: 'primary.main',
          },
        },
        ...sx,
      }}
      {...other}
      TabIndicatorProps={{
        children: (
          <NoSsr>
            <span/>
          </NoSsr>
        ),
      }}
    >
      {children}
    </Tabs>
  );
}
