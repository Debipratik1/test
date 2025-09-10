import { useRef, useState, useEffect } from 'react';

import {
  Box,
  Grid,
  Card,
  Radio,
  Stack,
  Rating,
  Checkbox,
  Typography,
  RadioGroup,
  FormControlLabel,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { Label } from 'src/components/label';

const VideoPlayer = ({ mediaPath }: { mediaPath: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && mediaPath) {
      const fullVideoUrl = `${process.env.NEXT_PUBLIC_S3_URL}${mediaPath}`;
      const sources = videoRef.current.getElementsByTagName('source');
      for (const source of sources) {
        source.src = fullVideoUrl;
      }
      videoRef.current.load();
    }
  }, [mediaPath]);

  return (
    <video
      ref={videoRef}
      controls
      style={{
        width: '100%',
        maxHeight: '380px',
        objectFit: 'contain',
        borderRadius: '5px',
      }}
    >
      <source src={`${process.env.NEXT_PUBLIC_S3_URL}${mediaPath}`} type="video/mp4" />
      <source src={`${process.env.NEXT_PUBLIC_S3_URL}${mediaPath}`} type="video/webm" />
      <source src={`${process.env.NEXT_PUBLIC_S3_URL}${mediaPath}`} type="video/ogg" />
      Your browser does not support the video tag.
    </video>
  );
};

const MediaDisplay = ({ mediaPath }) => {
  if (!mediaPath) return null;

  return (
    <Box sx={{ borderRadius: '5px', pb: '5px', pt: '10px', width: '100%' }}>
      {/\.(mp4|webm|ogg)$/i.test(mediaPath) ? (
        <VideoPlayer mediaPath={mediaPath} />
      ) : (
        <img
          src={`${process.env.NEXT_PUBLIC_S3_URL}${mediaPath}`}
          alt="Multimedia"
          style={{
            width: '100%',
            maxHeight: '380px',
            objectFit: 'contain',
            borderRadius: '5px',
          }}
        />
      )}
    </Box>
  );
};

export const Answers = ({ questionData }) => {
  const {
    question,
    questionText,
    options,
    answers,
    type,
    correctAnswer,
    userSelectedOptions,
    userSelectedCorrectAnswer,
  } = questionData;
  // console.log({ questionData });
  const [selectedOption, setSelectedOption] = useState(answers);

  const handleError = useHandleError();

  const handleChange = (event) => {
    const { value } = event.target;
    if (type === 'mcqm') {
      if (selectedOption.includes(value)) {
        setSelectedOption(selectedOption.filter((option) => option !== value));
      } else {
        setSelectedOption([...selectedOption, value]);
      }
    } else {
      setSelectedOption([value]);
    }
  };

  const getOptionStyle = (option) => {
    const isSelected = userSelectedOptions?.includes(option.option);
    const {isCorrect} = option;

    if (isSelected) {
      return {
        backgroundColor: isCorrect ? '#E8F5E9' : '#FFEBEE',
        border: `1px solid ${isCorrect ? '#4CAF50' : '#F44336'}`,
      };
    } if (isCorrect) {
      // Show correct answer even if not selected
      return {
        backgroundColor: '#E8F5E9',
        border: `1px solid #4CAF50`,
      };
    }
    return {};
  };

  return (
    <Grid item xs={12} sx={{ mb: 3 }}>
      <Grid container spacing={1} alignItems="center">
        <Grid item>
          <Typography sx={{ fontSize: '14px', fontWeight: 'bold' }}>Que.</Typography>
        </Grid>
        <Grid item>
          <Label color="secondary" variant="soft" sx={{ fontWeight: 'bold', fontSize: '14px' }}>
            {(() => {
              switch (type) {
                case 'mcq':
                  return 'MCQ';
                case 'mcqm':
                  return 'MCQM';
                case 'tf':
                  return 'True/False';
                case 'fill':
                  return 'Fill';
                case 'rate':
                  return 'Ratings';
                case 'mcqgm':
                  return 'MCQGM';
                case 'dragdrop':
                  return 'Drag & Drop';
                default:
                  return 'Unknown Question Type';
              }
            })()}
          </Label>
        </Grid>
        <Grid item>
          <Typography
            variant="subtitle"
            sx={{ fontSize: '14px' }}
            dangerouslySetInnerHTML={{ __html: questionText }}
          />
        </Grid>
      </Grid>
      {questionData.questionMultiMediaPath && (
        <Box sx={{ borderRadius: '5px', pb: '5px', pt: '10px', width: '100%' }}>
          {/\.(mp4|webm|ogg)$/i.test(questionData.questionMultiMediaPath) ? (
            <VideoPlayer mediaPath={questionData.questionMultiMediaPath} />
          ) : (
            <img
              src={`${process.env.NEXT_PUBLIC_S3_URL}${questionData.questionMultiMediaPath}`}
              alt="Question Multimedia"
              style={{
                width: '100%',
                maxHeight: '380px',
                objectFit: 'contain',
                borderRadius: '5px',
              }}
            />
          )}
        </Box>
      )}

      {type !== 'fill' && type !== 'rate' && type !== 'mcqgm' && type !== 'tf' && (
        <Typography variant="subtitle2" sx={{ mb: 1, fontSize: '14px' }}>
          Your selected answer{type === 'mcqm' ? 's' : ''}:
          <span dangerouslySetInnerHTML={{ __html: userSelectedOptions?.join(', ') }} />
        </Typography>
      )}

      {type === 'mcq' || type === 'mcqm' ? (
        <RadioGroup
          value={selectedOption}
          onChange={handleChange}
          sx={(theme) => ({
            '& .MuiFormControlLabel-root': {
              width: '100%',
              mx: 0,
              borderRadius: 1,
              '&:last-child': {
                mb: 0.5,
              },
            },
          })}
        >
          {options.map((option) => (
            <FormControlLabel
              key={option._id}
              value={option.option}
              label={
                <Box sx={{ width: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    <Typography
                      sx={{ fontSize: '14px', flexGrow: 1 }}
                      dangerouslySetInnerHTML={{ __html: option.option }}
                    />
                    {userSelectedOptions?.includes(option.option) && (
                      <Typography
                        sx={{
                          fontSize: '12px',
                          color: option.isCorrect ? '#4CAF50' : '#F44336',
                          ml: 1,
                        }}
                      >
                        {option.isCorrect ? '(Correct)' : '(Incorrect)'}
                      </Typography>
                    )}
                    {!userSelectedOptions?.includes(option.option) && option.isCorrect && (
                      <Typography
                        sx={{
                          fontSize: '12px',
                          color: '#4CAF50',
                          ml: 1,
                        }}
                      >
                        (Correct Answer)
                      </Typography>
                    )}
                  </Box>
                  {option.multiMediaPath && <MediaDisplay mediaPath={option.multiMediaPath} />}
                </Box>
              }
              control={
                type === 'mcqm' ? (
                  <Checkbox
                    size="small"
                    checked={userSelectedOptions?.includes(option.option)}
                    disabled
                  />
                ) : (
                  <Radio
                    size="small"
                    disabled
                    checked={userSelectedOptions?.includes(option.option)}
                  />
                )
              }
              sx={(theme) => ({
                mb: 1,
                ...getOptionStyle(option),
              })}
              disabled
            />
          ))}
        </RadioGroup>
      ) : null}

      {type === 'tf' && (
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontSize: '14px' }}>
              Your selected answer: {userSelectedCorrectAnswer ? 'True' : 'False'}
            </Typography>
            <RadioGroup
              onChange={handleChange}
              sx={{
                '& .MuiFormControlLabel-root': {
                  width: '100%',
                  mx: 0,
                  borderRadius: 1,
                  mb: 1,
                },
              }}
            >
              {[
                { value: true, label: 'True' },
                { value: false, label: 'False' },
              ].map((option) => (
                <FormControlLabel
                  key={option.value.toString()}
                  value={option.value}
                  sx={{
                    backgroundColor:
                      userSelectedCorrectAnswer === option.value
                        ? option.value === correctAnswer
                          ? '#E8F5E9'
                          : '#FFEBEE'
                        : option.value === correctAnswer
                          ? '#E8F5E9'
                          : '#FFFFFF',
                    border:
                      userSelectedCorrectAnswer === option.value
                        ? `1px solid ${option.value === correctAnswer ? '#4CAF50' : '#F44336'}`
                        : option.value === correctAnswer
                          ? '1px solid #4CAF50'
                          : '1px solid #E0E0E0',
                  }}
                  label={
                    <Typography
                      sx={{
                        fontSize: '14px',
                        fontWeight:
                          userSelectedCorrectAnswer === option.value ||
                          option.value === correctAnswer
                            ? 600
                            : 400,
                        color:
                          userSelectedCorrectAnswer === option.value &&
                          option.value !== correctAnswer
                            ? '#F44336'
                            : option.value === correctAnswer
                              ? '#4CAF50'
                              : 'text.primary',
                      }}
                    >
                      {option.label}
                      {userSelectedCorrectAnswer === option.value && (
                        <Typography
                          component="span"
                          sx={{
                            fontSize: '12px',
                            color: option.value === correctAnswer ? '#4CAF50' : '#F44336',
                            ml: 1,
                          }}
                        >
                          ({option.value === correctAnswer ? 'Correct' : 'Incorrect'})
                        </Typography>
                      )}
                      {option.value === correctAnswer &&
                        userSelectedCorrectAnswer !== option.value && (
                          <Typography
                            component="span"
                            sx={{ fontSize: '12px', color: '#4CAF50', ml: 1 }}
                          >
                            (Correct Answer)
                          </Typography>
                        )}
                    </Typography>
                  }
                  control={
                    <Radio
                      size="small"
                      checked={userSelectedCorrectAnswer === option.value}
                      disabled
                      sx={{
                        '& .MuiSvgIcon-root': {
                          border: (theme) => `1px solid ${theme.palette.secondary.main}`,
                          borderRadius: '50%',
                        },
                        '&.Mui-checked .MuiSvgIcon-root': {
                          color: (theme) => theme.palette.primary.main,
                        },
                      }}
                    />
                  }
                />
              ))}
            </RadioGroup>
          </Grid>
        </Grid>
      )}
      {type === 'fill' && (
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            {options?.map((option, index) => (
              <Typography key={index} variant="body1" sx={{ fontSize: '14px', py: 1 }}>
                <span style={{ fontWeight: 'bold' }}>{`Ans-${index + 1}: `}</span>
                {option.option}
              </Typography>
            ))}
          </Grid>
        </Grid>
      )}

      {type === 'rate' && (
        <Grid container spacing={2} alignItems="center">
          <Grid item direction="row" alignItems="center" spacing={2}>
            <Rating
              value={
                options.find((option) => option.isCorrect)
                  ? parseInt(options.find((option) => option.isCorrect).option.split(' - ')[0], 10)
                  : 0
              }
              readOnly
              precision={1}
              sx={{ pb: 1 }}
            />
            {options.some((option) => option.isCorrect) && (
              <Typography variant="body1" sx={{ fontSize: '14px' }}>
                {options.find((option) => option.isCorrect)?.option}
              </Typography>
            )}
          </Grid>
        </Grid>
      )}

      {type === 'mcqgm' && (
        <>
          <Typography variant="subtitle2" sx={{ mb: 1, fontSize: '14px' }}>
            Your selected answers:
            <span dangerouslySetInnerHTML={{ __html: userSelectedOptions?.join(', ') }} />
          </Typography>
          <Grid container spacing={2} alignItems="center">
            {options.map((option, index) => (
              <Grid item xs={6} key={option._id}>
                <Card
                  sx={{
                    gap: 1,
                    p: 2.5,
                    display: 'flex',
                    borderRadius: 1.5,
                    position: 'relative',
                    boxShadow: 'none',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    minHeight: 100,
                    transition: 'all 0.3s ease-in-out',
                    backgroundColor: userSelectedOptions?.some(
                      (selected) => selected === option.option
                    )
                      ? option.isCorrect
                        ? '#E8F5E9'
                        : '#FFEBEE'
                      : option.isCorrect
                        ? '#E8F5E9'
                        : 'transparent',
                    border: (theme) =>
                      userSelectedOptions?.some((selected) => selected === option.option)
                        ? `1px solid ${option.isCorrect ? '#4CAF50' : '#F44336'}`
                        : option.isCorrect
                          ? `1px solid #4CAF50`
                          : `1px solid ${theme.vars.palette.grey[50]}`,
                  }}
                >
                  <Typography variant="body1" sx={{ fontSize: '14px', py: 1 }}>
                    <span dangerouslySetInnerHTML={{ __html: option.option }} />
                  </Typography>
                  {option.multiMediaPath && <MediaDisplay mediaPath={option.multiMediaPath} />}
                  {userSelectedOptions?.some((selected) => selected === option.option) && (
                    <Typography
                      sx={{
                        fontSize: '12px',
                        color: option.isCorrect ? '#4CAF50' : '#F44336',
                        position: 'absolute',
                        bottom: 8,
                        right: 8,
                      }}
                    >
                      {option.isCorrect ? '(Correct)' : '(Incorrect)'}
                    </Typography>
                  )}
                  {!userSelectedOptions?.some((selected) => selected === option.option) &&
                    option.isCorrect && (
                      <Typography
                        sx={{
                          fontSize: '12px',
                          color: '#4CAF50',
                          position: 'absolute',
                          bottom: 8,
                          right: 8,
                        }}
                      >
                        (Correct Answer)
                      </Typography>
                    )}
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
      {type === 'dragdrop' && (
        <Stack spacing={2}>
          {options.map((option, index) => (
            <Box
              key={index}
              sx={{
                p: 2,
                borderRadius: 1,
                border: '1px solid',
                borderColor: userSelectedOptions?.includes(option.option)
                  ? option.isCorrect
                    ? '#4CAF50'
                    : '#F44336'
                  : option.isCorrect
                    ? '#4CAF50'
                    : '#E0E0E0',
                backgroundColor: userSelectedOptions?.includes(option.option)
                  ? option.isCorrect
                    ? '#E8F5E9'
                    : '#FFEBEE'
                  : option.isCorrect
                    ? '#E8F5E9'
                    : '#FFFFFF',
              }}
            >
              <Typography sx={{ fontSize: '14px' }}>
                <span dangerouslySetInnerHTML={{ __html: option.option }} />
                {userSelectedOptions?.includes(option.option) ? (
                  <Typography
                    component="span"
                    sx={{
                      fontSize: '12px',
                      color: option.isCorrect ? '#4CAF50' : '#F44336',
                      ml: 1,
                    }}
                  >
                    ({option.isCorrect ? 'Correct' : 'Incorrect'})
                  </Typography>
                ) : (
                  option.isCorrect && (
                    <Typography component="span" sx={{ fontSize: '12px', color: '#4CAF50', ml: 1 }}>
                      (Correct Answer)
                    </Typography>
                  )
                )}
              </Typography>
              {option.multiMediaPath && <MediaDisplay mediaPath={option.multiMediaPath} />}
            </Box>
          ))}
        </Stack>
      )}
    </Grid>
  );
};
