# 🔥 Zapyan Firecrawl

A powerful, modern web scraping and SEO analysis tool built with Next.js, TypeScript, and AI-powered insights. Zapyan Firecrawl helps you analyze websites for SEO optimization opportunities with intelligent suggestions powered by Qwen3-Coder AI.

## ✨ Features

### 🎯 Core Features
- **Deep Web Crawling**: Crawl websites up to specified depth with intelligent link following
- **SEO Analysis**: Comprehensive SEO evaluation with actionable insights
- **AI-Powered Suggestions**: Get intelligent title and description recommendations using Qwen3-Coder
- **Screenshot Capture**: Full-page screenshots of analyzed pages with enhanced loading detection
- **Batch Processing**: Analyze multiple pages in a single session
- **Export Options**: Download results as JSON or CSV for further analysis

### 📊 SEO Metrics
- Title tag analysis (length, relevance, optimization)
- Meta description evaluation
- Meta keywords detection
- Heading structure analysis (H1, H2, H3)
- Open Graph tags verification
- Twitter Card detection
- Status code monitoring

### 🎨 Modern UI/UX
- Beautiful, responsive design with Tailwind CSS
- Real-time progress tracking
- Interactive tabbed interface
- Mobile-optimized layout
- Dark mode ready components
- Smooth animations and transitions

## 🚀 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Web Scraping**: Firecrawl API
- **AI Analysis**: OpenRouter API with Qwen3-Coder model
- **Screenshot**: Puppeteer
- **Icons**: Lucide React
- **HTTP Client**: Axios

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18.0 or higher
- npm or yarn package manager
- Git

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/zapyan-firecrawl.git
   cd zapyan-firecrawl
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables** (optional)
   
   Create a `.env` file in the root directory:
   ```env
   FIRECRAWL_API_KEY=your_firecrawl_api_key
   OPENROUTER_API_KEY=your_openrouter_api_key
   ```

   > **Note**: The application includes default API keys for demo purposes, but it's recommended to use your own keys for production use.

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔑 API Keys

### Firecrawl API
- Get your API key at [firecrawl.dev](https://firecrawl.dev)
- Used for web scraping and content extraction
- Default demo key included (limited usage)

### OpenRouter API
- Get your API key at [openrouter.ai](https://openrouter.ai)
- Powers AI suggestions using Qwen3-Coder model
- Default demo key included (limited usage)

## 📖 Usage

1. **Enter Website URL**
   - Input the website you want to analyze
   - Set the crawl depth (number of pages to analyze)

2. **Configure Options**
   - **AI Analysis**: Toggle to enable/disable AI-powered suggestions
   - **Screenshots**: Toggle to capture full-page screenshots

3. **Start Analysis**
   - Click "Start Scraping" to begin the analysis
   - Monitor progress in real-time

4. **View Results**
   - **Overview Tab**: Basic SEO metrics and metadata
   - **SEO Analysis Tab**: Detailed SEO evaluation
   - **Structure Tab**: Heading hierarchy analysis
   - **AI Suggestions Tab**: Intelligent optimization recommendations
   - **Screenshot Tab**: Visual page capture

5. **Export Data**
   - Download as JSON for programmatic use
   - Download as CSV for spreadsheet analysis

## 🏗️ Project Structure

```
zapyan-firecrawl/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── scrape/
│   │   │       └── route.ts      # API endpoint for scraping
│   │   ├── globals.css           # Global styles
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Main page component
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   └── ResultsDisplay.tsx    # Results visualization
│   └── lib/
│       ├── scraper.ts            # Scraper class and utilities
│       └── utils.ts              # Helper functions
├── public/                       # Static assets
├── package.json                  # Dependencies
└── README.md                     # This file
```

## 🔧 Configuration

### Crawl Settings
- **Depth**: 1-20 pages (default: 2)
- **Timeout**: 60 seconds per page
- **Screenshot Resolution**: 1920x1080

### AI Model
- **Model**: qwen/qwen-2.5-coder-32b-instruct
- **Temperature**: 0.7
- **Max Tokens**: 500

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write meaningful commit messages
- Add appropriate comments for complex logic
- Update documentation as needed

## 🐛 Troubleshooting

### Common Issues

1. **API Rate Limits**
   - Solution: Use your own API keys instead of demo keys
   
2. **Screenshot Failures**
   - Solution: Ensure Puppeteer dependencies are installed
   - Run: `npx puppeteer browsers install chrome`

3. **Build Errors**
   - Solution: Clear cache and reinstall dependencies
   - Run: `rm -rf node_modules .next && npm install`

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Firecrawl](https://firecrawl.dev) for the powerful web scraping API
- [OpenRouter](https://openrouter.ai) for AI model access
- [shadcn/ui](https://ui.shadcn.com) for beautiful UI components
- [Vercel](https://vercel.com) for Next.js and hosting

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/zapyan-firecrawl/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/zapyan-firecrawl/discussions)
- **Email**: support@zapyan.com

---

<p align="center">Made with ❤️ by Zapyan Team</p>