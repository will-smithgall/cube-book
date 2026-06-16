import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  Dialog,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Dispatch, SetStateAction, useRef } from "react";
import { FileUp } from "lucide-react";

export default function ImportSessionPopover({
  open,
  setOpen,
  handleFileUpload,
  loading,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  loading: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import CS Timer Session</DialogTitle>
          <DialogDescription>
            To create an import file, open your cstimer session statistics by clicking on solves header and clicking "Export
            CSV"
          </DialogDescription>
        </DialogHeader>
        {/* FILE UPLOAD */}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary hover:cursor-pointer">
              CLOSE
            </Button>
          </DialogClose>
          <Button
            variant="ghost"
            className="border-0 ring-1 ring-primary/50 text-primary hover:cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileUp />
            UPLOAD FILE
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              disabled={loading}
              onChange={handleFileUpload}
            />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
