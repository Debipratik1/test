'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useConfirm } from 'material-ui-confirm';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  Card,
  Radio,
  Divider,
  Popover,
  Checkbox,
  MenuItem,
  RadioGroup,
  IconButton,
  FormControlLabel,
} from '@mui/material';

import useHandleError from 'src/hooks/useHandleError';

import { varAlpha } from 'src/theme/styles';
import { folderService, questionService, assesmentsService } from 'src/request';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs/custom-breadcrumbs';

import Fill from './fill-view';
import Mcqgm from './mcqgm-view';
import MCQForm from './mcq-view';
import DragAndDrop from './drag-drop';
import MCQMultiForm from './mcqm-view';
import TrueFalseAnswer from './tf-view';

/// //////////////////////////////----Imports------//////////////////////////////////////////////////////////

const Answers = ({ questionData, index, handleDelete, questionList, sortOrder }) => {
  const { question, options, answers, type, questionMultiMediaPath, correctAnswer, columns = 2 } = questionData;
  const [selectedOption, setSelectedOption] = useState(answers);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const confirm = useConfirm();
  const handleClick = (event, index) => {
    setAnchorEl(event.currentTarget);
    setSelectedIndex(index);
  };

  console.log(sortOrder);

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedIndex(null);
  };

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

  return (
    <Grid item xs={12} mb="20px">
      <Grid container spacing={1} alignItems="center">
        <Grid item>
          {sortOrder === 1 ? (
            <Typography sx={{ fontSize: "14px", fontWeight: "bold" }}>
              Q.{index}:
            </Typography>
          ) : (
            <Typography sx={{ fontSize: "14px", fontWeight: "bold" }}>
              Q.{questionList.length - index + 1}:
            </Typography>
          )}
        </Grid>
        <Grid item sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', minWidth: 0 }}>
          <Typography
            variant="subtitle"
            sx={{
              fontSize: '14px',
              wordBreak: 'break-word',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.5',
              minWidth: 0,
            }}
            dangerouslySetInnerHTML={{ __html: question }}
          />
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
          <IconButton
            edge="end"
            size="small"
            onClick={(event) => handleClick(event, index)}
          >
            <Iconify icon="zondicons:dots-horizontal-triple" />
          </IconButton>
        </Grid>
      </Grid>

      {questionMultiMediaPath && (
        <Box sx={{ borderRadius: '5px', pb: '5px' }}>
          {/\.(mp4|webm|ogg)$/i.test(questionMultiMediaPath) ? (
            <video
              controls
              style={{
                maxWidth: '100%',
                maxHeight: '500px',
                objectFit: 'contain',
                borderRadius: '5px',
              }}
            >
              <source src={`${process.env.NEXT_PUBLIC_S3_URL}${questionMultiMediaPath}`} type="video/mp4" />
              <source src={`${process.env.NEXT_PUBLIC_S3_URL}${questionMultiMediaPath}`} type="video/webm" />
              <source src={`${process.env.NEXT_PUBLIC_S3_URL}${questionMultiMediaPath}`} type="video/ogg" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <img
              src={`${process.env.NEXT_PUBLIC_S3_URL}${questionMultiMediaPath}`}
              alt="Question Multimedia"
              style={{
                maxWidth: '100%',
                maxHeight: '500px',
                objectFit: 'contain',
                borderRadius: '5px',
              }}
            />
          )}
        </Box>
      )}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
        }}
        transformOrigin={{
          vertical: 'top',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
          <Iconify
            icon="material-symbols-light:delete"
            sx={{ color: 'red', fontSize: '12px' }}
          />
          {questionData._id ? (
            <Typography
              sx={{ p: 1, cursor: 'pointer', color: 'red' }}
              onClick={() => handleDelete(questionData._id)}
              fontSize="13px"
            >
              Delete
            </Typography>
          ) : (
            <Typography sx={{ p: 1, fontSize: '13px' }}>No ID found</Typography>
          )}

        </Box>
      </Popover>


      {type == 'fill' && (
        <Typography sx={{ mb: 1, fontSize: '14px', mt: '10px' }}>
          The correct answers are the below mentioned options.
        </Typography>
      )}
      {type == 'tf' && (
        <Typography sx={{ mb: 1, fontSize: '14px', mt: '10px' }}>
          The correct answer is the selected option.
        </Typography>
      )}
      {type == 'mcqm' && (
        <Typography sx={{ mb: 1, fontSize: '14px', mt: '10px' }}>
          The correct answers are the selected options.
        </Typography>
      )}

      {type == 'mcqgm' && (
        <Typography sx={{ mb: 1, fontSize: '14px', mt: '10px' }}>
          The correct answers are the highlighted options.
        </Typography>
      )}
      {type == 'dragdrop' && (
        <Typography sx={{ mb: 1, fontSize: '14px', mt: '10px' }}>
          The correct answers are the selected options.
        </Typography>
      )}

      {type == 'rate' && (
        <Typography variant="subtitle2" sx={{ mb: 1, fontSize: '14px', mt: '10px' }}>
          Correct answer is the selected option.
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
              border: `1px solid ${theme.vars.palette.grey[50]}`,
              display: 'flex',
              alignItems: 'center',
              '&:last-child': {
                mb: 0.5,
              },
            },
          })}
        >
          {options.map((option) => {
            const hasMedia = /<img|<video/.test(option.option);

            return (
              <FormControlLabel
                key={option._id}
                value={option.option}
                label={
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: hasMedia ? 'center' : 'flex-start',
                      justifyContent: hasMedia ? 'center' : 'flex-start',
                      flexDirection: hasMedia ? 'column' : 'row',
                      textAlign: hasMedia ? 'center' : 'left',
                      width: '100%',
                    }}
                  >
                    <Typography
                      sx={{ fontSize: '14px' }}
                      dangerouslySetInnerHTML={{ __html: option.option }}
                    />
                  </Box>
                }
                control={
                  type === 'mcqm' ? (
                    <Checkbox size="small" checked={selectedOption?.includes(option.option)} />
                  ) : (
                    <Radio
                      size="small"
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
                  )
                }
                sx={{ mb: 1 }}
              />
            );
          })}
        </RadioGroup>


      ) : null}

      {type === 'tf' && (
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <RadioGroup value={selectedOption} onChange={handleChange} row>
              <FormControlLabel
                value="true"
                label={<Typography sx={{ fontSize: '14px' }}>True</Typography>}
                control={
                  <Radio
                    size="small"
                    checked={correctAnswer === true}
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
              <FormControlLabel
                value="false"
                label={<Typography sx={{ fontSize: '14px' }}>False</Typography>}
                control={
                  <Radio
                    size="small"
                    checked={correctAnswer === false}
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

      {type === 'mcqgm' && (
        <Grid container spacing={2} alignItems="center">
          {options.map((option, index) => {
            const hasMedia = /<img|<video/.test(option.option);
            return (
              <Grid item xs={12 / columns} key={option._id}>
                <Card
                  sx={{
                    gap: 1,
                    p: 2.5,
                    display: 'flex',
                    borderRadius: 1.5,
                    position: 'relative',
                    boxShadow: 'none',
                    flexDirection: 'column',
                    alignItems: hasMedia ? 'center' : 'flex-start',
                    justifyContent: hasMedia ? 'center' : 'flex-start',
                    textAlign: hasMedia ? 'center' : 'left',
                    minHeight: 100,
                    backgroundColor: (theme) =>
                      answers?.includes(option.option)
                        ? `${varAlpha(theme.vars.palette.primary.mainChannel, 0.08)}`
                        : 'transparent',
                    border: (theme) =>
                      answers?.includes(option.option)
                        ? `1px solid ${theme.vars.palette.primary.main}`
                        : `1px solid ${theme.vars.palette.grey[50]}`,
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{ fontSize: '14px', py: 1 }}
                    dangerouslySetInnerHTML={{ __html: option.option }}
                  />
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {type === 'dragdrop' && (
        <Grid container spacing={2} alignItems="center">
          {options.map((option, index) => {
            const hasMedia = /<img|<video/.test(option.option);

            return (
              <Grid item xs={12 / columns} key={option._id}>
                <Card
                  sx={{
                    gap: 1,
                    p: 2.5,
                    display: 'flex',
                    borderRadius: 1.5,
                    position: 'relative',
                    boxShadow: 'none',
                    flexDirection: 'column',
                    alignItems: hasMedia ? 'center' : 'flex-start',
                    justifyContent: hasMedia ? 'center' : 'flex-start',
                    minHeight: '10px',
                    textAlign: hasMedia ? 'center' : 'left',
                    backgroundColor: (theme) =>
                      answers?.includes(option.option)
                        ? `${varAlpha(theme.vars.palette.primary.mainChannel, 0.08)}`
                        : 'transparent',
                    border: (theme) =>
                      answers?.includes(option.option)
                        ? `1px solid ${theme.vars.palette.primary.main}`
                        : `1px solid ${theme.vars.palette.grey[50]}`,
                  }}
                >
                  <Typography
                    sx={{ fontSize: '14px' }}
                    dangerouslySetInnerHTML={{ __html: option.option }}
                  />
                </Card>
              </Grid>
            );
          })}
        </Grid>

      )}
    </Grid>
  );
};

const QUESTION = [
  { value: 'mcq', label: 'Single Select MCQs' },
  { value: 'tf', label: 'True/False' },
  { value: 'mcqm', label: 'Multiple Select MCQs' },
  { value: 'fill', label: 'Fill In The Blanks' },
  { value: 'dragdrop', label: "Drag & Drop" },
  // { value: 'rate', label: 'Rate' },
  { value: 'mcqgm', label: 'Multiple Select Grid' },
];


const AddQuestion = () => {
  const params = useParams();
  const [assesment, setAssesment] = useState();
  const [folder, setFolder] = useState();
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();

  useEffect(() => {
    assesmentsService.get(params.assesmentId).then((res: AssesmentFolders) => {
      setAssesment(res);
    });
  }, [params.assesmentId]);
  const assName = assesment?.name;
  const assID = assesment?._id;


  useEffect(() => {
    folderService.get(params.folderId).then((res: Assesment) => {
      setFolder(res);
    });
  }, [params.folderId]);
  const folderName = folder?._name || folder?.name;
  const [selectedQuestionType, setSelectedQuestionType] = useState('');
  const [questions, setQuestions] = useState('');
  const [mcqAnswers, setMcqAnswers] = useState([{ id: 1, value: '', answer: 'Correct' }]);
  const [multiMcqAnswers, setMultiMcqAnswers] = useState([{ id: 1, value: '', answer: 'Correct' }]);
  const [selectedAnswer, setSelectedAnswer] = useState('True');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState(-1);

  const [answers, setAnswers] = useState([
    { option: '1 - Very Poor', isCorrect: false },
    { option: '2 - Poor', isCorrect: false },
    { option: '3 - Average', isCorrect: false },
    { option: '4 - Good', isCorrect: false },
    { option: '5 - Excellent', isCorrect: false },
  ]);

  const handleQuestionTypeChange = (event) => {
    const newQuestionType = event.target.value;
    setQuestions(newQuestionType);
    setSelectedQuestionType(newQuestionType);
    setMcqAnswers([{ id: 1, value: '', answer: 'Correct' }]);
    setMultiMcqAnswers([{ id: 1, value: '', answer: 'Correct' }]);
    setSelectedAnswer('True');
  };

  const handleMcqAnswerChange = (answerId, field, value) => {
    setMcqAnswers((prevAnswers) => {
      if (field === 'answer' && value === 'Correct') {
        return prevAnswers.map((answer) =>
          answer.id === answerId ? { ...answer, [field]: value } : { ...answer, answer: 'Wrong' }
        );
      }
      return prevAnswers.map((answer) =>
        answer.id === answerId ? { ...answer, [field]: value } : answer
      );
    });
  };

  const handleAddMcqAnswer = () => {
    setMcqAnswers((prevAnswers) => [
      ...prevAnswers,
      { id: prevAnswers.length + 1, value: '', answer: 'Wrong' },
    ]);
  };

  const handleRemoveMcqAnswer = (id) => {
    setMcqAnswers((prevAnswers) => prevAnswers.filter((answer) => answer.id !== id));
  };

  const handleMultiMcqAnswerChange = (answerId, field, value) => {
    setMultiMcqAnswers((prevAnswers) =>
      prevAnswers.map((answer) => (answer.id === answerId ? { ...answer, [field]: value } : answer))
    );
  };



  const handleAddMultiMcqAnswer = () => {
    setMultiMcqAnswers((prevAnswers) => [
      ...prevAnswers,
      { id: Date.now(), value: '', answer: 'Wrong' },
    ]);
  };

  const handleRemoveMultiMcqAnswer = (id) => {
    setMultiMcqAnswers((prevAnswers) => prevAnswers.filter((answer) => answer.id !== id));
  };

  const handleTrueFalseChange = (value) => {
    setSelectedAnswer(value);
  };


  const [loading, setLoading] = useState(false);
  const [questionList, setQuestionList] = useState();

  const loadData = () => {
    if (!assID) {
      return;
    }
    setLoading(true);

    questionService
      .find({
        assessment: assID,
        $sort: { [sortField]: sortOrder },
        $paginate: false,
      })
      .then((res) => {

        setQuestionList(res);
        setLoading(false);
      })
      .catch((error) => {
        handleError(error);
        setLoading(false);
      });
  };

  const toggleSortOrder = () => {
    setSortOrder((prevSortOrder) => {
      const newSortOrder = prevSortOrder === 1 ? -1 : 1;
      return newSortOrder;
    });
  };

  useEffect(() => {
    if (assID) {
      loadData();
    }
  }, [assID, sortField, sortOrder]);



  const handleResetQuestionType = () => {
    setSelectedQuestionType('');
    setQuestions('');
  };

  const confirm = useConfirm();
  const handleDelete = async (questionId: string) => {
    try {
      await confirm({
        title: (
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <Iconify icon="mdi:alert-circle-outline" color="red" width={24} height={24}
              style={{ marginRight: '8px' }} />
            Are you sure
          </span>
        ),
        description: "Are you sure you want to delete this Question ? This action will permanently remove the folder and all its data, and it cannot be undone.",
        confirmationText: 'Yes',
        confirmationButtonProps: { style: { backgroundColor: 'red', color: 'white' } },
        cancellationText: 'Cancel',
      });
      await questionService.delete(questionId);
      loadData();
      enqueueSnackbar('Question removed successfully!', { variant: 'success' });
    } catch (error) {
    }
  };


  return (
    <Container maxWidth="lg" sx={{ mt: 3 }}>
      <CustomBreadcrumbs
        heading="Questions"
        links={[
          { name: 'Dashboard', href: '/dashboard' },
          { name: folderName || 'Folder', href: `/assesment` },
          { name: assName || 'Folder', href: `/assesment/${folder?._id}` },
          { name: 'Questions' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Grid container spacing={3}>

        <Box display="flex" width="100%" sx={{ ml: 3 }}>
          <Grid item xs={12} lg={6} md={6} sm={12}>
            <Box
              sx={{
                mt: 3,
                overflowY: 'auto',
                pr: '1rem',
                overflowX: 'hidden',
              }}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} lg={12} md={12}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography variant="h6">Question Type</Typography>
                    <TextField
                      select
                      size="small"
                      value={questions}
                      onChange={handleQuestionTypeChange}
                      sx={{
                        minWidth: {
                          xs: 200,
                          sm: 300,
                          md: 400,
                          lg: 400,
                        },
                      }}
                    >
                      {QUESTION.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>
                </Grid>

                {!selectedQuestionType && (
                  <Grid
                    item
                    xs={12}
                    lg={12}
                    md={12}
                    container
                    justifyContent="center"
                    alignItems="center"
                    sx={{ minHeight: '100px' }}
                  >
                    <Typography variant="h6" color="error" sx={{ mt: 2 }}>
                      Select question type first to add questions.
                    </Typography>
                  </Grid>
                )}

                {selectedQuestionType === 'mcq' && (
                  <MCQForm
                    answers={mcqAnswers}
                    handleAnswerChange={handleMcqAnswerChange}
                    handleAddAnswer={handleAddMcqAnswer}
                    handleRemoveAnswer={handleRemoveMcqAnswer}
                    assessmentId={assesment?._id}
                    selectedQuestionType={selectedQuestionType}
                    loadData={loadData}
                    handleResetQuestionType={handleResetQuestionType}
                  />
                )}

                {selectedQuestionType === 'tf' && (
                  <TrueFalseAnswer
                    selectedAnswer={selectedAnswer}
                    onChange={handleTrueFalseChange}
                    assessmentId={assesment?._id}
                    selectedQuestionType={selectedQuestionType}
                    loadData={loadData}
                    handleResetQuestionType={handleResetQuestionType}
                    handleRemoveAnswer={handleRemoveMcqAnswer}
                  />
                )}

                {selectedQuestionType === 'mcqm' && (
                  <MCQMultiForm
                    answers={multiMcqAnswers}
                    handleAnswerChange={handleMultiMcqAnswerChange}
                    handleAddAnswer={handleAddMultiMcqAnswer}
                    handleRemoveAnswer={handleRemoveMultiMcqAnswer}
                    assessmentId={assesment?._id}
                    selectedQuestionType={selectedQuestionType}
                    loadData={loadData}
                    handleResetQuestionType={handleResetQuestionType}
                  />
                )}
                {selectedQuestionType === 'fill' && (
                  <Fill
                    answers={multiMcqAnswers}
                    handleAnswerChange={handleMultiMcqAnswerChange}
                    handleAddAnswer={handleAddMultiMcqAnswer}
                    handleRemoveAnswer={handleRemoveMultiMcqAnswer}
                    assessmentId={assesment?._id}
                    selectedQuestionType={selectedQuestionType}
                    loadData={loadData}
                    handleResetQuestionType={handleResetQuestionType}

                  />
                )}
                {selectedQuestionType === 'dragdrop' && (
                  <DragAndDrop
                    answers={multiMcqAnswers}
                    handleAnswerChange={handleMultiMcqAnswerChange}
                    handleAddAnswer={handleAddMultiMcqAnswer}
                    handleRemoveAnswer={handleRemoveMultiMcqAnswer}
                    assessmentId={assesment?._id}
                    selectedQuestionType={selectedQuestionType}
                    loadData={loadData}
                    handleResetQuestionType={handleResetQuestionType}
                  />
                )}

                {selectedQuestionType === 'mcqgm' && (
                  <Mcqgm
                    answers={multiMcqAnswers}
                    handleAnswerChange={handleMultiMcqAnswerChange}
                    handleAddAnswer={handleAddMultiMcqAnswer}
                    handleRemoveAnswer={handleRemoveMultiMcqAnswer}
                    assessmentId={assesment?._id}
                    selectedQuestionType={selectedQuestionType}
                    loadData={loadData}
                    handleResetQuestionType={handleResetQuestionType}
                  />
                )}
              </Grid>
            </Box>
          </Grid>

          <Divider orientation="vertical" flexItem sx={{ mx: 3, bgcolor: 'grey.300' }} />

          <Grid item xs={12} lg={6} md={6} sm={12}>
            <Grid container spacing={4}>
              <Grid item xs={12} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: "3" }}>
                <Typography variant="h6">
                  {assName} Questions
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "3px",
                    cursor: "pointer",
                  }}
                  onClick={toggleSortOrder}
                >
                  <Iconify icon="mi:sort" />
                  <Typography fontSize="13px">
                    Sort By: Order
                  </Typography>
                </Box>

              </Grid>


              {Array.isArray(questionList) && questionList.length > 0 ? (
                questionList.map((questionData, index) => (
                  <Answers key={questionData._id} questionData={questionData} index={index + 1} questionList={questionList} handleDelete={handleDelete} sortOrder={sortOrder} />
                ))
              ) : questionList && questionList.length === 0 ? (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  width="100%"
                  height="auto"
                  pt="70px"
                >
                  <Typography>No questions found under this assessment</Typography>
                </Box>
              ) : (
                <Box
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  width="100%"
                  height="auto"
                  pt="70px"
                >
                  <Typography>Loading questions...</Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        </Box>
      </Grid>
    </Container>
  );
};

export default AddQuestion;
