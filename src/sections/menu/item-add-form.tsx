'use client';

import { useSnackbar } from 'notistack';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useDrag, useDrop, DndProvider } from 'react-dnd';
import {
  Box,
  Grid,
  Button,
  Switch,
  Typography,
  FormControlLabel,
  IconButton,
} from '@mui/material';
import useHandleError from 'src/hooks/useHandleError';
import config from 'src/lib';
import { useUser } from 'src/contexts/user-context';
import { menuService, menuItemService } from 'src/request';
import { Skeleton } from '@mui/material';
import { Iconify } from 'src/components/iconify';

type MenuItem = {
  _id: string;
  name: string;
  price: number;
  image: string;
  mandatory?: boolean;
};

const ItemTypes = {
  MENU_ITEM: 'menuItem',
};

function DraggableItem({ item }: { item: MenuItem }) {
  const [, drag] = useDrag(() => ({
    type: ItemTypes.MENU_ITEM,
    item,
  }));

  return (
    <Box
      ref={drag}
      display="flex"
      gap={2}
      p={2}
      sx={{
        bgcolor: 'secondary.main',
        minHeight: 72,
        cursor: 'grab',
        borderRadius: 1,
        mb: 1,
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: 2,
          backgroundImage: `url(${config?.cdnUrl}${item.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          flexShrink: 0,
        }}
      />
      <Box>
        <Typography fontWeight={500}>{item.name}</Typography>
        <Typography color="#974e52">₹{item.price}</Typography>
      </Box>
    </Box>
  );
}

function DropArea({
  items,
  onDrop,
  onMandatoryToggle,
  onSave,
  onRemoveItem,
}: {
  items: MenuItem[];
  onDrop: (item: MenuItem) => void;
  onRemoveItem: (itemId: string) => void;
  onMandatoryToggle: (index: number, mandatory: boolean) => void;
  onSave: () => void;
}) {

  const [{ isOver }, drop] = useDrop<MenuItem, void, { isOver: boolean }>(
    () => ({
      accept: ItemTypes.MENU_ITEM,
      drop: (item) => onDrop(item),
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    [onDrop]
  );




  return (
    <Box
      ref={drop}
      p={4}
      border="2px dashed"
      borderColor="primary.main"
      borderRadius={2}
      textAlign="center"
      sx={{
        bgcolor: isOver ? '#fbeff0' : '#fff',
        minHeight: 300,
        transition: '0.2s',
      }}
    >
      {items.length === 0 ? (
        <>
          <Typography variant="h6" fontWeight="bold">
            Drag and drop items here
          </Typography>
          <Typography variant="body2">
            Your menu is currently empty. Drag items from the right to add them.
          </Typography>
        </>
      )
        : (
          items.map((item, index) => (
            <Box
              key={item._id}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              p={2}
              borderBottom="1px solid #eee"
            >
              <Box display="flex" alignItems="center" gap={2}>
                <Typography>{item.name}</Typography>
                <Typography>₹{item.price}</Typography>
              </Box>

              <Box display="flex" alignItems="center" gap={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!item.mandatory}
                      onChange={(e) => onMandatoryToggle(index, e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Mandatory"
                  labelPlacement="start"
                />
                <IconButton
                  aria-label="remove"
                  onClick={() => onRemoveItem(item._id)}
                  size="small"
                  sx={{ color: 'error.main' }}
                >
                  <Iconify icon="mingcute:delete-fill" />
                </IconButton>
              </Box>
            </Box>
          ))

        )


      }

      <Box mt={4}>
        <Button
          variant="contained"
          color="secondary"
          sx={{ borderRadius: 999 }}
          onClick={onSave}
        >
          Save Menu
        </Button>
      </Box>
    </Box>
  );
}

export default function ItemAddPage() {
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();
  const { user } = useUser();
  const vendorId = user?.vendor?._id;
  const { menuId } = useParams();
  const router = useRouter();

  const [loadingMenu, setLoadingMenu] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);

  const [menu, setMenu] = useState<any>();
  const [selectedItems, setSelectedItems] = useState<MenuItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const loaderRef = useRef(null);

  const LIMIT = 9;

  useEffect(() => {
    const fetchMenuDetails = async () => {
      try {
        if (menuId) {
          const menuData = await menuService.get(menuId, {
            $populate: { path: 'items.item' }
          });
          setMenu(menuData);

          const preselectedItems = (menuData?.items || [])
            .map((entry: any) => {
              const item = typeof entry.item === 'string' ? null : entry.item;
              if (!item) return null;
              return {
                _id: item._id,
                name: item.name,
                price: item.price,
                image: item.image,
                mandatory: entry.mandatory || false,
              };
            })
            .filter(Boolean);

          setSelectedItems(preselectedItems);
        }
      } catch (error) {
        handleError()(error);
      } finally {
        setLoadingMenu(false);
      }
    };

    fetchMenuDetails();
  }, [menuId]);

  const loadMenuItem = async (pageNumber = 0) => {
    if (!vendorId) return;

    setLoadingItems(true);
    const query = {
      $limit: LIMIT,
      $skip: pageNumber * LIMIT,
      $sort: { createdAt: -1 },
      vendor: vendorId,
    };

    try {
      const res = await menuItemService.find(query);
      if (res.data.length < LIMIT) {
        setHasMore(false);
      }
      setMenuItems((prev) => [...prev, ...res.data]);
    } catch (error) {
      handleError()(error);
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    if (!vendorId) return;
    setMenuItems([]);
    setPage(0);
    setHasMore(true);
    loadMenuItem(0);
  }, [vendorId]);


  useEffect(() => {
    loadMenuItem(page);
  }, [page]);

  useEffect(() => {
    if (!hasMore || loadingItems) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1 }
    );

    const currentLoader = loaderRef.current;
    if (currentLoader) observer.observe(currentLoader);

    return () => {
      if (currentLoader) observer.unobserve(currentLoader);
    };
  }, [hasMore, loadingItems]);

  const handleDrop = (item: MenuItem) => {
    const alreadyExists = selectedItems.some((i) => i._id === item._id);
    if (!alreadyExists) {
      setSelectedItems((prev) => [...prev, { ...item, mandatory: false }]);
    }
  };

  const onMandatoryToggle = (index: number, mandatory: boolean) => {
    setSelectedItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, mandatory } : item
      )
    );
  };

  const handleSaveMenu = async () => {
    const selectedPayload = selectedItems.map((item) => ({
      item: item._id,
      mandatory: item.mandatory,
    }));

    const existingItems = menu?.items || [];
    const selectedIds = selectedItems.map((item) => item._id);
    const filteredExistingItems = existingItems.filter((existing: any) => {
      const existingId =
        typeof existing.item === 'string' ? existing.item : existing.item?._id;
      return !selectedIds.includes(existingId);
    });

    const mergedItems = [...filteredExistingItems, ...selectedPayload];
    const payload = { items: mergedItems };

    try {
      await menuService.patch(menuId, payload);
      enqueueSnackbar('Menu updated successfully', { variant: 'success' });
      router.push(`/manage/menu/${menuId}`);
    } catch (error) {
      handleError()(error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    const removedItem = selectedItems.find((item) => item._id === itemId);
    const updatedItems = selectedItems.filter((item) => item._id !== itemId);
    const selectedPayload = updatedItems.map((item) => ({
      item: item._id,
      mandatory: item.mandatory,
    }));

    try {
      await menuService.patch(menuId, { items: selectedPayload });
      setSelectedItems(updatedItems);
      setMenu((prev: any) => ({
        ...prev,
        items: selectedPayload,
      }));
      if (removedItem) {
        setMenuItems((prev) => [...prev, removedItem]);
      }

      enqueueSnackbar('Item removed from menu', { variant: 'error' });
    } catch (error) {
      handleError()(error);
    }
  };


  const existingItemIds = selectedItems.map((item) => item._id);
  const availableItems = menuItems.filter((item) => !existingItemIds.includes(item._id));


  return (
    <DndProvider backend={HTML5Backend}>
      <Box sx={{ mx: 5 }}>
        <Typography variant="h4" fontWeight={700}>
          Add items to {menu?.name}
        </Typography>
        <Typography
          variant="body1"
          color="grey"
          maxWidth={650}
          textAlign="left"
          mt={1}
        >
          Build your menu step by step by selecting and adding items.
        </Typography>
      </Box>

      <Box minHeight="100vh" py={5} px={2}>
        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Menu Preview
            </Typography>

            {loadingMenu ? (
              [...Array(3)].map((_, i) => (
                <Skeleton key={i} variant="rectangular" height={100} sx={{ mb: 2, borderRadius: 1 }} />
              ))
            ) : (
              <DropArea
                items={selectedItems}
                onDrop={handleDrop}
                onMandatoryToggle={onMandatoryToggle}
                onSave={handleSaveMenu}
                onRemoveItem={handleRemoveItem}
              />
            )}
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Available Items
            </Typography>

            <Box
              sx={{
                maxHeight: 9 * 80,
                overflowY: 'auto',
                pr: 1,
              }}
            >
              {loadingMenu && availableItems.length === 0 ? (
                [...Array(3)].map((_, i) => (
                  <Skeleton
                    key={i}
                    variant="rectangular"
                    height={72}
                    sx={{ mb: 2, borderRadius: 1 }}
                  />
                ))
              ) : availableItems.length > 0 ? (
                [...new Map(availableItems.map(item => [item._id, item])).values()].map((item) => (
                  <DraggableItem key={item._id} item={item} />
                ))
              ) : (
                <Typography color="text.secondary">
                  All items already added to menu
                </Typography>
              )}

              {hasMore && (
                <Box ref={loaderRef} sx={{ height: 40, textAlign: 'center', py: 1 }}>
                  <Skeleton height={30} width="60%" sx={{ mx: 'auto' }} />
                </Box>
              )}


              {hasMore && (
                <Box ref={loaderRef} sx={{ height: 40, textAlign: 'center', py: 1 }}>
                  <Skeleton height={30} width="60%" sx={{ mx: 'auto' }} />
                </Box>
              )}
            </Box>
          </Grid>
        </Grid>
      </Box>
    </DndProvider>
  );
}
