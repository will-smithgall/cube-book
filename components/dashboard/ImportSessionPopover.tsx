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
import { Dispatch, SetStateAction, useRef, useState, DragEvent } from "react";
import { FileUp, File } from "lucide-react";
import { toast } from "sonner";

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
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith(".csv")) {
      setSelectedFile(file.name);
      // Create a synthetic change event
      const dt = new DataTransfer();
      dt.items.add(file);
      if (fileInputRef.current) {
        fileInputRef.current.files = dt.files;
        fileInputRef.current.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else if (file && !file.name.endsWith(".csv")) {
      toast.warning("Invalid file type", { position: "top-right" });
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file.name);
    handleFileUpload(e);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import CS Timer Session</DialogTitle>
          <DialogDescription>
            1. Click solves header <br />
            2. Export CSV
          </DialogDescription>
        </DialogHeader>
        <div
          className={`flex flex-col items-center justify-center gap-3 border border-dashed p-8 transition-colors hover:cursor-pointer hover:bg-primary/20 ${
            dragOver ? "border-primary bg-primary/10" : "border-primary/30"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          {selectedFile ? (
            <>
              <File className="h-8 w-8 text-primary" />
              <span className="text-sm text-foreground">{selectedFile}</span>
            </>
          ) : (
            <>
              <FileUp className="h-8 w-8 text-primary/50" />
              <span className="text-sm text-muted-foreground">Drop a .csv file here or click to browse</span>
            </>
          )}
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" disabled={loading} onChange={onChange} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" className="border-0 ring-1 ring-primary/50 text-primary hover:cursor-pointer">
              CLOSE
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
