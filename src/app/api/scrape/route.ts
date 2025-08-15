import { NextRequest, NextResponse } from 'next/server';
import FirecrawlApp from '@mendable/firecrawl-js';
import axios from 'axios';
import puppeteer from 'puppeteer';

interface ScrapedPageData {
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

class ServerScraper {
  private app: FirecrawlApp;
  private openrouterApiKey?: string;

  constructor(firecrawlApiKey: string, openrouterApiKey?: string) {
    this.app = new FirecrawlApp({ apiKey: firecrawlApiKey });
    this.openrouterApiKey = openrouterApiKey;
  }

  private extractMetaData(metadata: any): ScrapedPageData {
    let metaKeywords = '';
    
    if (metadata.keywords) {
      metaKeywords = Array.isArray(metadata.keywords) 
        ? metadata.keywords.join(', ') 
        : metadata.keywords;
    } else if (metadata.ogKeywords) {
      metaKeywords = metadata.ogKeywords;
    } else if (metadata.twitterKeywords) {
      metaKeywords = metadata.twitterKeywords;
    }

    const analysisPoints: string[] = [];
    
    if (!metaKeywords) {
      analysisPoints.push('❌ Meta keywords: Not present (common in modern SEO - many sites no longer use meta keywords as search engines ignore them)');
    } else {
      analysisPoints.push(`✅ Meta keywords: Present (${metaKeywords.split(',').length} keywords found)`);
    }

    const description = metadata.description || metadata.ogDescription || '';
    if (!description) {
      analysisPoints.push('❌ Meta description: Missing (important for SEO and social sharing)');
    } else if (description.length < 120) {
      analysisPoints.push(`⚠️ Meta description: Present but short (${description.length} chars - recommended 150-160 chars)`);
    } else if (description.length > 160) {
      analysisPoints.push(`⚠️ Meta description: Present but long (${description.length} chars - may be truncated in search results)`);
    } else {
      analysisPoints.push(`✅ Meta description: Optimal length (${description.length} chars)`);
    }

    const title = metadata.title || metadata.ogTitle || '';
    if (!title) {
      analysisPoints.push('❌ Title: Missing (critical SEO issue)');
    } else if (title.length < 30) {
      analysisPoints.push(`⚠️ Title: Present but short (${title.length} chars - recommended 30-60 chars)`);
    } else if (title.length > 60) {
      analysisPoints.push(`⚠️ Title: Present but long (${title.length} chars - may be truncated)`);
    } else {
      analysisPoints.push(`✅ Title: Optimal length (${title.length} chars)`);
    }

    if (metadata.ogTitle || metadata.ogDescription || metadata.ogImage) {
      analysisPoints.push('✅ Open Graph: Present (good for social media sharing)');
    } else {
      analysisPoints.push('❌ Open Graph: Missing (social media sharing may not display well)');
    }

    if (metadata.twitterCard || metadata.twitterTitle || metadata.twitterDescription) {
      analysisPoints.push('✅ Twitter Cards: Present');
    } else {
      analysisPoints.push('❌ Twitter Cards: Missing (Twitter sharing may not display optimally)');
    }

    const analysis = analysisPoints.join('\n');

    return {
      url: metadata.sourceURL || metadata.url || '',
      title: title,
      metaDescription: description,
      metaKeywords: metaKeywords,
      statusCode: metadata.statusCode || 0,
      analysis: analysis
    };
  }

  private async captureScreenshot(url: string): Promise<string | null> {
    try {
      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      
      const page = await browser.newPage();
      await page.setViewport({ width: 1920, height: 1080 });
      
      await page.goto(url, { 
        waitUntil: 'networkidle0',
        timeout: 60000 
      });

      // Wait for images to load
      await page.evaluate(async () => {
        const images = Array.from(document.images);
        await Promise.all(
          images.map((img: HTMLImageElement) => {
            if (img.complete) return Promise.resolve();
            
            return new Promise((resolve) => {
              img.addEventListener('load', resolve);
              img.addEventListener('error', resolve);
              setTimeout(resolve, 10000);
            });
          })
        );
      });

      await new Promise(resolve => setTimeout(resolve, 3000));

      const screenshotBuffer = await page.screenshot({
        fullPage: true,
        type: 'png'
      });

      await browser.close();

      const base64Screenshot = (screenshotBuffer as Buffer).toString('base64');
      return `data:image/png;base64,${base64Screenshot}`;

    } catch (error) {
      console.error(`Screenshot failed for ${url}:`, error);
      return null;
    }
  }

  private extractHeadingsFromMarkdown(markdown: string): { h1: string[]; h2: string[]; h3: string[] } {
    const h1Matches = markdown.match(/^# (.+)$/gm) || [];
    const h2Matches = markdown.match(/^## (.+)$/gm) || [];
    const h3Matches = markdown.match(/^### (.+)$/gm) || [];

    return {
      h1: h1Matches.map(h => h.replace(/^# /, '')),
      h2: h2Matches.map(h => h.replace(/^## /, '')),
      h3: h3Matches.map(h => h.replace(/^### /, ''))
    };
  }

  private async analyzeWithAI(pageData: {
    url: string;
    title: string;
    metaDescription: string;
    headings: { h1: string[]; h2: string[]; h3: string[] };
  }): Promise<{ suggestedTitle: string; suggestedDescription: string; reasoning: string } | null> {
    
    if (!this.openrouterApiKey) {
      return null;
    }

    try {
      const prompt = `Analyze this webpage and suggest better SEO title and meta description:

URL: ${pageData.url}
Current Title: "${pageData.title}"
Current Meta Description: "${pageData.metaDescription}"

Page Headings:
H1: ${pageData.headings.h1.join(', ') || 'None'}
H2: ${pageData.headings.h2.slice(0, 5).join(', ') || 'None'}
H3: ${pageData.headings.h3.slice(0, 3).join(', ') || 'None'}

Based on the content structure, suggest:
1. A better SEO title (30-60 characters)
2. A better meta description (150-160 characters)
3. Brief reasoning for your suggestions

Please respond in JSON format:
{
  "suggestedTitle": "Your suggested title here",
  "suggestedDescription": "Your suggested meta description here",
  "reasoning": "Brief explanation of why these suggestions are better"
}`;

      const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
        model: 'qwen/qwen-2.5-coder-32b-instruct',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      }, {
        headers: {
          'Authorization': `Bearer ${this.openrouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://github.com/firecrawl-scraper',
          'X-Title': 'Firecrawl SEO Analyzer'
        }
      });

      const aiResponse = response.data.choices[0].message.content;

      try {
        const parsed = JSON.parse(aiResponse);
        return {
          suggestedTitle: parsed.suggestedTitle || 'AI analysis failed',
          suggestedDescription: parsed.suggestedDescription || 'AI analysis failed',
          reasoning: parsed.reasoning || 'No reasoning provided'
        };
      } catch (parseError) {
        return {
          suggestedTitle: 'AI parsing failed',
          suggestedDescription: 'AI parsing failed',
          reasoning: aiResponse.substring(0, 200) + '...'
        };
      }

    } catch (error: any) {
      return {
        suggestedTitle: 'AI analysis failed',
        suggestedDescription: 'AI analysis failed',
        reasoning: `Error: ${error.message}`
      };
    }
  }

  async scrapeWebsite(options: {
    url: string;
    depth: number;
    aiAnalysis?: boolean;
    screenshots?: boolean;
  }): Promise<ScrapedPageData[]> {
    const { url, depth, aiAnalysis, screenshots } = options;
    
    try {
      const crawlOptions = {
        limit: depth,
        scrapeOptions: {
          formats: ['markdown' as 'markdown'],
          onlyMainContent: false,
          includeTags: ['title', 'meta'],
          excludeTags: ['script', 'style'],
        }
      };

      const crawlResponse = await this.app.crawlUrl(url, crawlOptions);

      if (!crawlResponse.success) {
        throw new Error(`Failed to crawl: ${crawlResponse.error}`);
      }

      const scrapedData: ScrapedPageData[] = [];
      
      if (crawlResponse.data) {
        for (let i = 0; i < crawlResponse.data.length; i++) {
          const page = crawlResponse.data[i];
          if (page.metadata) {
            const extractedData = this.extractMetaData(page.metadata);
            
            if (aiAnalysis) {
              const markdownContent = page.markdown || '';
              const headings = this.extractHeadingsFromMarkdown(markdownContent);
              extractedData.headings = headings;
              
              const aiSuggestions = await this.analyzeWithAI({
                url: extractedData.url,
                title: extractedData.title,
                metaDescription: extractedData.metaDescription,
                headings: headings
              });
              
              if (aiSuggestions) {
                extractedData.aiSuggestions = aiSuggestions;
              }
            }

            if (screenshots) {
              const screenshotData = await this.captureScreenshot(extractedData.url);
              if (screenshotData) {
                extractedData.screenshotData = screenshotData;
              }
            }
            
            scrapedData.push(extractedData);
          }
        }
      }

      return scrapedData;

    } catch (error: any) {
      if (error.statusCode === 429) {
        throw new Error('Rate limit exceeded! Your Firecrawl API plan has reached its limit.');
      } else if (error.statusCode === 401) {
        throw new Error('Authentication failed! Please check your Firecrawl API key.');
      } else if (error.statusCode === 400) {
        throw new Error('Bad request! Please check your URL and parameters.');
      } else {
        throw error;
      }
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, depth, firecrawlApiKey, openrouterApiKey, aiAnalysis, screenshots } = body;

    if (!url || !depth) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Use default API key if none provided
    const apiKey = firecrawlApiKey || 'fc-cc71ad972e674e71b22bad820aecfb42';

    const scraper = new ServerScraper(apiKey, openrouterApiKey);
    
    const results = await scraper.scrapeWebsite({
      url,
      depth,
      aiAnalysis,
      screenshots
    });

    return NextResponse.json({ success: true, data: results });

  } catch (error: any) {
    console.error('Scraping error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during scraping' },
      { status: 500 }
    );
  }
}
