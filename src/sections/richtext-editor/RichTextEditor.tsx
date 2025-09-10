'use client';

import 'ckeditor5/ckeditor5.css';

import React from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import { Bold, Link, List, Undo, Image, Italic, Mention, FontSize, Paragraph, Underline, Essentials, MediaEmbed, ImageUpload, ClassicEditor, Strikethrough } from 'ckeditor5';

import Box from '@mui/material/Box';

import {uploadService} from "../../request";

interface RichTextEditorProps {
	value: string;
	placeholder?: string;
	onChange: (value: string) => void;
	hasTermsDescriptionError?: boolean;
	hasPolicyDescriptionError?: boolean;

	[key: string]: any;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
	value,
	placeholder,
	onChange,
	hasTermsDescriptionError,
	hasPolicyDescriptionError,
	...props
}) => {
	const customLinkValidator = (linkUrl: string) => {
		// Add your custom URL validation logic here
		const urlPattern = /^(https?:\/\/[^\s$.?#].[^\s]*)$/i;
		return urlPattern.test(linkUrl);
	};
	const hasError = hasTermsDescriptionError || hasPolicyDescriptionError;

  const uploadAdapter = (loader) => ({
      upload: () => new Promise((resolve, reject) => {

          loader.file.then(async (file: any) => {

            const imageFormData = new FormData();
            imageFormData.append('file', file);
            imageFormData.append('type', 'batch');
            const response = (await uploadService.createMultiPart(imageFormData)) as any;
            if (response?.key) {
              resolve({
                default: `${process.env.NEXT_PUBLIC_S3_URL}${response?.key}`
                // default: result.url, // Return the image URL
              });
              // imageUrl = response.key;
              // enqueueSnackbar('Image uploaded successfully', { variant: 'success' });
            }

            // data.append('file', file);
            //
            // // Replace with your image upload API endpoint
            // fetch('https://your-backend-api.com/upload', {
            //   method: 'POST',
            //   body: data,
            // })
            //   .then((response) => response.json())
            //   .then((result) => {
            //     resolve({
            //       default: result.url, // Return the image URL
            //     });
            //   })
            //   .catch((error) => {
            //     reject(error);
            //   });
          });
        }),
    });

  function customUploadAdapterPlugin(editor: any) {
    editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => uploadAdapter(loader);
  }

	return (
		<Box
			sx={{
				width: '100%',
				fontWeight: 400,
				'& .ck-toolbar': { background: '#F7F9FA !important', borderRadius: '0.625rem 0.625rem 0 0 !important' },
				'& .ck-editor__editable_inline ': {
					minHeight: '200px !important',
				},
				'& .ck-editor__editable': {
					maxHeight: 250,
					'&:not(.ck-focused)': {
						borderColor: (theme) =>
							hasError ? `${theme.palette.error.main} !important` : `${theme.vars.palette.grey[50]} !important`,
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
						hasError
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
				data={value}
				onChange={(event, editor) => {
					const data = editor.getData();
					onChange(data);
				}}
				config={{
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
					placeholder,
					fontFamily: {
						options: ['Plus Jakarta Sans'],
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
						// Base64UploadAdapter
            customUploadAdapterPlugin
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
						validate: (linkUrl: string) => (customLinkValidator(linkUrl) ? linkUrl : null),
					},
					...props,
				}}
			/>
		</Box>
	);
};

export default RichTextEditor;
