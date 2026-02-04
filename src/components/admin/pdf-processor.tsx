import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Progress } from "../ui/progress";
import { Alert, AlertDescription } from "../ui/alert";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";
import { FileText, Upload, CheckCircle, AlertCircle, FileCheck, BookOpen, Award } from "lucide-react";

interface ProcessingResult {
  questionsProcessed: number;
  answersProcessed: number;
  totalItems: number;
}

interface PDFProcessorProps {
  accessToken: string;
}

export function PDFProcessor({ accessToken }: PDFProcessorProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState("");

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf" || file.type === "text/plain" || file.name.endsWith('.txt')) {
        setSelectedFile(file);
        setError("");
        setResult(null);
      } else {
        setError("Please select a PDF or TXT file");
        setSelectedFile(null);
      }
    }
  };

  const processFile = async () => {
    if (!selectedFile) return;

    setProcessing(true);
    setProgress(0);
    setError("");
    setResult(null);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('fileName', selectedFile.name);

      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/admin/process-pdf`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to process file");
      }
    } catch (error) {
      console.error("PDF processing error:", error);
      setError("Failed to process file. Please try again.");
    } finally {
      setProcessing(false);
      setTimeout(() => setProgress(0), 2000);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setResult(null);
    setError("");
    setProgress(0);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          PDF Q&A Processor
        </CardTitle>
        <CardDescription>
          Upload PDF files containing IELTS Speaking questions and answers for automatic extraction and import
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* File Upload Section */}
        <div className="space-y-4">
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              
              <div>
                <h3 className="font-medium">Upload Q&A Document</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Support for PDF and TXT files containing IELTS Speaking questions and answers
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="file-upload" className="sr-only">Choose file</Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".pdf,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  onClick={() => document.getElementById('file-upload')?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Choose File
                </Button>
              </div>

              {selectedFile && (
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <FileCheck className="w-4 h-4" />
                  {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </div>
              )}
            </div>
          </div>

          {/* Processing Instructions */}
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2">Processing Guidelines</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Questions should be clearly marked (Q1, Question 1, Part 1, etc.)</p>
              <p>• Answers should follow questions or be marked (A1, Answer:, etc.)</p>
              <p>• The system will automatically detect IELTS parts and topics</p>
              <p>• Advanced vocabulary and key phrases will be extracted automatically</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Processing Controls */}
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button 
              onClick={processFile} 
              disabled={!selectedFile || processing}
              className="flex-1"
            >
              {processing ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Process & Import
                </>
              )}
            </Button>
            
            {(selectedFile || result) && (
              <Button variant="outline" onClick={resetUpload}>
                Reset
              </Button>
            )}
          </div>

          {/* Progress Bar */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing document...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Success Result */}
        {result && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <div className="font-medium">Processing completed successfully!</div>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    {result.questionsProcessed} questions imported
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    {result.answersProcessed} answers imported
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Total items processed: {result.totalItems}
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <Separator />

        {/* Format Examples */}
        <div className="space-y-4">
          <h4 className="font-medium">Supported Document Formats</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-lg p-4">
              <h5 className="font-medium mb-2">Question Format Examples</h5>
              <div className="space-y-2 text-sm font-mono">
                <div>Q1. Do you work or study?</div>
                <div>Question 2: Describe your hometown.</div>
                <div>Part 1: What's your job?</div>
                <div>1. Tell me about your family.</div>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4">
              <h5 className="font-medium mb-2">Answer Format Examples</h5>
              <div className="space-y-2 text-sm font-mono">
                <div>A1. I'm currently working as...</div>
                <div>Answer: Well, I work as a...</div>
                <div>I would say that my hometown...</div>
                <div>(Following the question directly)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Processing Tips */}
        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4">
          <h4 className="font-medium mb-2 text-blue-900 dark:text-blue-100">💡 Processing Tips</h4>
          <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            <p>• Ensure questions and answers are clearly separated</p>
            <p>• Use consistent formatting throughout the document</p>
            <p>• Include part numbers (1, 2, 3) for better categorization</p>
            <p>• High-quality answers will be automatically analyzed for key phrases and vocabulary</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}