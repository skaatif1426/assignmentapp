"use client";

import { useTranslation } from "@/hooks/use-translation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Settings, Languages, Trash2, AlertTriangle } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Language } from "@/lib/translations";

export function SettingsDialog() {
  const { t, language, setLanguage } = useTranslation();

  const handleClearData = () => {
    localStorage.removeItem("trackademy_data");
    localStorage.removeItem("trackademy_notified_tasks");
    window.location.reload();
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl bg-secondary/50">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            {t('settings')}
          </DialogTitle>
          <DialogDescription>
            Manage your preferences and app data.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-8">
          {/* Language Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              <Languages className="h-4 w-4" />
              {t('language_selection')}
            </div>
            <RadioGroup 
              value={language} 
              onValueChange={(val) => setLanguage(val as Language)}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem value="en" id="en" className="peer sr-only" />
                <Label
                  htmlFor="en"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <span className="text-sm font-bold">English</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="hinglish" id="hinglish" className="peer sr-only" />
                <Label
                  htmlFor="hinglish"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <span className="text-sm font-bold">Hinglish</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Data Management */}
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              <Trash2 className="h-4 w-4" />
              {t('data_management')}
            </div>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full rounded-xl font-bold">
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t('clear_data')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    {t('clear_data')}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('clear_data_desc')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">{t('cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearData} className="bg-destructive hover:bg-destructive/90 rounded-xl">
                    {t('clear_data')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}