/** Hands a file to the browser's download flow. */
export function saveFile(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers read the URL only after click() returns; iOS Safari waits until the user
  // confirms its download prompt. 40 s is the delay FileSaver.js settled on.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 40_000);
}
