'use client';

import { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  ClipboardCopy,
  FileCode2,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  Sparkles,
  ArrowRight,
  Languages,
  TriangleAlert,
  BookText,
  User as UserIcon,
  BadgePercent,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { PolyglotProLogo } from '@/components/polyglot-pro-logo';
import {
  handleExplainCode,
  handleFetchDocs,
  handleGenerateQuiz,
  handleEvaluateAnswer,
  handleExplainError,
  handleSummarizeCode,
} from './actions';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { useAuth, useUser } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

type LoadingStates = {
  explain: boolean;
  docs: boolean;
  quiz: boolean;
  evaluate: boolean;
  error: boolean;
  summarize: boolean;
};

type DocState = {
  documentation: string;
  codeExamples: string;
};

type QuizState = {
  questions: string[];
  currentQuestionIndex: number;
  userAnswer: string;
  evaluation: string | null;
  score: number | null;
  confidence: number | null;
};

type ExplanationState = {
  explanation: string;
  confidence: number | null;
}

type ErrorExplanationState = {
  explanation: string;
  confidence: number | null;
}

type SummaryState = {
  summary: string;
  confidence: number | null;
}

const programmingLanguages = [
  'python',
  'javascript',
  'typescript',
  'java',
  'csharp',
  'cplusplus',
  'go',
  'rust',
  'html',
  'css',
];

const supportedLanguages = [
    'English',
    'Assamese',
    'Bengali',
    'Bodo',
    'Dogri',
    'Gujarati',
    'Hindi',
    'Kannada',
    'Kashmiri',
    'Konkani',
    'Maithili',
    'Malayalam',
    'Manipuri',
    'Marathi',
    'Nepali',
    'Odia',
    'Punjabi',
    'Sanskrit',
    'Santali',
    'Sindhi',
    'Tamil',
    'Telugu',
    'Urdu'
];

export default function PolyglotProPage() {
  const [code, setCode] = useState<string>(`for i in range(1, 6):\n    print(i)`);
  const [language, setLanguage] = useState<string>('python');
  const [explanation, setExplanation] = useState<ExplanationState | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  const [docs, setDocs] = useState<DocState | null>(null);
  const [quiz, setQuiz] = useState<QuizState>({
    questions: [],
    currentQuestionIndex: 0,
    userAnswer: '',
    evaluation: null,
    score: null,
    confidence: null,
  });
  
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [errorExplanation, setErrorExplanation] = useState<ErrorExplanationState | null>(null);
  const [summary, setSummary] = useState<SummaryState | null>(null);
  const [responseLanguage, setResponseLanguage] = useState<string>('English');

  const { user, isUserLoading } = useUser();
  const auth = useAuth();


  const [loading, setLoading] = useState<LoadingStates>({
    explain: false,
    docs: false,
    quiz: false,
    evaluate: false,
    error: false,
    summarize: false,
  });

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    audioElement.addEventListener('play', onPlay);
    audioElement.addEventListener('pause', onPause);
    audioElement.addEventListener('ended', onEnded);

    return () => {
      audioElement.removeEventListener('play', onPlay);
      audioElement.removeEventListener('pause', onPause);
      audioElement.removeEventListener('ended', onEnded);
    };
  }, []);

  const onExplain = async () => {
    if (!code) {
      toast({ title: 'Error', description: 'Please enter some code to explain.', variant: 'destructive' });
      return;
    }
    setLoading(prev => ({ ...prev, explain: true }));
    setExplanation(null);
    setAudioUrl('');
    try {
      const result = await handleExplainCode(code, language, responseLanguage);
      if (result && result.media && result.explanation) {
        setExplanation({explanation: result.explanation, confidence: result.confidence});
        setAudioUrl(result.media);
      } else {
        throw new Error('Invalid response from AI tutor.');
      }
    } catch (error) {
      console.error(error);
      toast({ title: 'Explanation Failed', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setLoading(prev => ({ ...prev, explain: false }));
    }
  };

  const onFetchDocs = async () => {
    if (!code) {
      toast({ title: 'Error', description: 'Please enter some code first.', variant: 'destructive' });
      return;
    }
    setLoading(prev => ({ ...prev, docs: true }));
    setDocs(null);
    try {
      const result = await handleFetchDocs(code);
      setDocs(result);
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to Fetch Docs', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setLoading(prev => ({ ...prev, docs: false }));
    }
  };

  const onGenerateQuiz = async () => {
    if (!code || !docs) {
      toast({ title: 'Error', description: 'Please explain code and fetch docs first.', variant: 'destructive' });
      return;
    }
    setLoading(prev => ({ ...prev, quiz: true }));
    setQuiz({ questions: [], currentQuestionIndex: 0, userAnswer: '', evaluation: null, score: null, confidence: null });
    try {
      const allDocs = `${docs.documentation}\n\n${docs.codeExamples}`;
      const result = await handleGenerateQuiz(code, allDocs);
      if (result.questions && result.questions.length > 0) {
        setQuiz(prev => ({ ...prev, questions: result.questions }));
      } else {
        toast({ title: 'Quiz Generation', description: 'The AI could not generate a quiz for this topic.' });
      }
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to Generate Quiz', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setLoading(prev => ({ ...prev, quiz: false }));
    }
  };

  const onEvaluateAnswer = async () => {
    const currentQuestion = quiz.questions[quiz.currentQuestionIndex];
    if (!quiz.userAnswer || !currentQuestion) {
      toast({ title: 'Error', description: 'Please provide an answer.', variant: 'destructive' });
      return;
    }
    setLoading(prev => ({ ...prev, evaluate: true }));
    setQuiz(prev => ({ ...prev, evaluation: null, score: null, confidence: null }));
    try {
      const result = await handleEvaluateAnswer(currentQuestion, quiz.userAnswer);
      setQuiz(prev => ({ ...prev, evaluation: result.evaluation, score: result.score, confidence: result.confidence }));
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to Evaluate Answer', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setLoading(prev => ({ ...prev, evaluate: false }));
    }
  };
  
  const onExplainError = async () => {
    if (!errorMessage) {
      toast({ title: 'Error', description: 'Please enter an error message.', variant: 'destructive' });
      return;
    }
    setLoading(prev => ({ ...prev, error: true }));
    setErrorExplanation(null);
    try {
      const result = await handleExplainError(errorMessage, responseLanguage);
      setErrorExplanation({explanation: result.explanation, confidence: result.confidence});
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to Explain Error', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setLoading(prev => ({ ...prev, error: false }));
    }
  };
  
  const onSummarizeCode = async () => {
    if (!code) {
      toast({ title: 'Error', description: 'Please enter some code to summarize.', variant: 'destructive' });
      return;
    }
    setLoading(prev => ({ ...prev, summarize: true }));
    setSummary(null);
    try {
      const result = await handleSummarizeCode(code, responseLanguage);
      setSummary({summary: result.summary, confidence: result.confidence});
    } catch (error) {
      console.error(error);
      toast({ title: 'Failed to Summarize Code', description: (error as Error).message, variant: 'destructive' });
    } finally {
      setLoading(prev => ({ ...prev, summarize: false }));
    }
  };

  const handleNextQuestion = () => {
    if (quiz.currentQuestionIndex < quiz.questions.length - 1) {
      setQuiz(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        userAnswer: '',
        evaluation: null,
        score: null,
        confidence: null,
      }));
    }
  };

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Copied!', description: 'Code copied to clipboard.' });
  };
  
  const quizProgress = quiz.questions.length > 0 ? ((quiz.currentQuestionIndex + 1) / quiz.questions.length) * 100 : 0;

  return (
    <div className="flex flex-col min-h-dvh bg-background font-body text-foreground">
      <header className="px-8 py-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PolyglotProLogo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold font-headline text-primary">Polyglot Pro</h1>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-muted-foreground hidden md:block">Your AI-Powered Programming Tutor</p>
            <Select value={responseLanguage} onValueChange={setResponseLanguage}>
              <SelectTrigger className='w-48'>
                <Languages className="h-4 w-4" />
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                {supportedLanguages.map(lang => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isUserLoading ? (
              <Button variant="outline" size="icon" disabled>
                <Loader2 className="h-4 w-4 animate-spin" />
              </Button>
            ) : user ? (
              <Button variant="outline">
                <UserIcon className="mr-2 h-4 w-4" />
                {user.isAnonymous ? 'Anonymous User' : user.email}
              </Button>
            ) : (
              <Button onClick={() => initiateAnonymousSignIn(auth)}>
                <UserIcon className="mr-2 h-4 w-4" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 grid md:grid-cols-2 gap-6 lg:gap-8 p-4 lg:p-8">
        {/* Left Column */}
        <div className="flex flex-col gap-6 lg:gap-8">
          <Card className="flex-grow flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <FileCode2 className="h-6 w-6" />
                Code Input
              </CardTitle>
              <CardDescription>Enter your code snippet and select the language.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col gap-4">
              <div className="relative flex-grow">
                <Textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste your code here..."
                  className="h-full resize-none font-code text-sm"
                />
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={copyCode}>
                  <ClipboardCopy className="h-4 w-4" />
                </Button>
              </div>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {programmingLanguages.map(lang => (
                    <SelectItem key={lang} value={lang}>{lang.charAt(0).toUpperCase() + lang.slice(1)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
            <CardFooter className="grid grid-cols-2 sm:flex sm:flex-row gap-2">
              <Button onClick={onExplain} disabled={loading.explain} className="w-full">
                {loading.explain ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Explain Code
              </Button>
              <Button onClick={onFetchDocs} disabled={loading.docs} variant="secondary" className="w-full">
                {loading.docs ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BookOpen className="mr-2 h-4 w-4" />}
                Get Docs
              </Button>
              <Button onClick={onSummarizeCode} disabled={loading.summarize} variant="secondary" className="w-full">
                {loading.summarize ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BookText className="mr-2 h-4 w-4" />}
                Summarize
              </Button>
            </CardFooter>
          </Card>

          {docs && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <BookOpen className="h-6 w-6" />
                  Documentation
                </CardTitle>
                <CardDescription>Relevant documentation and examples for your code.</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible defaultValue="docs">
                  <AccordionItem value="docs">
                    <AccordionTrigger>Official Documentation</AccordionTrigger>
                    <AccordionContent className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap">{docs.documentation}</AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="examples">
                    <AccordionTrigger>Code Examples</AccordionTrigger>
                    <AccordionContent className="prose prose-sm max-w-none dark:prose-invert whitespace-pre-wrap font-code">{docs.codeExamples}</AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
              <CardFooter>
                <Button onClick={onGenerateQuiz} disabled={loading.quiz || !user} className="w-full" title={!user ? "Sign in to generate a quiz" : ""}>
                  {loading.quiz ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
                  Generate Quiz
                </Button>
              </CardFooter>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <TriangleAlert className="h-6 w-6 text-destructive" />
                Error Explainer
              </CardTitle>
              <CardDescription>Paste a compiler or runtime error to get an explanation.</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={errorMessage}
                onChange={(e) => setErrorMessage(e.target.value)}
                placeholder="Paste your error message here..."
                className="h-24 resize-none font-code text-sm"
              />
            </CardContent>
            <CardFooter>
              <Button onClick={onExplainError} disabled={loading.error} className="w-full">
                {loading.error ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Explain Error
              </Button>
            </CardFooter>
          </Card>

        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-6 lg:gap-8">
          <Card className="min-h-[200px]">
            <CardHeader>
              <CardTitle className="flex items-center justify-between font-headline text-primary">
                <div className='flex items-center gap-2'>
                  <Sparkles className="h-6 w-6" />
                  AI Tutor Explanation
                </div>
                {explanation?.confidence && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BadgePercent className="h-4 w-4" />
                    <span>{explanation.confidence.toFixed(0)}% Confident</span>
                  </div>
                )}
              </CardTitle>
              <CardDescription>Listen to the AI-generated explanation of your code.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading.explain && <p className="text-muted-foreground flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating explanation...</p>}
              {explanation && <p className="text-sm text-foreground">{explanation.explanation}</p>}
              {!loading.explain && !explanation && <p className="text-sm text-muted-foreground">Click "Explain Code" to get started.</p>}
            </CardContent>
            {audioUrl && (
              <CardFooter>
                <audio ref={audioRef} src={audioUrl} className="hidden" />
                <Button onClick={togglePlayPause} variant="outline" size="icon" disabled={!audioUrl}>
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
              </CardFooter>
            )}
          </Card>
          
          {summary && (
            <Card>
              <CardHeader>
                 <CardTitle className="flex items-center justify-between font-headline">
                    <div className='flex items-center gap-2'>
                      <BookText className="h-6 w-6" />
                      Code Summary
                    </div>
                  {summary.confidence && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BadgePercent className="h-4 w-4" />
                    <span>{summary.confidence.toFixed(0)}% Confident</span>
                  </div>
                )}
                </CardTitle>
                <CardDescription>A high-level summary of your code.</CardDescription>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none dark:prose-invert">
                {loading.summarize ? <p className="text-muted-foreground flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating summary...</p> : <p>{summary.summary}</p>}
              </CardContent>
            </Card>
          )}

          {errorExplanation && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between font-headline text-destructive">
                   <div className='flex items-center gap-2'>
                    <TriangleAlert className="h-6 w-6" />
                    Error Analysis
                  </div>
                  {errorExplanation.confidence && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BadgePercent className="h-4 w-4" />
                    <span>{errorExplanation.confidence.toFixed(0)}% Confident</span>
                  </div>
                )}
                </CardTitle>
                <CardDescription>Here's what might be wrong.</CardDescription>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none dark:prose-invert">
                {loading.error ? <p className="text-muted-foreground flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing error...</p> : <p>{errorExplanation.explanation}</p>}
              </CardContent>
            </Card>
          )}

          {quiz.questions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Lightbulb className="h-6 w-6" />
                  Quiz Time!
                </CardTitle>
                <CardDescription>Question {quiz.currentQuestionIndex + 1} of {quiz.questions.length}</CardDescription>
                <Progress value={quizProgress} className="mt-2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-medium">{quiz.questions[quiz.currentQuestionIndex]}</p>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Type your answer here..." 
                    value={quiz.userAnswer}
                    onChange={e => setQuiz(prev => ({...prev, userAnswer: e.target.value}))}
                    onKeyDown={e => e.key === 'Enter' && onEvaluateAnswer()}
                  />
                  <Button onClick={onEvaluateAnswer} disabled={loading.evaluate}>
                    {loading.evaluate ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit"}
                  </Button>
                </div>
              </CardContent>
              {quiz.evaluation && (
                <CardFooter className="flex flex-col items-start gap-4 bg-secondary/50 p-4 rounded-b-lg">
                  <div className="w-full flex justify-between items-center">
                    <h4 className="font-semibold text-primary">Feedback</h4>
                    {quiz.confidence && (
                       <div className="flex items-center gap-2 text-sm text-secondary-foreground">
                        <BadgePercent className="h-4 w-4" />
                        <span>{quiz.confidence.toFixed(0)}% Confident</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-secondary-foreground">{quiz.evaluation}</p>
                  {quiz.score && <p>Your score: {quiz.score}</p>}
                  {quiz.currentQuestionIndex < quiz.questions.length - 1 && (
                    <Button onClick={handleNextQuestion} className="ml-auto">
                      Next Question <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </CardFooter>
              )}
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
