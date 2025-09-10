import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import React, { useRef, useState } from 'react';

import { Grid, Stack, Button, Rating, TextField, Typography } from '@mui/material';

import { questionService } from 'src/request';


type RateProps = {
  selectedQuestionType: string;
  assessmentId: string;
  loadData: () => void;
  handleResetQuestionType: () => void;
};

const Rate = ({ selectedQuestionType, assessmentId, loadData, handleResetQuestionType }: RateProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const [questions, setQuestions] = useState<string>('');
  const [rating, setRating] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const methods = useForm();
  const { control } = methods;

  const ratingOptions = ['1 - Very Poor', '2 - Poor', '3 - Average', '4 - Good', '5 - Excellent'];

  const handleRatingChange = (event: React.ChangeEvent<{}>, newValue: number | null) => {
    setRating(newValue);
    if (newValue !== null) {
      setSelectedOption(ratingOptions[newValue - 1]);
    }
  };

  const handleSubmit = async () => {
    if (!questions.trim()) {
      enqueueSnackbar('Question cannot be blank', { variant: 'error' });
      return;
    }
    if (!rating) {
      enqueueSnackbar('Please select a star rating', { variant: 'error' });
      return;
    }

    setLoading(true);

    let questionMultiMediaPath = '';

    if (image) {
      try {
        const formData = new FormData();
        formData.append('file', image);
        formData.append('type', 'question');

        const response = await uploadService.createMultiPart(formData);
        if (response?.key) {
          questionMultiMediaPath = response.key;
        } else {
          enqueueSnackbar('Image upload failed', { variant: 'error' });
          setLoading(false);
          return;
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        enqueueSnackbar('An error occurred while uploading the image', { variant: 'error' });
        setLoading(false);
        return;
      }
    }

    const submissionData = {
      assessment: assessmentId,
      question: questions,
      type: selectedQuestionType,
      questionMultiMediaPath: questionMultiMediaPath || null,
      options: [
        {
          option: selectedOption,
          isCorrect: true,
        },
      ],
    };

    try {
      await questionService.create(submissionData);
      enqueueSnackbar('Question added successfully', { variant: 'success' });
      loadData();
      setQuestions('');
      setRating(null);
      setSelectedOption('');
      handleResetQuestionType();
    } catch (error) {
      enqueueSnackbar('An error occurred while adding the question', { variant: 'error' });
    }
  };

  const onFileSelect = (files: File[]) => {
    const file = files[0];
    if (file) {
      const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];
      if (!validImageTypes.includes(file.type)) {
        enqueueSnackbar('Unsupported file type. Please upload a PNG, JPG, or JPEG image.', {
          variant: 'error',
        });
        return;
      }

      setImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleImageClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <>
      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Add your Question</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            fullWidth
            multiline
            minRows={3}
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            placeholder="Add your question"
          />
        </Stack>
      </Grid>
      <Grid item xs={12}>
        <Typography sx={{ mb: 1, fontSize: '14px' }}>Rate the Answer</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <Rating value={rating} onChange={handleRatingChange} precision={1} />
        </Stack>
        {selectedOption && (
          <Typography sx={{ mt: 2, fontSize: '14px', color: 'text.secondary' }}>
            Selected Option: {selectedOption}
          </Typography>
        )}
      </Grid>
      <Grid item xs={12}>
        <Stack direction="row" sx={{ gap: '1rem' }} alignItems="center" justifyContent="flex-end">
          <Button sx={{ mt: 2 }} variant="contained" color="secondary" onClick={handleSubmit}>
            Save
          </Button>
        </Stack>
      </Grid>
    </>
  );
};

export default Rate;
