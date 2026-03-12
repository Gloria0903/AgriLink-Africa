import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useDetectDisease } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, UploadCloud, Leaf, Loader2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DiseaseDetection() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { getAuthHeaders } = useAuth();
  const { toast } = useToast();
  
  const detectMutation = useDetectDisease({
    request: { headers: getAuthHeaders() }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({ variant: "destructive", title: "Invalid file", description: "Please upload an image file." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      // Strip the data:image/...;base64, prefix for the API if needed, 
      // but usually the schema just says base64 encoded image. We'll send the whole data URI for simplicity.
      setBase64Image(result);
      // Reset previous results
      detectMutation.reset();
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleAnalyze = () => {
    if (!base64Image) return;
    detectMutation.mutate({ data: { imageBase64: base64Image } });
  };

  const result = detectMutation.data;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">AI Disease Detection</h1>
        <p className="text-muted-foreground mt-2">Upload a clear photo of a crop leaf to identify potential diseases and get treatment advice instantly.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Upload Section */}
        <Card className="border-border/50 shadow-md rounded-2xl overflow-hidden h-fit">
          <CardHeader className="bg-muted/30 border-b border-border/30">
            <CardTitle className="text-lg flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-primary" /> Image Upload
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {!imagePreview ? (
              <div 
                className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer
                  ${isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input type="file" className="hidden" accept="image/*" ref={fileInputRef} onChange={handleFileChange} />
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground mb-1">Click or drag image to upload</p>
                <p className="text-sm text-muted-foreground">JPEG, PNG up to 5MB</p>
                <p className="text-xs text-muted-foreground mt-4 italic">For best results, ensure the leaf is well-lit and in focus.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative rounded-xl overflow-hidden border border-border bg-black/5 aspect-video flex items-center justify-center">
                  <img src={imagePreview} alt="Preview" className="max-w-full max-h-full object-contain" />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => {setImagePreview(null); setBase64Image(null); detectMutation.reset();}}>
                      Change Image
                    </Button>
                  </div>
                </div>
                
                <Button 
                  className="w-full h-12 text-lg rounded-xl shadow-lg shadow-primary/20" 
                  onClick={handleAnalyze}
                  disabled={detectMutation.isPending || !!result}
                >
                  {detectMutation.isPending ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing Image...</>
                  ) : result ? (
                    <><CheckCircle2 className="mr-2 h-5 w-5" /> Analysis Complete</>
                  ) : (
                    "Analyze with AI"
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Section */}
        {detectMutation.isPending && (
          <Card className="border-border/50 shadow-md rounded-2xl flex flex-col items-center justify-center min-h-[400px]">
             <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
             <p className="text-lg font-medium text-foreground">Processing image via AI models...</p>
             <p className="text-sm text-muted-foreground">This usually takes a few seconds.</p>
          </Card>
        )}

        {result && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <Card className={`border-2 shadow-lg rounded-2xl overflow-hidden
              ${result.severity === 'high' ? 'border-destructive/50' : 
                result.severity === 'medium' ? 'border-accent/50' : 'border-green-500/50'}`}
            >
              <div className={`px-6 py-4 border-b flex justify-between items-center
                ${result.severity === 'high' ? 'bg-destructive/10' : 
                  result.severity === 'medium' ? 'bg-accent/10' : 'bg-green-50'}`}
              >
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
                    {result.severity === 'high' ? <AlertCircle className="w-4 h-4 text-destructive"/> : <CheckCircle2 className="w-4 h-4 text-green-600"/>}
                    Analysis Result
                  </p>
                  <h3 className="text-2xl font-bold text-foreground">{result.diseaseName}</h3>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-display font-bold text-primary">{Math.round(result.confidence * 100)}%</div>
                  <p className="text-xs text-muted-foreground uppercase">Confidence</p>
                </div>
              </div>
              
              <CardContent className="p-6 space-y-6">
                <div>
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2"><Info className="w-4 h-4 text-muted-foreground"/> Description</h4>
                  <p className="text-muted-foreground leading-relaxed bg-muted/30 p-3 rounded-lg border border-border/50">{result.description}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Recommended Treatment</h4>
                  <p className="text-foreground leading-relaxed p-4 rounded-xl bg-primary/5 border border-primary/20">{result.treatment}</p>
                </div>

                {result.preventionTips.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Prevention Tips</h4>
                    <ul className="space-y-2">
                      {result.preventionTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-muted-foreground">
                          <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
        
        {!result && !detectMutation.isPending && (
          <div className="hidden md:flex flex-col items-center justify-center text-center p-10 border-2 border-dashed border-border rounded-2xl bg-muted/20 opacity-70">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-6xl mb-4 shadow-inner">
              🌿
            </div>
            <h3 className="text-lg font-semibold text-foreground">Waiting for image</h3>
            <p className="text-sm text-muted-foreground mt-1">Upload a leaf photo and click Analyze to see results here.</p>
            <div className="mt-6 space-y-2 text-left w-full">
              {["Take a close-up photo of the affected leaf", "Ensure good lighting and focus", "Common crops: maize, tomato, potato, beans"].map((tip, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-green-500 mt-0.5">✓</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
