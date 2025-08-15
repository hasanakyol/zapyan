'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Download, Globe, Brain, Image, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { ScrapedPageData, WebScraper } from '@/lib/scraper';
import ResultsDisplay from '@/components/ResultsDisplay';

export default function Home() {
  const [isConfigExpanded, setIsConfigExpanded] = useState(true);
  const [formData, setFormData] = useState({
    url: 'https://www.aviva.com',
    depth: 2,
    firecrawlApiKey: 'fc-cc71ad972e674e71b22bad820aecfb42',
    openrouterApiKey: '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',
    aiAnalysis: true,
    screenshots: true
  });

  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [results, setResults] = useState<ScrapedPageData[]>([]);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setProgress(0);
    setProgressMessage('Initializing...');
    setError('');
    setResults([]);
    setIsConfigExpanded(false); // Collapse the configuration

    try {
      const scraper = new WebScraper(formData.firecrawlApiKey, formData.openrouterApiKey);
      
      const scrapedData = await scraper.scrapeWebsite({
        url: formData.url,
        depth: formData.depth,
        firecrawlApiKey: formData.firecrawlApiKey,
        openrouterApiKey: formData.openrouterApiKey,
        aiAnalysis: formData.aiAnalysis,
        screenshots: formData.screenshots
      }, (message) => {
        setProgressMessage(message);
        setProgress(prev => Math.min(prev + 15, 90));
      });

      setResults(scrapedData);
      setProgress(100);
      setProgressMessage('Complete!');
      // Keep configuration collapsed after successful scrape
    } catch (err: any) {
      setError(err.message || 'An error occurred during scraping');
      setProgress(0);
      setProgressMessage('');
      setIsConfigExpanded(true); // Re-expand on error so user can fix settings
    } finally {
      setIsLoading(false);
    }
  };

  const downloadJSON = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `scraper-results-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const downloadCSV = () => {
    const csvContent = WebScraper.generateCSV(results);
    const dataUri = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
    const exportFileDefaultName = `scraper-results-${new Date().toISOString().split('T')[0]}.csv`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🔥 Zapyan Firecrawl
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Powerful web scraping with AI-powered SEO analysis. Extract metadata, analyze content, 
            and get intelligent suggestions for better search engine optimization.
          </p>
        </div>

        <div className="grid lg:grid-cols-1 gap-8">
          {/* Scraper Form */}
          <Card className={`shadow-lg overflow-hidden transition-all duration-300 ${
            (results.length > 0 || isLoading) ? 'hover:shadow-xl' : ''
          }`}>
            <CardHeader 
              className={`${(results.length > 0 || isLoading) ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''}`}
              onClick={() => {
                if (results.length > 0 || isLoading) {
                  setIsConfigExpanded(!isConfigExpanded);
                }
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Website Scraper Configuration
                  </CardTitle>
                  <CardDescription>
                    {!isConfigExpanded && (results.length > 0 || isLoading) ? (
                      <span className="flex items-center gap-2">
                        <span>Analyzing:</span>
                        <Badge variant="secondary" className="font-normal">
                          {formData.url}
                        </Badge>
                      </span>
                    ) : (
                      'Configure your scraping parameters and API keys'
                    )}
                  </CardDescription>
                </div>
                {(results.length > 0 || isLoading) && (
                  <div className="ml-4">
                    {isConfigExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <div
              className={`transition-all duration-300 ease-in-out ${
                isConfigExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
              }`}
            >
              <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="url">Website URL</Label>
                    <Input
                      id="url"
                      type="url"
                      placeholder="https://www.example.com"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="depth">Crawl Depth (Pages)</Label>
                    <Input
                      id="depth"
                      type="number"
                      min="1"
                      max="20"
                      value={formData.depth}
                      onChange={(e) => setFormData({ ...formData, depth: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="firecrawlKey">Firecrawl API Key (Optional)</Label>
                  <Input
                    id="firecrawlKey"
                    type="password"
                    placeholder="Using default key - enter your own to override"
                    value={formData.firecrawlApiKey}
                    onChange={(e) => setFormData({ ...formData, firecrawlApiKey: e.target.value })}
                  />
                  <p className="text-xs text-gray-500">
                    Leave as is to use the default key, or enter your own key from{' '}
                    <a href="https://firecrawl.dev" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      firecrawl.dev
                    </a>
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4" />
                        <Label htmlFor="aiAnalysis" className="font-medium">AI-Powered Analysis</Label>
                      </div>
                      <p className="text-sm text-gray-600">
                        Get intelligent SEO suggestions using Qwen3-Coder
                      </p>
                    </div>
                    <Switch
                      id="aiAnalysis"
                      checked={formData.aiAnalysis}
                      onCheckedChange={(checked) => setFormData({ ...formData, aiAnalysis: checked })}
                    />
                  </div>

                  {formData.aiAnalysis && (
                    <div className="space-y-2">
                      <Label htmlFor="openrouterKey">OpenRouter API Key (Optional)</Label>
                      <Input
                        id="openrouterKey"
                        type="password"
                        placeholder="sk-or-v1-..."
                        value={formData.openrouterApiKey}
                        onChange={(e) => setFormData({ ...formData, openrouterApiKey: e.target.value })}
                      />
                      <p className="text-xs text-gray-500">
                        Leave empty to use the default key. Get your key at{' '}
                        <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          openrouter.ai
                        </a>
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Image className="w-4 h-4" />
                        <Label htmlFor="screenshots" className="font-medium">Screenshot Capture</Label>
                      </div>
                      <p className="text-sm text-gray-600">
                        Capture full-page screenshots of each scraped page
                      </p>
                    </div>
                    <Switch
                      id="screenshots"
                      checked={formData.screenshots}
                      onCheckedChange={(checked) => setFormData({ ...formData, screenshots: checked })}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button 
                    type="submit" 
                    disabled={isLoading} 
                    className="flex-1"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Scraping...
                      </>
                    ) : (
                      'Start Scraping'
                    )}
                  </Button>
                  
                  {results.length > 0 && (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={downloadJSON}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        JSON
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={downloadCSV}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        CSV
                      </Button>
                    </div>
                  )}
                </div>
              </form>
            </CardContent>
            </div>
          </Card>

          {/* Progress */}
          {isLoading && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-gray-600">{progressMessage}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Results */}
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Scraping Results
                  <Badge variant="secondary">{results.length} pages</Badge>
                </CardTitle>
                <CardDescription>
                  Detailed analysis and SEO insights for each scraped page
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResultsDisplay results={results} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}