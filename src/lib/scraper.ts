export interface ScrapedPageData {
  url: string;
  title: string;
  metaDescription: string;
  metaKeywords: string;
  statusCode: number;
  screenshotData?: string;
  headings?: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  aiSuggestions?: {
    suggestedTitle: string;
    suggestedDescription: string;
    reasoning: string;
  };
  analysis: string;
}

export interface ScrapingOptions {
  url: string;
  depth: number;
  firecrawlApiKey: string;
  openrouterApiKey?: string;
  aiAnalysis?: boolean;
  screenshots?: boolean;
}

export class WebScraper {
  private firecrawlApiKey: string;
  private openrouterApiKey?: string;

  constructor(firecrawlApiKey: string, openrouterApiKey?: string) {
    this.firecrawlApiKey = firecrawlApiKey;
    this.openrouterApiKey = openrouterApiKey;
  }

  async scrapeWebsite(options: ScrapingOptions, onProgress?: (message: string) => void): Promise<ScrapedPageData[]> {
    const { url, depth, aiAnalysis, screenshots } = options;
    
    if (onProgress) onProgress(`Starting crawl of ${url} with depth limit of ${depth}`);
    
    try {
      if (onProgress) onProgress('Sending request to server...');
      
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          depth,
          firecrawlApiKey: this.firecrawlApiKey,
          openrouterApiKey: this.openrouterApiKey,
          aiAnalysis,
          screenshots
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error occurred');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Scraping failed');
      }

      if (onProgress) onProgress(`Analysis complete! Processed ${result.data.length} pages`);
      return result.data;

    } catch (error: any) {
      if (onProgress) onProgress('Error occurred');
      throw error;
    }
  }

  static generateCSV(data: ScrapedPageData[]): string {
    const headers = ['URL', 'Title', 'Title Length', 'Meta Description', 'Description Length', 'Meta Keywords', 'Status Code', 'Screenshot Available', 'AI Suggested Title', 'AI Suggested Description', 'AI Reasoning', 'H1 Count', 'H2 Count', 'H3 Count', 'SEO Analysis'];
    const csvRows = [headers.join(',')];

    for (const item of data) {
      const row = [
        `"${item.url.replace(/"/g, '""')}"`,
        `"${item.title.replace(/"/g, '""')}"`,
        `"${(item.title || '').length}"`,
        `"${item.metaDescription.replace(/"/g, '""')}"`,
        `"${item.metaDescription.length}"`,
        `"${item.metaKeywords.replace(/"/g, '""')}"`,
        item.statusCode.toString(),
        `"${item.screenshotData ? 'Yes' : 'No'}"`,
        `"${item.aiSuggestions?.suggestedTitle || 'N/A'}"`,
        `"${item.aiSuggestions?.suggestedDescription || 'N/A'}"`,
        `"${item.aiSuggestions?.reasoning.replace(/"/g, '""') || 'N/A'}"`,
        `"${item.headings?.h1?.length || 0}"`,
        `"${item.headings?.h2?.length || 0}"`,
        `"${item.headings?.h3?.length || 0}"`,
        `"${item.analysis.replace(/"/g, '""').replace(/\n/g, '; ')}"`
      ];
      csvRows.push(row.join(','));
    }

    return csvRows.join('\n');
  }
}