"use client";

import { useState } from "react";
import { useTracker } from "@/hooks/use-tracker";
import { useTranslation } from "@/hooks/use-translation";
import { SubjectCard } from "@/components/SubjectCard";
import { TaskGroupView } from "@/components/TaskGroupView";
import { TodayView } from "@/components/TodayView";
import { DashboardStats } from "@/components/DashboardStats";
import { DashboardInsights } from "@/components/DashboardInsights";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Plus, GraduationCap, ChevronLeft, LayoutDashboard, Search, GraduationCap as CapIcon, Sparkles, Clock, Languages } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type ViewMode = 'dashboard' | 'today';

export default function Home() {
  const { t, language, setLanguage } = useTranslation();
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

  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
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

  const handleSelectSubject = (id: string) => {
    setSelectedSubjectId(id);
    setViewMode('dashboard');
  };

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
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setSelectedSubjectId(null); setViewMode('dashboard'); }}>
            <div className="bg-primary p-2 rounded-lg">
              <CapIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-black text-primary tracking-tighter hidden xs:inline">{t('app_name')}</span>
          </div>
          
          <div className="flex items-center gap-4">
            {!selectedSubjectId && (
              <Tabs 
                value={viewMode} 
                onValueChange={(v) => setViewMode(v as ViewMode)}
                className="bg-secondary/50 p-1 rounded-xl"
              >
                <TabsList className="bg-transparent border-none">
                  <TabsTrigger value="dashboard" className="rounded-lg text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    <LayoutDashboard className="h-3.5 w-3.5 mr-1.5" /> {t('dashboard')}
                  </TabsTrigger>
                  <TabsTrigger value="today" className="rounded-lg text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
                    <Clock className="h-3.5 w-3.5 mr-1.5" /> {t('today')}
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {!selectedSubjectId && viewMode === 'dashboard' && (
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder={t('search_subjects')} 
                  className="pl-10 w-48 bg-secondary/50 border-none h-9 focus-visible:ring-primary/20 rounded-lg text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl bg-secondary/50">
                    <Languages className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setLanguage('en')} className={language === 'en' ? "bg-accent text-accent-foreground" : ""}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLanguage('hinglish')} className={language === 'hinglish' ? "bg-accent text-accent-foreground" : ""}>
                    Hinglish
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Dialog open={isAddSubjectOpen} onOpenChange={setIsAddSubjectOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 text-sm font-bold shadow-lg shadow-primary/20 rounded-xl">
                    <Plus className="h-4 w-4 mr-1" /> {t('new_subject')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black">{t('add_subject')}</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold uppercase tracking-tighter text-muted-foreground">{t('subject_name')}</label>
                      <Input 
                        placeholder="e.g., Medieval History" 
                        value={newSubjectName}
                        onChange={(e) => setNewSubjectName(e.target.value)}
                        className="rounded-lg"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold uppercase tracking-tighter text-muted-foreground">{t('subject_desc')}</label>
                      <Textarea 
                        placeholder="Brief overview of the curriculum..." 
                        className="resize-none rounded-lg"
                        value={newSubjectDesc}
                        onChange={(e) => setNewSubjectDesc(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddSubjectOpen(false)} className="rounded-lg">{t('cancel')}</Button>
                    <Button onClick={handleAddSubject} className="bg-primary rounded-lg font-bold">{t('create_subject')}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 sm:px-8 py-8">
        {selectedSubject ? (
          <div className="max-w-5xl mx-auto space-y-6">
            <Button 
              variant="ghost" 
              className="text-primary hover:text-primary hover:bg-primary/10 mb-4 pl-0 font-bold"
              onClick={() => setSelectedSubjectId(null)}
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> {t('back_to_dashboard')}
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
        ) : viewMode === 'today' ? (
          <TodayView 
            data={data} 
            onToggleTask={toggleTaskItem}
            onSelectSubject={handleSelectSubject}
          />
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="flex flex-col gap-1">
              <h2 className="text-3xl font-black flex items-center gap-3 tracking-tighter">
                <LayoutDashboard className="h-8 w-8 text-accent" />
                {t('learning_dashboard')}
              </h2>
              <p className="text-muted-foreground font-medium text-sm">{t('welcome_back')} {t('academic_overview')}</p>
            </div>

            <DashboardStats data={data} />
            <DashboardInsights data={data} />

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
              <div className="flex flex-col items-center justify-center py-32 text-center bg-card/30 border-2 border-dashed rounded-[3rem] space-y-8">
                <div className="relative">
                  <div className="h-24 w-24 bg-secondary flex items-center justify-center rounded-[2rem] rotate-12 transition-transform hover:rotate-0 duration-500">
                    <GraduationCap className="h-12 w-12 text-primary" />
                  </div>
                  <Sparkles className="absolute -top-2 -right-2 h-8 w-8 text-accent animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black tracking-tight">{t('ready_to_excel')}</h3>
                  <p className="text-muted-foreground font-medium max-w-md mx-auto">
                    {t('no_subjects')}
                  </p>
                </div>
                <Button 
                  size="lg" 
                  onClick={() => setIsAddSubjectOpen(true)}
                  className="bg-primary hover:bg-primary/90 font-black px-10 h-14 rounded-2xl shadow-xl shadow-primary/20 text-lg"
                >
                  <Plus className="h-6 w-6 mr-2" /> {t('start_first_subject')}
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="py-12 border-t mt-auto bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto px-8 flex flex-col sm:flex-row justify-between items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            <div className="bg-muted p-1.5 rounded-lg">
              <CapIcon className="h-4 w-4" />
            </div>
            <span className="font-black text-foreground">{t('app_name')}</span>
            <span className="font-medium opacity-60">&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-8 font-bold uppercase tracking-tighter text-[10px]">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors">Academic Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
