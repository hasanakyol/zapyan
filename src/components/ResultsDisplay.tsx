'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Globe, 
  FileText, 
  Brain, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Hash,
  Type,
  MessageSquare,
  Image,
  Download
} from 'lucide-react';
import { ScrapedPageData } from '@/lib/scraper';

interface ResultsDisplayProps {
  results: ScrapedPageData[];
}

const getSEOStatus = (analysis: string) => {
  const lines = analysis.split('\n');
  const positive = lines.filter(line => line.includes('✅')).length;
  const warning = lines.filter(line => line.includes('⚠️')).length;
  const negative = lines.filter(line => line.includes('❌')).length;
  
  if (positive >= 3 && negative === 0) return 'excellent';
  if (positive >= 2 && negative <= 1) return 'good';
  if (warning > 0 || negative <= 2) return 'needs-improvement';
  return 'poor';
};

const getSEOBadge = (status: string) => {
  switch (status) {
    case 'excellent':
      return <Badge className="bg-green-100 text-green-800 border-green-200">Excellent SEO</Badge>;
    case 'good':
      return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Good SEO</Badge>;
    case 'needs-improvement':
      return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Needs Improvement</Badge>;
    case 'poor':
      return <Badge className="bg-red-100 text-red-800 border-red-200">Poor SEO</Badge>;
    default:
      return <Badge variant="secondary">Unknown</Badge>;
  }
};

const AnalysisLine = ({ line }: { line: string }) => {
  if (line.includes('✅')) {
    return (
      <div className="flex items-start gap-2 text-green-700">
        <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span className="text-sm">{line.replace('✅ ', '')}</span>
      </div>
    );
  }
  if (line.includes('⚠️')) {
    return (
      <div className="flex items-start gap-2 text-yellow-700">
        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span className="text-sm">{line.replace('⚠️ ', '')}</span>
      </div>
    );
  }
  if (line.includes('❌')) {
    return (
      <div className="flex items-start gap-2 text-red-700">
        <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span className="text-sm">{line.replace('❌ ', '')}</span>
      </div>
    );
  }
  return <span className="text-sm text-gray-600">{line}</span>;
};

const PageCard = ({ page, index }: { page: ScrapedPageData; index: number }) => {
  const seoStatus = getSEOStatus(page.analysis);
  
  // Create tab configuration
  const tabs = [
    { value: 'overview', label: 'Overview', icon: Globe },
    { value: 'seo', label: 'SEO Analysis', icon: FileText },
    ...(page.headings ? [{ value: 'structure', label: 'Structure', icon: Hash }] : []),
    ...(page.aiSuggestions ? [{ value: 'ai', label: 'AI Suggestions', icon: Brain }] : []),
    ...(page.screenshotData ? [{ value: 'screenshot', label: 'Screenshot', icon: Image }] : []),
  ];
  
  return (
    <Card className="mb-6 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Globe className="w-5 h-5 flex-shrink-0" />
            <span>Page {index + 1}</span>
            {getSEOBadge(seoStatus)}
          </CardTitle>
          <CardDescription>
            <a 
              href={page.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline break-words text-sm"
            >
              {page.url}
            </a>
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="flex flex-wrap h-auto p-1 gap-1 bg-muted/50">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="flex items-center gap-1.5 text-xs sm:text-sm data-[state=active]:bg-background"
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          
          <TabsContent value="overview" className="mt-4 space-y-4">
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Type className="w-4 h-4 text-gray-600" />
                    <label className="text-sm font-semibold text-gray-700">Title</label>
                  </div>
                  <p className="text-sm text-gray-900 break-words">{page.title || 'No title'}</p>
                  <Badge variant="outline" className="text-xs mt-2">
                    {page.title?.length || 0} chars
                  </Badge>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-gray-600" />
                    <label className="text-sm font-semibold text-gray-700">Meta Description</label>
                  </div>
                  <p className="text-sm text-gray-900 break-words">{page.metaDescription || 'No description'}</p>
                  <Badge variant="outline" className="text-xs mt-2">
                    {page.metaDescription?.length || 0} chars
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4 text-gray-600" />
                    <label className="text-sm font-semibold text-gray-700">Meta Keywords</label>
                  </div>
                  <p className="text-sm text-gray-900 break-words">
                    {page.metaKeywords || 'None'}
                  </p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-gray-600" />
                    <label className="text-sm font-semibold text-gray-700">Status Code</label>
                  </div>
                  <Badge 
                    variant={page.statusCode === 200 ? "default" : "destructive"}
                    className="text-sm"
                  >
                    {page.statusCode}
                  </Badge>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="seo" className="mt-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 mb-3">SEO Analysis Results</h4>
              <div className="space-y-3">
                {page.analysis.split('\n').filter(line => line.trim()).map((line, idx) => (
                  <AnalysisLine key={idx} line={line} />
                ))}
              </div>
            </div>
          </TabsContent>
          
          {page.headings && (
            <TabsContent value="structure" className="mt-4">
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Hash className="w-4 h-4 text-gray-600" />
                    <h4 className="font-semibold text-gray-800">H1 Headings</h4>
                    <Badge variant="secondary" className="text-xs">{page.headings.h1.length}</Badge>
                  </div>
                  <div className="space-y-2">
                    {page.headings.h1.map((heading, idx) => (
                      <div key={idx} className="text-sm text-gray-700 p-2 bg-white rounded border border-gray-200">
                        {heading}
                      </div>
                    ))}
                    {page.headings.h1.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No H1 headings found</p>
                    )}
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Hash className="w-4 h-4 text-gray-600" />
                    <h4 className="font-semibold text-gray-800">H2 Headings</h4>
                    <Badge variant="secondary" className="text-xs">{page.headings.h2.length}</Badge>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {page.headings.h2.slice(0, 5).map((heading, idx) => (
                      <div key={idx} className="text-sm text-gray-700 p-2 bg-white rounded border border-gray-200">
                        {heading}
                      </div>
                    ))}
                    {page.headings.h2.length > 5 && (
                      <p className="text-xs text-gray-500 italic pt-1">
                        ...and {page.headings.h2.length - 5} more
                      </p>
                    )}
                    {page.headings.h2.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No H2 headings found</p>
                    )}
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Hash className="w-4 h-4 text-gray-600" />
                    <h4 className="font-semibold text-gray-800">H3 Headings</h4>
                    <Badge variant="secondary" className="text-xs">{page.headings.h3.length}</Badge>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {page.headings.h3.slice(0, 3).map((heading, idx) => (
                      <div key={idx} className="text-sm text-gray-700 p-2 bg-white rounded border border-gray-200">
                        {heading}
                      </div>
                    ))}
                    {page.headings.h3.length > 3 && (
                      <p className="text-xs text-gray-500 italic pt-1">
                        ...and {page.headings.h3.length - 3} more
                      </p>
                    )}
                    {page.headings.h3.length === 0 && (
                      <p className="text-sm text-gray-500 italic">No H3 headings found</p>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>
          )}
          
          {page.aiSuggestions && (
            <TabsContent value="ai" className="mt-4">
              <Alert className="mb-4 bg-blue-50 border-blue-200">
                <Brain className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  AI-powered suggestions using Qwen3-Coder to improve your SEO
                </AlertDescription>
              </Alert>
              
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Type className="w-4 h-4 text-blue-700" />
                    <h4 className="font-semibold text-blue-900">AI Suggested Title</h4>
                  </div>
                  <p className="text-sm text-blue-800 break-words mb-2">{page.aiSuggestions.suggestedTitle}</p>
                  <Badge variant="outline" className="text-xs bg-white">
                    {page.aiSuggestions.suggestedTitle.length} chars
                  </Badge>
                </div>
                
                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-green-700" />
                    <h4 className="font-semibold text-green-900">AI Suggested Description</h4>
                  </div>
                  <p className="text-sm text-green-800 break-words mb-2">{page.aiSuggestions.suggestedDescription}</p>
                  <Badge variant="outline" className="text-xs bg-white">
                    {page.aiSuggestions.suggestedDescription.length} chars
                  </Badge>
                </div>
                
                <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-purple-700" />
                    <h4 className="font-semibold text-purple-900">AI Reasoning</h4>
                  </div>
                  <p className="text-sm text-purple-800 leading-relaxed">{page.aiSuggestions.reasoning}</p>
                </div>
              </div>
            </TabsContent>
          )}

          {page.screenshotData && (
            <TabsContent value="screenshot" className="mt-4">
              <Alert className="mb-4 bg-purple-50 border-purple-200">
                <Image className="h-4 w-4 text-purple-600" />
                <AlertDescription className="text-purple-800">
                  Full-page screenshot captured with enhanced loading detection
                </AlertDescription>
              </Alert>
              
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-gray-800">Page Screenshot</h4>
                  <a
                    href={page.screenshotData}
                    download={`screenshot-${page.url.replace(/[^a-zA-Z0-9]/g, '_')}.png`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </a>
                </div>
                <div className="relative bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <img
                    src={page.screenshotData}
                    alt={`Screenshot of ${page.url}`}
                    className="w-full h-auto max-h-[600px] object-contain object-top"
                  />
                </div>
                <p className="text-xs text-gray-600 mt-3 text-center">
                  Screenshot captured at 1920x1080 resolution • Full-page content
                </p>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default function ResultsDisplay({ results }: ResultsDisplayProps) {
  const totalPages = results.length;
  const avgTitleLength = Math.round(
    results.reduce((sum, page) => sum + (page.title?.length || 0), 0) / totalPages
  );
  const avgDescLength = Math.round(
    results.reduce((sum, page) => sum + (page.metaDescription?.length || 0), 0) / totalPages
  );
  
  const seoScores = results.map(page => getSEOStatus(page.analysis));
  const excellentCount = seoScores.filter(score => score === 'excellent').length;
  const goodCount = seoScores.filter(score => score === 'good').length;
  const needsImprovementCount = seoScores.filter(score => score === 'needs-improvement').length;
  const poorCount = seoScores.filter(score => score === 'poor').length;

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pages Analyzed</p>
                <p className="text-2xl font-bold text-blue-600">{totalPages}</p>
              </div>
              <Globe className="w-8 h-8 text-blue-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Avg Title Length</p>
                <p className="text-2xl font-bold text-green-600">{avgTitleLength}</p>
              </div>
              <Type className="w-8 h-8 text-green-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Avg Desc Length</p>
                <p className="text-2xl font-bold text-purple-600">{avgDescLength}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-purple-200" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-indigo-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Good SEO Pages</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {excellentCount + goodCount}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-indigo-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SEO Score Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            SEO Score Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-green-50 rounded-lg p-4 text-center border border-green-200">
              <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-700">{excellentCount}</div>
              <div className="text-sm text-green-600 font-medium">Excellent</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-200">
              <CheckCircle className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-700">{goodCount}</div>
              <div className="text-sm text-blue-600 font-medium">Good</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 text-center border border-yellow-200">
              <AlertTriangle className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-yellow-700">{needsImprovementCount}</div>
              <div className="text-sm text-yellow-600 font-medium">Needs Work</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center border border-red-200">
              <XCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-red-700">{poorCount}</div>
              <div className="text-sm text-red-600 font-medium">Poor</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Individual Page Results */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Detailed Page Analysis</h3>
        {results.map((page, index) => (
          <PageCard key={page.url} page={page} index={index} />
        ))}
      </div>
    </div>
  );
}