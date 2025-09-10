import { Iconify } from 'src/components/iconify';

export function useNavBatchData(batchId: string) {
  const data = [
    {
      subheader: 'Batch Management',
      items: [
        {
          title: 'Back to Batches',
          path: '/batch',
          icon: <Iconify icon="material-symbols:arrow-back" />,
        },

        {
          title: 'Dashboard',
          path: `/batch/${batchId}`,
          icon: <Iconify icon="material-symbols:dashboard" />,
        },
        {
          title: 'Requests',
          path: `/batch/${batchId}/requests`,
          icon: <Iconify icon="material-symbols:format-list-bulleted" />,
        },
        {
          title: 'Attendees',
          path: `/batch/${batchId}/attendees`,
          icon: <Iconify icon="material-symbols:person" />,
        },
        {
          title: 'Assessments',
          path: `/batch/${batchId}/exams`,
          icon: <Iconify icon="material-symbols:assignment" />,
        },
        {
          title: 'Worksheets',
          path: `/batch/${batchId}/worksheets`,
          icon: <Iconify icon="healthicons:i-exam-multiple-choice" />,
        },
        {
          title: 'Travel Detail',
          path: `/batch/${batchId}/travel`,
          icon: <Iconify icon="iconamoon:location-duotone" />,
        },
        {
          title: 'Test Drive',
          path: `/batch/${batchId}/drive`,
          icon: <Iconify icon="mdi:car" />,
        },
        {
          title: 'Accommodation',
          path: `/batch/${batchId}/accommodation`,
          icon: <Iconify icon="material-symbols:home" />,
        },
        {
          title: 'File Upload',
          path: `/batch/${batchId}/file-upload`,
          icon: <Iconify icon="ic:round-upload" />,
        },
        {
          title: 'Learning Journey',
          path: `/batch/${batchId}/agenda`,
          icon: <Iconify icon="material-symbols:docs" />,
        },
        {
          title: 'Broadcast',
          path: `/batch/${batchId}/broadcast`,
          icon: <Iconify icon="icon-park-twotone:broadcast" />,
        },
        {
          title: 'Pickup Points',
          path: `/batch/${batchId}/pickup-points`,
          icon: <Iconify icon="material-symbols:directions-bus" />,
        },
       
      ],
    },
  ];

  return data;
}
