import { useSnackbar } from 'notistack';
import React, { useRef, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';

import { LoadingButton } from '@mui/lab';
import { Box, Fab, Grid, Stack, Button, Select, MenuItem, Typography, IconButton, InputLabel, FormControl } from '@mui/material';

import { uploadService, questionService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import { RHFUpload } from 'src/components/hook-form';

import RichTextEditor from '../richtext-editor/RichTextEditor';

interface Answer {
  id: string;
  value: string;
  answer: 'Correct' | 'Wrong';
}

interface MCQFormProps {
  selectedQuestionType: string;
  answers: Answer[];
  handleAnswerChange: (id: string, field: string, value: string) => void;
  handleRemoveAnswer: (id: string) => void;
  handleAddAnswer: () => void;
  assessmentId: string;
  loadData: () => void;
  handleResetQuestionType: () => void;
}

const MCQForm: React.FC<MCQFormProps> = ({
  selectedQuestionType,
  answers,
  handleAnswerChange,
  handleRemoveAnswer,
  handleAddAnswer,
  assessmentId,
  loadData,
  handleResetQuestionType,
}) => {
  const methods = useForm();
  const { control, handleSubmit } = methods;
  const [loading, setLoading] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [media, setMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);

  const onSubmit = async () => {
    if (!questionText.trim()) {
      enqueueSnackbar('Question should not be blank', { variant: 'error' });
      return;
    }

    const correctAnswers = answers.filter((answer) => answer.answer === 'Correct');
    if (correctAnswers.length === 0) {
      enqueueSnackbar('One option should be correct', { variant: 'error' });
      return;
    }

    if (answers.length < 2) {
      enqueueSnackbar('Add extra option as it is MCQ', { variant: 'error' });
      return;
    }

    const hasBlankOption = answers.some((answer) => !answer.value.trim());
    if (hasBlankOption) {
      enqueueSnackbar('Options should not be blank', { variant: 'error' });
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
      question: questionText.trim(),
      questionMultiMediaPath: questionMultiMediaPath || null,
      type: selectedQuestionType,
      options: answers.map((answer) => ({
        option: answer.value.trim(),
        isCorrect: answer.answer === 'Correct',
      })),
      answers: correctAnswers.map((answer) => answer.value),
    };

    try {
      await questionService.create(submissionData);
      enqueueSnackbar('Question added successfully', { variant: 'success' });
      setQuestionText('');
      setMedia(null);
      setMediaPreview(null);
      loadData();
      handleResetQuestionType();
    } catch (error) {
      console.error('Error saving question:', error);
      enqueueSnackbar('An error occurred while saving the question', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };
  const [hasError, setHasError] = useState<boolean>(false);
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
      <Grid item xs={12} md={12} sm={12}>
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
      </Grid>

      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Add your Question</Typography>
        <RichTextEditor
          value={questionText}
          onChange={(value) => setQuestionText(value)}
          placeholder="Add your question"
        />
      </Grid>

      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Options</Typography>
        {answers.map((answer, index) => (
          <Stack key={answer.id} direction="row" spacing={2} alignItems="center" sx={{ marginBottom: '20px' }}>
             <RichTextEditor
              value={answer.value}
              onChange={(content) => handleAnswerChange(answer.id, 'value', content)}
              placeholder={`Option ${index + 1}`}
              hasTermsDescriptionError={hasError}
              hasPolicyDescriptionError={hasError}
            />
            <FormControl size="small" sx={{ width: '150px' }}>
              <InputLabel>Answer</InputLabel>
              <Select
                value={answer.answer}
                onChange={(e) => handleAnswerChange(answer.id, 'answer', e.target.value)}
              >
                <MenuItem value="Correct">Correct</MenuItem>
                <MenuItem value="Wrong">Wrong</MenuItem>
              </Select>
            </FormControl>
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
        <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center">
          <Button variant="contained" color="secondary" onClick={handleAddAnswer}>
            Add Option
          </Button>
          <LoadingButton
            variant="contained"
            color="secondary"
            onClick={onSubmit}
            loading={loading}
          >
            {loading ? 'Uploading...' : 'Save'}
          </LoadingButton>
        </Stack>
      </Grid>
    </>
  );
};

export default MCQForm;
