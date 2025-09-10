import {
  Box,
  Grid,
  List,
  Stack,
  Button,
  ListItem,
  Typography,
} from '@mui/material';
import { boolean } from 'zod';

type AboutTabProps = {
  venue: any;
};

export default function AboutTab({ venue }: AboutTabProps) {
  if (!venue) return null;

  const {
    about,
    landMark,
    amenities = [],
    addressLine1,
    addressLine2,
    city,
    state,
    country,
    category,
    capacity,
    eventCategories,
    termsAndConditions = [],
    basePrice,
    perPlatePrice,
    googleMapsLink,
    appleMapsLink,
    decors = [],
    fullDayAllowed = false,
    isInHouseDecorIncluded = false
  } = venue;




  return (
    <Box>
      <>
        {[
          { title: 'About', content: about },
          !venue?.parent && {
            title: 'Landmark',
            content: landMark,
          },
          {
            title: 'Amenities',
            desc: amenities.length > 0 ? (
              <Stack direction="row" flexWrap="wrap" spacing={1}>
                {amenities.map((a: any) => (
                  <Box
                    key={typeof a === 'string' ? a : a._id}
                    px={1.5}
                    py={0.5}
                    bgcolor="#ECE6DA"
                    borderRadius={1}
                    fontSize={13}
                  >
                    {typeof a === 'string' ? a : a.name}
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No amenities listed
              </Typography>
            ),
          },
          !venue?.parent && {
            title: 'Address',
            rows: [
              ['Address Line 1', addressLine1],
              ['Address Line 2', addressLine2],
              ['City', typeof city === 'string' ? city : city?.name],
              ['State', typeof state === 'string' ? state : state?.name],
              ['Country', typeof country === 'string' ? country : country?.name],
            ],
          },
          {
            title: 'Category & Others',
            rows: [
              ['Category', typeof category === 'string' ? category : category?.name],
              ['Decors', Array.isArray(decors) ? decors.map((d) => (typeof d === 'string' ? d : d?.name)).join(', ') : 'N/A'],
              ['Allowed for full-day booking?', fullDayAllowed ? 'Yes' : 'No'],
              ['Is the venue included in house Decor ?', isInHouseDecorIncluded ? 'Yes' : 'No'],
              ['Base Price', basePrice],
              ['Per Plate Price', perPlatePrice],


            ],
          },

          {
            title: 'Capacity',
            rows: [
              ['Minimum', capacity?.min ?? 'N/A'],
              ['Maximum', capacity?.max ?? 'N/A'],
            ],
          },
          {
            title: 'Event Categories',
            rows: [
              [
                'Accommodates',
                Array.isArray(eventCategories)
                  ? eventCategories.map((ec) => (typeof ec === 'string' ? ec : ec?.name)).join(', ')
                  : 'N/A',
              ],

            ],
          },
          {
            title: 'Terms & Conditions',
            desc:
              Array.isArray(termsAndConditions) &&
                termsAndConditions.filter((term) => term.trim() !== '').length > 0 ? (
                <List sx={{ pt: 1, pl: 2 }}>
                  {termsAndConditions
                    .filter((term) => term.trim() !== '')
                    .map((term: string, index: number) => (
                      <ListItem
                        key={index}
                        sx={{
                          display: 'list-item',
                          padding: 0,
                          fontSize: 13,
                          color: 'text.primary',
                          listStyleType: 'disc',
                        }}
                      >
                        {term}
                      </ListItem>
                    ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ pt: 1 }}>
                  No terms provided
                </Typography>
              ),
          },
        ].map((section) => (
          <Box key={section.title} pt={4}>
            <Typography variant="h6" fontWeight="bold" color="#161512" px={2}>
              {section.title}
            </Typography>

            {section.content && (
              <Typography color="#161512" px={2} pt={1}>
                {section.content}
              </Typography>
            )}

            {section.desc && (
              <Box px={2} pt={1}>
                {section.desc}
              </Box>
            )}

            {section.rows && (
              <Grid container spacing={2} px={2} pt={2}>
                {section.rows.map(([label, value]) => (
                  <Grid
                    key={label}
                    item
                    xs={12}
                    container
                    borderTop="1px solid #e3e1dd"
                    py={2}
                  >
                    <Grid item xs={3}>
                      <Typography fontSize={14} color="#81776a">
                        {label}
                      </Typography>
                    </Grid>
                    <Grid item xs={9}>
                      <Typography fontSize={14} color="#161512">
                        {value === 0 ? 0 : value || 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        ))}

        <Box pt={4}>
          <Typography variant="h6" fontWeight="bold" color="#161512" px={2}>
            Map Links
          </Typography>
          <Grid container spacing={2} px={2} pt={2}>
            {googleMapsLink && (
              <Grid item xs={12} sm={6}>
                <Typography fontSize={14} color="#81776a" mb={1}>
                  Google Maps
                </Typography>
                <a
                  href={googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button color="primary" variant="contained">
                    View Map
                  </Button>
                </a>
              </Grid>
            )}
            {appleMapsLink && (
              <Grid item xs={12} sm={6}>
                <Typography fontSize={14} color="#81776a" mb={1}>
                  Apple Maps
                </Typography>
                <a
                  href={appleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button color="primary" variant="contained">
                    View Map
                  </Button>
                </a>
              </Grid>
            )}
          </Grid>
        </Box>
      </>
    </Box>
  );
}
