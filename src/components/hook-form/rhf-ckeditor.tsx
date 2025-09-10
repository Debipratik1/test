'use client';

import 'ckeditor5/ckeditor5.css';

import React from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Bold,
  Link,
  List,
  Undo,
  Image,
  Italic,
  Mention,
  FontSize,
  Paragraph,
  Underline,
  Essentials,
  MediaEmbed,
  ImageUpload,
  ClassicEditor,
  Strikethrough,
  Base64UploadAdapter,
} from 'ckeditor5';

import Box from '@mui/material/Box';

export default function RichCKEditor({ name, label, helperText, ...other }: any) {
  const {
    control,
    formState: { isSubmitSuccessful },
  } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Box
          sx={{
            width: '100%',
            fontWeight: 400,
            '& .ck-toolbar': {
              background: '#F7F9FA !important',
              borderRadius: '0.625rem 0.625rem 0 0 !important',
            },
            '& .ck-editor__editable_inline ': {
              minHeight: '200px !important',
            },
            '& .ck-editor__editable': {
              maxHeight: 250,
              '&:not(.ck-focused)': {
                borderColor: (theme) =>
                  error
                    ? `${theme.palette.error.main} !important`
                    : `${theme.vars.palette.grey[50]} !important`,
              },
            },
            '& .ck-on': {
              color: (theme) => `${theme.palette.primary.main} !important`,
              background: (theme) => `${theme.palette.primary.lighter} !important`,
              border: (theme) => `1px solid ${theme.vars.palette.grey[50]} !important`,
            },
            '& .ck-focused': {
              border: (theme) => `1px solid ${theme.palette.primary.main} !important`,
              boxShadow: 'none !important',
            },
            '& .ck-powered-by': {
              display: 'none !important',
            },
            '& .ck-sticky-panel__content': {
              borderRadius: '0.625rem 0.625rem 0 0 !important',
              border: (theme) =>
                error
                  ? `1px solid ${theme.palette.error.main} !important`
                  : `1px solid ${theme.vars.palette.grey[50]} !important`,
              borderBottom: 'none !important',
            },
            '& .ck-content': {
              borderRadius: '0 0 0.625rem 0.625rem !important',
            },
            '& .ck-button:focus': {
              border: (theme) => `1px solid ${theme.palette.primary.main} !important`,
              boxShadow: 'none !important',
            },
          }}
        >
          <CKEditor
            editor={ClassicEditor}
            {...field}
            onChange={(_event, editor) => {
              const data = editor.getData();
              field.onChange(data);
            }}
            error={!!error}
            helperText={error?.message ?? helperText}
            value={field.value}
            {...other}
            config={{
              placeholder: label,
              initialData: field.value,
              uiColor: '#000000',
              toolbar: {
                items: [
                  'bold',
                  'italic',
                  'underline',
                  'strikethrough',
                  '|',
                  'fontSize',
                  '|',
                  'numberedList',
                  'bulletedList',
                  '|',
                  'link',
                  'imageUpload',
                  'mediaEmbed',
                ],
              },
              list: {
                properties: {
                    styles: true,
                    startIndex: true,
                    reversed: true
                }
            },
              fontFamily: {
                options: ['Plus Jakarta Sans'],
              },
              fontSize: {
                options: [10, 12, 14, 16, 18, 20, 24, 28, 32],
              },
              plugins: [
                Bold,
                Essentials,
                Italic,
                Mention,
                Paragraph,
                Undo,
                Link,
                List,
                Underline,
                Strikethrough,
                FontSize,
                Image,
                ImageUpload,
                MediaEmbed,
                Base64UploadAdapter,
              ],
              licenseKey: '<YOUR_LICENSE_KEY>',
              mention: {
                // Mention configuration
              },
              link: {
                decorators: {
                  additionalAttributes: {
                    allowed: ['target', 'rel'],
                  },
                },
                defaultProtocol: 'https://',
              },
              image: {
                toolbar: [
                  'imageStyle:inline',
                  'imageStyle:block',
                  'imageStyle:side',
                  '|',
                  'toggleImageCaption',
                  'imageTextAlternative',
                  '|',
                  'resizeImage',
                ],
                upload: {
                  types: ['jpeg', 'png', 'gif', 'bmp', 'webp', 'tiff'],
                },
              },
              simpleUpload: {
                uploadAdapter: (loader: { file: Promise<Blob> }) => ({
                  upload: () =>
                    new Promise((resolve, reject) => {
                      const reader = new FileReader();
                      loader.file.then((file: Blob) => {
                        reader.addEventListener('load', () => {
                          resolve({ default: reader.result });
                        });
                        reader.addEventListener('error', reject);
                        reader.readAsDataURL(file);
                      });
                    }),
                }),
              },
              mediaEmbed: {
                previewsInData: true,
                removeProviders: ['instagram', 'twitter', 'googleMaps', 'flickr', 'facebook'],
                providers: [
                  {
                    name: 'youtube',
                    url: [
                      /^(?:m\.)?youtube\.com\/watch\?v=([\w-]+)/,
                      /^(?:m\.)?youtube\.com\/v\/([\w-]+)/,
                      /^youtube\.com\/embed\/([\w-]+)/,
                      /^youtu\.be\/([\w-]+)/,
                    ],
                    html: (match) => {
                      const id = match[1];
                      return (
                        '<div style="position: relative; padding-bottom: 100%; height: 0; padding-bottom: 56.2493%;">' +
                        `<iframe src="https://www.youtube.com/embed/${id}" ` +
                        'style="position: absolute; width: 100%; height: 100%; top: 0; left: 0;" ' +
                        'frameborder="0" allow="autoplay; encrypted-media" allowfullscreen>' +
                        '</iframe>' +
                        '</div>'
                      );
                    },
                  },
                ],
              },
            }}
          />
        </Box>
      )}
    />
  );
}
