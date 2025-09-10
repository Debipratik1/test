import { useSnackbar } from 'notistack';
import React, { useRef, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';

import { LoadingButton } from '@mui/lab';
import { Fab, Box, Grid, Stack, Select, Button, MenuItem, TextField, Typography, InputLabel, IconButton, FormControl } from '@mui/material';

import { uploadService, questionService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import { RHFUpload } from 'src/components/hook-form';

import RichTextEditor from '../richtext-editor/RichTextEditor';

interface Answer {
  id: number;
  value: string;
  answer: 'Correct' | 'Incorrect';
}

interface McqgmProps {
  selectedQuestionType: string;
  answers: Answer[];
  handleAnswerChange: (id: number, field: keyof Answer, value: string) => void;
  handleRemoveAnswer: (id: number) => void;
  handleAddAnswer: () => void;
  assessmentId: string;
  loadData: () => void;
  handleResetQuestionType: () => void;
}

const DragAndDrop: React.FC<McqgmProps> = ({
  selectedQuestionType,
  answers,
  handleAnswerChange,
  handleRemoveAnswer,
  handleAddAnswer,
  assessmentId,
  loadData,
  handleResetQuestionType,
}) => {
  const [questions, setQuestions] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const [hasError, setHasError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const methods = useForm();
  const { control } = methods;
  const [loading, setLoading] = useState(false);
  const [media, setMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);

  const handleSubmit = async () => {
    if (!questions.trim()) {
      enqueueSnackbar('Question cannot be blank', { variant: 'error' });
      return;
    }
    const correctAnswers = answers.filter((answer) => answer.answer === 'Correct');
    if (correctAnswers.length === 0) {
      enqueueSnackbar('At least one answer must be correct', { variant: 'error' });
      return;
    }
    if (answers.length < 2) {
      enqueueSnackbar('Add more options as it is a Drag & Drop question', { variant: 'error' });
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

        const response = await uploadService.createMultiPart(formData);

        if (response?.key) {
          questionMultiMediaPath = response.key;
        } else {
          enqueueSnackbar('File upload failed', { variant: 'error' });
          return;
        }
      }

      const submissionData = {
        assessment: assessmentId,
        question: questions,
        type: selectedQuestionType,
        questionMultiMediaPath: questionMultiMediaPath || null,
        options: answers.map((answer) => ({
          option: answer.value,
          isCorrect: answer.answer === 'Correct',
        })),
        answers: correctAnswers.map((answer) => answer.value),
      };

      await questionService.create(submissionData);
      enqueueSnackbar('Question added successfully', { variant: 'success' });
      loadData();
      setQuestions('');
      handleResetQuestionType();
    } catch (error) {
      enqueueSnackbar('An error occurred while adding the question', { variant: 'error' });
    } finally {
      setLoading(false);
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
        <Typography sx={{ mb: 1, fontSize: '14px' }} variant="body1">
          Options
        </Typography>

        {answers.map((answer, index) => (
          <Stack key={answer.id} direction="row" spacing={2} alignItems="center" sx={{ marginBottom: '20px' }}>
            <TextField
              fullWidth
              placeholder={`Option ${index + 1}`}
              variant="outlined"
              InputProps={{ sx: { height: '40px' } }}
              value={answer.value}
              onChange={(e) => handleAnswerChange(answer.id, 'value', e.target.value)}
            />
           <FormControl size="small" sx={{ width: '150px' }}>
                <InputLabel>Answer</InputLabel>
                <Select
                  value={answer.answer}
                  label="Answer"
                  sx={{ height: '40px', display: 'flex', alignItems: 'center' }}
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
        <Stack
          direction="row"
          sx={{ gap: '1rem' }}
          alignItems="center"
          justifyContent="space-between"
        >
          <Button
            startIcon={<Iconify icon="ic:sharp-plus" />}
            variant="contained"
            color="secondary"
            onClick={handleAddAnswer}
          >
            Add Options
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

export default DragAndDrop;
