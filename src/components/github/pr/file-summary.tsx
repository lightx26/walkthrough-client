import type { FileChange } from "@/types/github";

const statusColors: Record<string, string> = {
  added: "bg-green-500",
  removed: "bg-red-500",
  modified: "bg-yellow-500",
  renamed: "bg-blue-500",
  copied: "bg-blue-500",
  changed: "bg-yellow-500",
  unchanged: "bg-muted-foreground",
};

export function FileSummary({ files }: { files: FileChange[] }) {
  const totalAdditions = files.reduce((sum, f) => sum + f.additions, 0);
  const totalDeletions = files.reduce((sum, f) => sum + f.deletions, 0);

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          {files.length} file{files.length !== 1 ? "s" : ""} changed
        </span>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-green-600 font-medium">+{totalAdditions}</span>
          <span className="text-red-600 font-medium">-{totalDeletions}</span>
        </div>
      </div>
      <div className="space-y-1">
        {files.map((file) => (
          <div key={file.filename} className="flex items-center gap-2 text-xs">
            <span className={`size-2 shrink-0 rounded-full ${statusColors[file.status] ?? "bg-muted-foreground"}`} />
            <span className="truncate font-mono">{file.filename}</span>
            <span className="ml-auto shrink-0 text-muted-foreground">
              {file.additions > 0 && <span className="text-green-600">+{file.additions} </span>}
              {file.deletions > 0 && <span className="text-red-600">-{file.deletions}</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
