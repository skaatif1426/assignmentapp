"use client";

import { useState } from "react";
import { useTracker } from "@/hooks/use-tracker";
import { SubjectCard } from "@/components/SubjectCard";
import { TaskGroupView } from "@/components/TaskGroupView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Plus, GraduationCap, ChevronLeft, LayoutDashboard, Search, GraduationCap as CapIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { 
    data, 
    isLoaded, 
    addSubject, 
    deleteSubject, 
    addTaskGroup, 
    deleteTaskGroup, 
    addTaskItem, 
    updateTaskItem,
    toggleTaskItem, 
    deleteTaskItem,
    importAIBreakdown 
  } = useTracker();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectDesc, setNewSubjectDesc] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const selectedSubject = data.subjects.find(s => s.id === selectedSubjectId);

  const handleAddSubject = () => {
    if (newSubjectName.trim()) {
      addSubject(newSubjectName, newSubjectDesc);
      setNewSubjectName("");
      setNewSubjectDesc("");
      setIsAddSubjectOpen(false);
    }
  };

  const filteredSubjects = data.subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isLoaded) {
    return (
      <div className="max-w-6xl mx-auto p-8 space-y-8">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 sm:px-8 mx-auto">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setSelectedSubjectId(null)}>
            <div className="bg-primary p-2 rounded-lg">
              <CapIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-black text-primary tracking-tighter">Trackademy</span>
          </div>
          
          <div className="flex items-center gap-4">
            {!selectedSubjectId && (
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search subjects..." 
                  className="pl-10 w-64 bg-secondary/50 border-none h-9 focus-visible:ring-primary/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            )}
            <Dialog open={isAddSubjectOpen} onOpenChange={setIsAddSubjectOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-sm font-bold shadow-lg shadow-primary/20 rounded-lg">
                  <Plus className="h-4 w-4 mr-1" /> New Subject
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Add Subject</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold">Subject Name</label>
                    <Input 
                      placeholder="e.g., Medieval History" 
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold">Short Description</label>
                    <Textarea 
                      placeholder="Brief overview of the curriculum..." 
                      className="resize-none"
                      value={newSubjectDesc}
                      onChange={(e) => setNewSubjectDesc(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddSubjectOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddSubject} className="bg-primary">Create Subject</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 sm:px-8 py-8">
        {selectedSubject ? (
          <div className="max-w-5xl mx-auto space-y-6">
            <Button 
              variant="ghost" 
              className="text-primary hover:text-primary hover:bg-primary/10 mb-4 pl-0"
              onClick={() => setSelectedSubjectId(null)}
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Back to Dashboard
            </Button>
            
            <TaskGroupView 
              subject={selectedSubject}
              onAddTaskGroup={(name, type) => addTaskGroup(selectedSubject.id, name, type)}
              onDeleteTaskGroup={(groupId) => deleteTaskGroup(selectedSubject.id, groupId)}
              onAddTaskItem={(groupId, desc) => addTaskItem(selectedSubject.id, groupId, desc)}
              onUpdateTaskItem={(groupId, itemId, updates) => updateTaskItem(selectedSubject.id, groupId, itemId, updates)}
              onToggleTaskItem={(groupId, itemId) => toggleTaskItem(selectedSubject.id, groupId, itemId)}
              onDeleteTaskItem={(groupId, itemId) => deleteTaskItem(selectedSubject.id, groupId, itemId)}
              onImportAI={(groups) => importAIBreakdown(selectedSubject.id, groups)}
            />
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-extrabold flex items-center gap-3">
                <LayoutDashboard className="h-8 w-8 text-accent" />
                My Learning Dashboard
              </h2>
            </div>

            {filteredSubjects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSubjects.map((subject) => (
                  <SubjectCard 
                    key={subject.id} 
                    subject={subject} 
                    onClick={() => setSelectedSubjectId(subject.id)}
                    onDelete={() => deleteSubject(subject.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center bg-card/30 border-2 border-dashed rounded-[2rem] space-y-6">
                <div className="h-24 w-24 bg-secondary flex items-center justify-center rounded-3xl rotate-12 transition-transform hover:rotate-0 duration-500">
                  <GraduationCap className="h-12 w-12 text-primary" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Ready to start tracking?</h3>
                  <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                    Trackademy helps you organize complex subjects into simple, actionable steps. Add your first subject to begin.
                  </p>
                </div>
                <Button 
                  size="lg" 
                  onClick={() => setIsAddSubjectOpen(true)}
                  className="bg-primary hover:bg-primary/90 font-bold px-8 h-12 rounded-xl"
                >
                  <Plus className="h-5 w-5 mr-2" /> Create First Subject
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-12 border-t mt-auto">
        <div className="container mx-auto px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CapIcon className="h-4 w-4" />
            <span className="font-bold">Trackademy</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
