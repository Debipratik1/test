import { useSnackbar } from 'notistack';
import React, { useRef, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';

import { LoadingButton } from '@mui/lab';
import {
  Box,
  Grid,
  Stack,
  Radio,
  Typography,
  IconButton,
  FormControl,
  FormControlLabel,
} from '@mui/material';

import { uploadService, questionService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import { RHFUpload } from 'src/components/hook-form';

import RichTextEditor from '../richtext-editor/RichTextEditor';

type TrueFalseAnswerProps = {
  selectedAnswer: boolean | null;
  onChange: (value: boolean) => void;
  assessmentId: string;
  loadData: () => void;
  handleResetQuestionType: () => void;
  selectedQuestionType: string;
};

const TrueFalseAnswer: React.FC<TrueFalseAnswerProps> = ({
  selectedAnswer,
  onChange,
  assessmentId,
  loadData,
  handleResetQuestionType,
  selectedQuestionType,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm();
  const { control } = methods;
  const [questions, setQuestions] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [media, setMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async () => {
    if (!questions.trim()) {
      enqueueSnackbar('Question should not be blank', { variant: 'error' });
      return;
    }
    if (selectedAnswer !== true && selectedAnswer !== false) {
      enqueueSnackbar('Select answer True/False before proceed', { variant: 'error' });
      return;
    }

    setLoading(true);
    let questionMultiMediaPath = '';

    if (media) {
      const formData = new FormData();
      formData.append('file', media);
      formData.append('type', 'question');

      try {
        const response = await uploadService.createMultiPart(formData);
        if (response?.key) {
          questionMultiMediaPath = response.key;
        } else {
          enqueueSnackbar('File upload failed', { variant: 'error' });
          setLoading(false);
          return;
        }
      } catch (error) {
        setLoading(false);
        enqueueSnackbar('An error occurred while uploading the file', { variant: 'error' });
        return;
      }
    }

    const submissionData = {
      assessment: assessmentId,
      question: questions,
      type: selectedQuestionType,
      correctAnswer: selectedAnswer,
      questionMultiMediaPath: questionMultiMediaPath || null,
    };

    try {
      await questionService.create(submissionData);
      enqueueSnackbar('Question added successfully', { variant: 'success' });
      loadData();
      handleResetQuestionType();
    } catch (error) {
      setLoading(false);
      enqueueSnackbar('An error occurred while saving the question', { variant: 'error' });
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
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Upload Image/Video (Optional)</Typography>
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
                <Box position="relative" display="inline-block">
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
      </Grid>

      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Add your Question</Typography>
        <RichTextEditor
          value={questions}
          onChange={setQuestions}
          placeholder="Enter Question..."
          hasTermsDescriptionError={hasError}
        />
      </Grid>

      <Grid item xs={12} ml="2px">
        <Typography sx={{ mb: 1 }} variant="body1">Answer</Typography>
        <Box display="flex" alignItems="center">
          <FormControl>
            <FormControlLabel
              value="True"
              control={<Radio checked={selectedAnswer === true} onChange={() => onChange(true)} />}
              label={<Typography variant="body1">True</Typography>}
            />
          </FormControl>
          <FormControl>
            <FormControlLabel
              value="False"
              control={<Radio checked={selectedAnswer === false} onChange={() => onChange(false)} />}
              label={<Typography variant="body1">False</Typography>}
            />
          </FormControl>
        </Box>
      </Grid>

      <Grid item xs={12} paddingBottom="30px">
        <Stack direction="row" sx={{ gap: '1rem' }} alignItems="center" justifyContent="flex-end">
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

export default TrueFalseAnswer;
