export interface GitHubFile {
  name: string;
  path: string;
  sha: string;
  size: number;
  download_url: string;
  type: 'file' | 'dir';
}

export interface ColoringPage {
  id: string;
  title: string;
  fileName: string;
  pdfUrl: string;
}
