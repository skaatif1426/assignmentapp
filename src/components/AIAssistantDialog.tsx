"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Wand2, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { academicAssignmentBreakdown } from "@/ai/flows/academic-assignment-breakdown-flow";
import { useToast } from "@/hooks/use-toast";

interface AIAssistantDialogProps {
  subjectName: string;
  onImport: (groups: any[]) => void;
}

export function AIAssistantDialog({ subjectName, onImport }: AIAssistantDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [assignmentDescription, setAssignmentDescription] = useState("");
  const [suggestion, setSuggestion] = useState<any>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!assignmentDescription.trim()) return;
    
    setLoading(true);
    try {
      const result = await academicAssignmentBreakdown({ assignment: assignmentDescription });
      setSuggestion(result);
    } catch (error) {
      toast({
        title: "AI Error",
        description: "Failed to generate breakdown. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    if (suggestion) {
      onImport(suggestion.taskGroups);
      setOpen(false);
      setSuggestion(null);
      setAssignmentDescription("");
      toast({
        title: "Imported Successfully",
        description: "Your academic breakdown has been added to the subject.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="border-accent text-accent hover:bg-accent/10">
          <Wand2 className="h-4 w-4 mr-2" /> AI Assistant
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-accent" />
            Academic AI Assistant
          </DialogTitle>
          <DialogDescription>
            Tell me about a large assignment or topic in <strong>{subjectName}</strong>, and I'll break it down into actionable tasks.
          </DialogDescription>
        </DialogHeader>

        {!suggestion ? (
          <div className="space-y-4 py-4 flex-1 overflow-auto">
            <div className="space-y-2">
              <label className="text-sm font-semibold">What are you working on?</label>
              <Textarea 
                placeholder="e.g., A 2000-word research paper on Renaissance Art History, or studying for the final exam in Organic Chemistry..." 
                className="min-h-[150px] leading-relaxed"
                value={assignmentDescription}
                onChange={(e) => setAssignmentDescription(e.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground italic">
              AI will suggest structure based on common academic frameworks.
            </p>
          </div>
        ) : (
          <div className="py-4 space-y-4 flex-1 overflow-auto">
            <h4 className="font-bold text-lg text-primary">Suggested Breakdown</h4>
            <div className="space-y-4">
              {suggestion.taskGroups.map((group: any, idx: number) => (
                <div key={idx} className="bg-secondary/30 p-4 rounded-xl border">
                  <h5 className="font-bold text-accent mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> {group.name}
                  </h5>
                  <ul className="space-y-1.5 pl-6 list-disc text-sm">
                    {group.taskItems.map((item: any, iIdx: number) => (
                      <li key={iIdx} className="text-muted-foreground">{item.description}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          {suggestion ? (
            <>
              <Button variant="ghost" onClick={() => setSuggestion(null)}>Try Again</Button>
              <Button onClick={handleImport} className="bg-accent hover:bg-accent/90">Add to Subject</Button>
            </>
          ) : (
            <Button 
              onClick={handleGenerate} 
              disabled={loading || !assignmentDescription.trim()}
              className="bg-primary hover:bg-primary/90 min-w-[120px]"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Analyze Topic"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}