import { useSnackbar } from 'notistack';
import React, { useRef, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';

import { LoadingButton } from '@mui/lab';
import { Box, Fab, Grid, Stack, Button, TextField, Typography, IconButton } from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { uploadService, questionService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import { RHFUpload } from 'src/components/hook-form';

import RichTextEditor from '../richtext-editor/RichTextEditor';


type Answer = {
  id: string;
  value: string;
};

type FillProps = {
  selectedQuestionType: string;
  answers: Answer[];
  handleAnswerChange: (id: string, field: string, value: string) => void;
  handleRemoveAnswer: (id: string) => void;
  handleAddAnswer: () => void;
  assessmentId: string;
  loadData: () => void;
  handleResetQuestionType: () => void;
};

const Fill = ({
  selectedQuestionType,
  answers,
  handleAnswerChange,
  handleRemoveAnswer,
  handleAddAnswer,
  assessmentId,
  loadData,
  handleResetQuestionType,
}: FillProps) => {
  const methods = useForm();
  const { control } = methods;
  const [questions, setQuestions] = useState<string>('');
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();
  const [hasError, setHasError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [media, setMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async () => {
    if (!questions.trim()) {
      enqueueSnackbar('Question cannot be blank', { variant: 'error' });
      return;
    }
    if (answers.length < 1) {
      enqueueSnackbar('Add answer before proceed', { variant: 'error' });
      return;
    }
    const hasBlankOption = answers.some((answer) => !answer.value.trim());
    if (hasBlankOption) {
      enqueueSnackbar('Answer should not be blank', { variant: 'error' });
      return;
    }
    setLoading(true);

    let questionMultiMediaPath = '';

    try {
      if (media) {
        const formData = new FormData();
        formData.append('file', media);
        formData.append('type', 'question');

        // console.log('Uploading file:', media);

        const response = await uploadService.createMultiPart(formData);

        if (response?.key) {
          questionMultiMediaPath = response.key;
        } else {
          enqueueSnackbar('File upload failed', { variant: 'error' });
          setLoading(false);
          return;
        }
      }
    } catch (error) {
      console.error('File upload error:', error);
      enqueueSnackbar('An error occurred while uploading the file', { variant: 'error' });
      setLoading(false);
      return;
    }

    const submissionData = {
      assessment: assessmentId,
      question: questions,
      questionMultiMediaPath: questionMultiMediaPath || null,
      type: selectedQuestionType,
      options: answers.map((answer) => ({
        option: answer.value,
        isCorrect: true,
      })),
    };

    try {
      await questionService.create(submissionData);
      enqueueSnackbar('Question added successfully', { variant: 'success' });
      loadData();
      setQuestions('');
      handleResetQuestionType();
    } catch (error) {
      handleError()(error);
    }
  };

  const onMediaSelect = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    const validVideoTypes = ['video/mp4', 'video/x-matroska', 'video/avi'];
    if (validImageTypes.includes(file.type)) {
      setMediaType('image');
    } else if (validVideoTypes.includes(file.type)) {
      setMediaType('video');
    } else {
      enqueueSnackbar('Unsupported file type. Please upload a valid image or video file.', { variant: 'error' });
      return;
    }
    setMedia(file);
    setMediaPreview(URL.createObjectURL(file));
  };

  const handleRemoveMedia = () => {
    setMedia(null);
    setMediaPreview(null);
    setMediaType(null);
  };

  const handleMediaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Upload Image/Video(Optional)</Typography>
        <FormProvider {...methods}>
          <form>
            <Stack spacing={2} alignItems="center">
              {!media ? (
                <RHFUpload
                  name="questionMultiMediaPath"
                  helperText="Upload PNG, JPG, JPEG, MP4, AVI, or MKV files"
                  multiple={false}
                  accept={{
                    'image/png': [],
                    'image/jpeg': [],
                    'image/jpg': [],
                    'video/mp4': [],
                    'video/x-matroska': [],
                    'video/avi': [],
                  }}
                  onDrop={onMediaSelect}
                />
              ) : (
                <Box position="relative" display="inline-block" alignItems="center" justifyContent="center">
                  {mediaType === 'image' ? (
                    <img
                      src={mediaPreview || ''}
                      alt="Preview"
                      onClick={handleMediaClick}
                      style={{
                        maxWidth: '500px',
                        maxHeight: '500px',
                        border: '1px solid #ccc',
                        borderRadius: '5px',
                        padding: '5px',
                        cursor: 'pointer',
                      }}
                    />
                  ) : (
                    <video
                      src={mediaPreview || ''}
                      controls
                      onClick={handleMediaClick}
                      style={{
                        maxWidth: '500px',
                        maxHeight: '500px',
                        border: '1px solid #ccc',
                        borderRadius: '5px',
                        padding: '5px',
                        cursor: 'pointer',
                      }}
                    />
                  )}
                  <IconButton
                    onClick={handleRemoveMedia}
                    color="error"
                    style={{
                      position: 'absolute',
                      top: '5px',
                      right: '5px',
                    }}
                  >
                    <Iconify icon="zondicons:close-solid" height="35px" width="35px" />
                  </IconButton>
                </Box>
              )}
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, video/mp4, video/x-matroska, video/avi"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={(e) => e.target.files && onMediaSelect(Array.from(e.target.files))}
              />
            </Stack>
          </form>
        </FormProvider>
        <Grid item xs={12}>
          <Typography sx={{ mb: 1, fontSize: '14px', pt: '16px' }}>Add your Question</Typography>
          <RichTextEditor
            value={questions}
            onChange={setQuestions}
            placeholder="Add your question"
            hasTermsDescriptionError={hasError}
            hasPolicyDescriptionError={hasError}
          />
        </Grid>
      </Grid>
      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Answers</Typography>
        {answers.map((answer, index) => (
          <Stack
            key={answer.id}
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{ marginBottom: '20px' }}
          >
            <TextField
              fullWidth
              placeholder={`Answer ${index + 1}`}
              variant="outlined"
              InputProps={{ sx: { height: '40px' } }}
              value={answer.value}
              onChange={(e) => handleAnswerChange(answer.id, 'value', e.target.value)}
            />
            <Fab
              color="error"
              sx={{ flex: 'none' }}
              size="small"
              onClick={() => handleRemoveAnswer(answer.id)}
            >
              <Iconify icon="ic:close" />
            </Fab>
          </Stack>
        ))}
      </Grid>
      <Grid item xs={12} paddingBottom="30px">
        <Stack
          direction="row"
          sx={{ gap: '1rem' }}
          alignItems="center"
          justifyContent="space-between"
        >
          <Button
            // sx={{ mt: 2 }}
            startIcon={<Iconify icon="ic:sharp-plus" />}
            variant="contained"
            color="secondary"
            onClick={handleAddAnswer}
          >
            Add Answer
          </Button>
          <LoadingButton
            variant="contained"
            color="secondary"
            onClick={handleSubmit}
            loading={loading}
          >
            {loading ? 'Uploading...' : 'Save'}
          </LoadingButton>
        </Stack>
      </Grid>
    </>
  );
};

export default Fill;
