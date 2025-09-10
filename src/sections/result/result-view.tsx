'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import useHandleError from 'src/hooks/useHandleError';

import { useUser } from 'src/contexts/user-context';
import { responseQuestionService } from 'src/request';

import { Iconify } from 'src/components/iconify';
import { useSnackbar } from 'src/components/snackbar';
import { LoadingScreen } from 'src/components/loading-screen';

import { Answers } from './components/answers/answers';

interface ResultViewProps {
  agendaId: string;
  userId: string;
}

const ResultView = ({ agendaId, userId }: ResultViewProps) => {
  const [loading, setLoading] = useState(false);
  const [questionList, setQuestionList] = useState();
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const handleError = useHandleError();
  const user = useUser();

  const fetchQuestionResponses = useCallback(() => {
    if (!agendaId) return;
    setLoading(true);
    const query = {
      agenda: agendaId,
      appUser: userId,
      $sort: { createdAt: -1 },
      $populate: ['assessment', 'agenda', 'question'],
      $paginate: false,
    };
    responseQuestionService
      .find(query)
      .then((res) => {
        if (res) {
          const transformedData = res?.map((response) => ({
            _id: response._id,
            assessment: response.assessment,
            question: response.question?.question || response.question,
            questionText: response.question?.questionText || response.questionText,
            type: response.question?.type || response.type,
            options: response.question?.options || response.options || [],
            userSelectedOptions: response.userSelectedOptions || [],
            correctAnswer: response.question?.correctAnswer,
            mark: response.question?.mark || 1,
            markAwarded: response.markAwarded || 0,
            negativeMark: response.question?.negativeMark || 0,
            questionMultiMediaPath:
              response.question?.questionMultiMediaPath || response.questionMultiMediaPath,
            userSelectedCorrectAnswer: response.userSelectedCorrectAnswer,
            createdAt: response.createdAt,
            updatedAt: response.updatedAt,
            questionMultiMediaPath: response.questionMultiMediaPath,
          }));
          setQuestionList(transformedData);
        }
      })
      .catch((error) => {
        console.error('Error fetching question responses:', error);
        handleError()(error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [agendaId, userId, handleError]);

  useEffect(() => {
    fetchQuestionResponses();
  }, []);

  const calculateResults = useCallback(() => {
    if (!Array.isArray(questionList) || questionList.length === 0) {
      return { totalMarks: 0, marksObtained: 0, averagePercentage: 0 };
    }

    const totalMarks = questionList.reduce((sum, question) => sum + (question.mark || 0), 0);
    const marksObtained = questionList.reduce(
      (sum, question) => sum + (question.markAwarded || 0),
      0
    );
    const averagePercentage = (marksObtained / totalMarks) * 100;

    return { totalMarks, marksObtained, averagePercentage };
  }, [questionList]);

  if (loading) return <LoadingScreen />;

  return (
    <Container maxWidth="lg" sx={{ mt: 3 }}>
      <Button
        onClick={router.back}
        variant="outlined"
        startIcon={<Iconify icon="eva:arrow-ios-back-fill" />}
        sx={{
          mb: 3,
          color: '#2e7d32',
          borderColor: '#2e7d32',
          '&:hover': {
            borderColor: '#1b5e20',
            bgcolor: 'rgba(46, 125, 50, 0.04)',
          },
        }}
      >
        Back
      </Button>

      <Grid item xs={12} lg={6} md={6} sm={12}>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <Typography sx={{ mt: 3 }} variant="h6">
              Results
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Card
              sx={{
                p: 3,
                display: 'flex',
                alignItems: 'center',
                bgcolor: '#e8f5e9',
                boxShadow: '0 8px 16px 0 rgba(46, 125, 50, 0.1)',
                transition: 'transform 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRight: '2px solid #81c784',
                  pr: 3,
                }}
              >
                <Box>
                  <Typography variant="subtitle2" sx={{ color: '#2e7d32', mb: 1, fontWeight: 600 }}>
                    Marks Obtained
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#1b5e20', fontWeight: 700 }}>
                    {calculateResults().marksObtained} / {calculateResults().totalMarks}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  pl: 3,
                }}
              >
                <Box>
                  <Typography variant="subtitle2" sx={{ color: '#2e7d32', mb: 1, fontWeight: 600 }}>
                    Percentage
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#1b5e20', fontWeight: 700 }}>
                    {calculateResults().averagePercentage.toFixed(1)}%
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Grid>

          {Array.isArray(questionList) && questionList.length > 0 ? (
            questionList.map((questionData) => (
              <Answers key={questionData._id} questionData={questionData} />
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
              <Typography>No Result found under this assessment</Typography>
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
    </Container>
  );
};

export default ResultView;
