import type { SxProps } from '@mui/system';
import type { Theme } from '@mui/material/styles';

import { useEffect } from 'react';

// import EmptyContent from '../empty-content';
import { Box } from '@mui/material';
import Card from '@mui/material/Card';
// import Scrollbar from '../scrollbar/scrollbar';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import MenuItem from '@mui/material/MenuItem';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import TableContainer from '@mui/material/TableContainer';

import { Iconify } from '../iconify';
import { Scrollbar } from '../scrollbar';
import { EmptyContent } from '../empty-content';
// import Iconify from '../iconify';
import usePopover from '../custom-popover/use-popover';
import CustomPopover from '../custom-popover/custom-popover';
// import {usePopover, CustomPopover} from '../custom-popover';
import {
  useTable,
  emptyRows,
  TableEmptyRows,
  TableHeadCustom,
  TablePaginationCustom,
} from './index';

const RowActions = ({
  actions,
  row,
  renderActionComponent,
}: {
  actions: RowAction<any>[];
  row: any;
  renderActionComponent: (data: any) => JSX.Element;
}) => {
  const popover = usePopover();

  return (
    <TableCell align="right" sx={{ px: 1, whiteSpace: 'nowrap' }}>
      {renderActionComponent ? renderActionComponent(row) : null}

      {Boolean(actions?.length) && (
        <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
      )}

      <CustomPopover
        open={popover.open}
        onClose={popover.onClose}
        arrow="right-top"
        sx={{ minWidth: 140 }}
      >
        {actions.map((eachAction, index) => (
          <MenuItem
            key={index}
            onClick={() => {
              eachAction.onClick?.(row);
              popover.onClose();
            }}
            sx={eachAction.sx}
            disabled={
              typeof eachAction.disabled === 'function'
                ? eachAction.disabled(row)
                : eachAction.disabled
            }
          >
            {eachAction.icon}
            {typeof eachAction.label === 'function' ? eachAction.label(row) : eachAction.label}
          </MenuItem>
        ))}
      </CustomPopover>
    </TableCell>
  );
};

type Column<T, A = string> = {
  key: A;
  label: string;
  width?: number;
  align?: 'left' | 'right' | 'center';
  renderCell?: (value: T, key: A) => JSX.Element | string | number;
};

type RowAction<T> = {
  label: string | ((data: T) => string);
  icon?: string | JSX.Element;
  onClick?: (data: T) => void;
  sx?: SxProps<Theme>;
  disabled?: boolean | ((data: T) => boolean);
};

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  total?: number;
  loading?: boolean;
  onPaginate?: (page: number, rowsPerPage: number) => void;
  actions?: RowAction<T>[] | ((data: T) => RowAction<T>[]);
  renderActionComponent?: (data: T) => JSX.Element;
  toolbar?: JSX.Element;
  noDataMessage?: string;
  stickyHeader?: boolean;
  
}

interface NoDataTableProps {
  notFound: boolean;
  sx?: SxProps<Theme>;
  title?: string;
}

const TableNoData = ({ notFound, sx, title = 'No Data' }: NoDataTableProps) => (
  <TableRow>
    {notFound ? (
      <TableCell colSpan={12}>
        <EmptyContent
          filled
          title={title}
          sx={{
            py: 10,
            ...sx,
          }}
        />
      </TableCell>
    ) : (
      <TableCell colSpan={12} sx={{ p: 0 }} />
    )}
  </TableRow>
);

const DataTable = ({
  columns,
  rows,
  total,
  loading,
  onPaginate,
  actions,
  renderActionComponent,
  toolbar,
  noDataMessage = 'No data found',
  stickyHeader = false,
}: DataTableProps<any>) => {
  const table = useTable();

  useEffect(() => {
    onPaginate?.(table.page, table.rowsPerPage);
  }, [table.rowsPerPage, table.page]);

  const getActionsList = (eachRow: any) =>
    (typeof actions === 'function' ? actions(eachRow) : actions) || [];

  return (
    <>
      <Card>
      {toolbar}
      <Box sx={{ overflowX: 'auto', display: 'flex', flexDirection: 'column', height: 'auto' }}>
        <TableContainer sx={{ position: 'relative', minWidth: 'auto', maxHeight: 'none' }}>
          <Scrollbar>
            <Table
              size={table.dense ? 'small' : 'medium'}
              sx={{ minWidth: 'auto' }}
              stickyHeader={stickyHeader}
            >
              <TableHeadCustom
                headLabel={[
                  ...columns.map((each) => ({
                    id: each.key,
                    label: each.label,
                    minWidth: each.width,
                    align: each.align,
                  })),
                  actions ? { id: '', width: 88 } : null,
                ].filter(Boolean)}
              />

              <TableBody>
                {rows?.length > 0 ? (
                  rows.map((eachRow, index) => (
                    <TableRow hover key={eachRow._id || eachRow.id}>
                      {columns.map((eachColumn) => (
                        <TableCell
                          key={`${eachColumn.key}-${eachRow._id}` || eachRow.id}
                          align={eachColumn.align || 'left'}
                        >
                          {eachColumn.key === 'slNo'
                            ? table.page * table.rowsPerPage + 1 + index
                            : eachColumn.renderCell
                              ? eachColumn.renderCell(eachRow, eachColumn.key)
                              : eachRow[eachColumn.key]}
                        </TableCell>
                      ))}
                      {/* {console.log(":::actions", actions)} */}
                      {Boolean(actions || renderActionComponent) && (
                        <RowActions
                          actions={getActionsList(eachRow)}
                          row={eachRow}
                          renderActionComponent={renderActionComponent}
                        />
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableNoData
                    notFound={!loading && !total}
                    title={noDataMessage}
                    sx={{ py: 10 }}
                  />
                )}
                {total === 0 && (
                  <TableEmptyRows
                    emptyRows={emptyRows(table.page, table.rowsPerPage, total || 0)}
                  />
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </TableContainer>
      </Box>
      {onPaginate && (
        <TablePaginationCustom
          count={total || 0}
          page={table.page}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      )}
    </Card>
    </>
  
  );
};

export default DataTable;
