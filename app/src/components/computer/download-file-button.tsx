import { IconDownload } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

/** Offer the text of a file the Bot just saved as a browser download. */
export function DownloadFileButton({
  path,
  contents,
}: {
  path: string;
  contents: string;
}) {
  const filename = path.split(/[\\/]/).filter(Boolean).at(-1) || "download.txt";

  return (
    <Button
      aria-label={`Download ${filename}`}
      onClick={() => downloadTextFile(filename, contents)}
      size="xs"
      variant="outline"
    >
      <IconDownload aria-hidden data-icon="inline-start" />
      Download
    </Button>
  );
}

function downloadTextFile(filename: string, contents: string) {
  const url = URL.createObjectURL(
    new Blob([contents], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
