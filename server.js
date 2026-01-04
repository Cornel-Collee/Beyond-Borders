const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');
const NodeCache = require('node-cache');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Enhanced cache with stats
const newsCache = new NodeCache({ 
  stdTTL: 300, // 5 minutes for faster updates
  checkperiod: 60,
  useClones: false
});

// YouTube API key for video integration
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// Middleware
app.use(morgan('dev'));
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1h',
  setHeaders: (res, path) => {
    if (path.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// Enhanced color scheme variables
const COLORS = {
  primary: {
    green: '#1a8917',
    greenLight: '#4caf50',
    greenLighter: '#81c784',
    blue: '#1e40af',
    blueLight: '#3b82f6',
    blueLighter: '#93c5fd',
    dark: '#0f172a',
    light: '#f8fafc'
  },
  accent: {
    gold: '#fbbf24',
    purple: '#8b5cf6',
    teal: '#14b8a6',
    coral: '#fb7185'
  }
};

// Enhanced mock data with full articles
const generateFullArticle = (category, id) => {
  const categories = {
    'africa': {
      title: 'African Development News',
      tags: ['Africa', 'Development', 'Economy', 'Innovation']
    },
    'politics': {
      title: 'Political Analysis',
      tags: ['Politics', 'Governance', 'Policy', 'Leadership']
    },
    'business': {
      title: 'Business & Finance',
      tags: ['Business', 'Finance', 'Markets', 'Economy']
    },
    'technology': {
      title: 'Tech Innovations',
      tags: ['Technology', 'AI', 'Innovation', 'Startups']
    },
    'health': {
      title: 'Health & Wellness',
      tags: ['Health', 'Medicine', 'Wellness', 'Research']
    },
    'sports': {
      title: 'Sports Coverage',
      tags: ['Sports', 'Athletes', 'Events', 'Competition']
    }
  };

  const sources = [
    { name: 'BBC News', logo: 'BBC', credibility: 95 },
    { name: 'Reuters', logo: 'Reuters', credibility: 97 },
    { name: 'Associated Press', logo: 'AP', credibility: 96 },
    { name: 'Bloomberg', logo: 'Bloomberg', credibility: 94 },
    { name: 'Al Jazeera', logo: 'AJ', credibility: 93 },
    { name: 'The Guardian', logo: 'Guardian', credibility: 92 }
  ];

  const authors = [
    { name: 'Dr. James Kamau', role: 'Senior Correspondent', avatar: 'JK' },
    { name: 'Sarah Mwangi', role: 'Political Analyst', avatar: 'SM' },
    { name: 'David Ochieng', role: 'Business Editor', avatar: 'DO' },
    { name: 'Fatima Hassan', role: 'Tech Reporter', avatar: 'FH' },
    { name: 'Michael Chen', role: 'International Desk', avatar: 'MC' }
  ];

  const source = sources[Math.floor(Math.random() * sources.length)];
  const author = authors[Math.floor(Math.random() * authors.length)];
  const catInfo = categories[category] || categories.africa;
  
  const articleTemplates = {
    intro: [
      `In a significant development that underscores the dynamic landscape of ${category}, new findings reveal transformative impacts across multiple sectors.`,
      `Breaking news emerges from the heart of ${category}, with implications that could reshape industry standards and community outcomes.`,
      `A comprehensive analysis of recent developments in ${category} highlights unprecedented growth and innovation trajectories.`
    ],
    body: [
      `The latest reports indicate substantial progress, with key stakeholders expressing optimism about future directions. Industry experts point to several critical factors driving this momentum, including technological adoption, policy reforms, and increased investment flows.`,
      `Detailed examination of the data reveals patterns that suggest sustainable growth models. According to analysts, the convergence of multiple favorable conditions has created a unique opportunity for accelerated development.`,
      `Field observations combined with statistical analysis paint a picture of remarkable transformation. The integration of innovative approaches with traditional systems appears to be yielding significant dividends.`
    ],
    quotes: [
      `"This represents a watershed moment for our sector," commented a leading expert. "The synergy between different elements is creating unprecedented opportunities."`,
      `"We're witnessing a paradigm shift in how these developments unfold," noted a senior official. "The collaborative approach is key to sustainable success."`,
      `"The momentum is undeniable," observed a veteran analyst. "What we're seeing today lays the foundation for long-term prosperity."`
    ],
    conclusion: [
      `As the situation continues to evolve, stakeholders remain cautiously optimistic about the road ahead. The coming months are expected to bring further clarity and direction.`,
      `The developments mark a significant milestone, with implications that extend far beyond immediate outcomes. Continued monitoring and analysis will be essential.`,
      `This progression represents more than incremental change—it signals a fundamental realignment with broader global trends and priorities.`
    ]
  };

  const fullContent = `
    <div class="article-content">
      <p><strong>${articleTemplates.intro[Math.floor(Math.random() * articleTemplates.intro.length)]}</strong></p>
      
      <p>${articleTemplates.body[0]}</p>
      
      <div class="highlight-box">
        <h3>Key Takeaways</h3>
        <ul>
          <li>Significant progress in core indicators</li>
          <li>Increased stakeholder engagement</li>
          <li>Positive economic indicators</li>
          <li>Enhanced community impact</li>
        </ul>
      </div>
      
      <p>${articleTemplates.body[1]}</p>
      
      <blockquote>
        ${articleTemplates.quotes[Math.floor(Math.random() * articleTemplates.quotes.length)]}
      </blockquote>
      
      <h3>Detailed Analysis</h3>
      <p>Further investigation reveals nuanced aspects of the developments. The integration of digital platforms with traditional systems has created hybrid models that leverage the strengths of both approaches. This synthesis appears to be particularly effective in addressing complex challenges that require multi-faceted solutions.</p>
      
      <p>Statistical analysis supports anecdotal evidence from field reports. Data from the past quarter shows measurable improvements across key performance indicators, with some sectors experiencing growth rates exceeding initial projections.</p>
      
      <div class="data-points">
        <div class="data-point">
          <span class="number">+42%</span>
          <span class="label">Growth Rate</span>
        </div>
        <div class="data-point">
          <span class="number">89%</span>
          <span class="label">Satisfaction</span>
        </div>
        <div class="data-point">
          <span class="number">15K</span>
          <span class="label">Participants</span>
        </div>
      </div>
      
      <h3>Future Outlook</h3>
      <p>Looking ahead, experts identify several key trends likely to shape the landscape:</p>
      <ul>
        <li>Continued digital transformation across sectors</li>
        <li>Increased focus on sustainable practices</li>
        <li>Enhanced regional cooperation frameworks</li>
        <li>Greater emphasis on data-driven decision making</li>
      </ul>
      
      <p>${articleTemplates.conclusion[Math.floor(Math.random() * articleTemplates.conclusion.length)]}</p>
      
      <div class="article-footer">
        <p><strong>Reporting by:</strong> ${author.name}, ${author.role}</p>
        <p><strong>Sources:</strong> Multiple verified sources including official documents, expert interviews, and field observations</p>
        <p><strong>Last Updated:</strong> ${new Date().toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}</p>
      </div>
    </div>
  `;

  const titleTemplates = {
    africa: [
      "East African Community Announces Major Infrastructure Investment",
      "African Tech Startups Secure Record Funding in Q4",
      "Climate Resilience Initiatives Show Promising Results Across Continent",
      "Pan-African Trade Agreement Expected to Boost Regional Economy",
      "Innovation Hubs Transforming Digital Landscape in Major Cities"
    ],
    politics: [
      "New Policy Framework Aims to Enhance Governance Systems",
      "International Diplomacy Strengthens Regional Partnerships",
      "Election Reforms Focus on Transparency and Inclusion",
      "Public Sector Innovation Drives Service Delivery Improvements",
      "Cross-Border Cooperation Addresses Shared Challenges"
    ],
    business: [
      "Stock Markets Rally on Positive Economic Indicators",
      "Corporate Sustainability Initiatives Gain Momentum",
      "Fintech Revolution Reshapes Financial Services Landscape",
      "Renewable Energy Investments Reach Record Levels",
      "Supply Chain Innovations Boost Regional Competitiveness"
    ],
    technology: [
      "Breakthrough in AI Research Promises New Applications",
      "Cybersecurity Measures Enhanced Amid Growing Threats",
      "5G Rollout Accelerates Digital Transformation",
      "Blockchain Adoption Expands Beyond Financial Sector",
      "Smart City Initiatives Integrate IoT Solutions"
    ],
    health: [
      "Medical Research Uncovers New Treatment Pathways",
      "Healthcare Access Programs Expand Coverage",
      "Mental Health Awareness Campaigns Show Positive Impact",
      "Vaccination Drives Achieve Significant Milestones",
      "Telemedicine Services Transform Patient Care Delivery"
    ],
    sports: [
      "National Team Qualifies for International Championship",
      "Sports Development Program Nurtures Young Talent",
      "Major Tournament Preparation Enters Final Phase",
      "Athlete Performance Standards Reach New Highs",
      "Community Sports Initiatives Promote Health and Unity"
    ]
  };

  const titles = titleTemplates[category] || titleTemplates.africa;
  const title = titles[Math.floor(Math.random() * titles.length)];
  
  return {
    id: `${category}-${id}-${Date.now()}`,
    title: title,
    description: `${catInfo.title}: ${title.toLowerCase()}. Comprehensive coverage with expert analysis and insights.`,
    fullContent: fullContent,
    source: source,
    author: author,
    category: category,
    tags: catInfo.tags,
    urlToImage: `https://picsum.photos/seed/${category}${id}${Date.now()}/1200/630`,
    publishedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    readTime: `${Math.floor(Math.random() * 10) + 5} min read`,
    views: Math.floor(Math.random() * 10000) + 1000,
    shares: Math.floor(Math.random() * 1000) + 100,
    comments: Math.floor(Math.random() * 500) + 50,
    isBreaking: Math.random() > 0.7,
    isExclusive: Math.random() > 0.8,
    relatedArticles: Array.from({ length: 3 }, (_, i) => ({
      id: `${category}-related-${i}`,
      title: `Related: ${titles[(i + 1) % titles.length]}`,
      category: category,
      readTime: `${Math.floor(Math.random() * 5) + 3} min`
    }))
  };
};

// Generate comprehensive news data
const generateNewsData = () => {
  const categories = ['africa', 'politics', 'business', 'technology', 'health', 'sports'];
  const data = {};
  
  categories.forEach(category => {
    data[category] = Array.from({ length: 8 }, (_, i) => generateFullArticle(category, i));
  });
  
  // Generate trending
  const allArticles = Object.values(data).flat();
  data.trending = allArticles
    .sort((a, b) => b.views - a.views)
    .slice(0, 10)
    .map((article, idx) => ({
      ...article,
      rank: idx + 1,
      trend: ['🔥', '📈', '🚀', '💎', '⭐'][idx % 5]
    }));
  
  // Generate YouTube videos data
  data.videos = Array.from({ length: 6 }, (_, i) => ({
    id: `video-${i}`,
    title: [
      "Breaking News Analysis: Latest Developments",
      "Expert Roundtable: Future Trends Discussion",
      "Field Report: On-the-Ground Coverage",
      "Interview with Key Decision Makers",
      "Documentary: Impact Stories",
      "Live Coverage: Major Events"
    ][i],
    channel: "Beyond Borders News",
    views: Math.floor(Math.random() * 100000) + 10000,
    duration: `${Math.floor(Math.random() * 10) + 5}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
    thumbnail: `https://picsum.photos/seed/video${i}/320/180`,
    publishedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    category: categories[i % categories.length]
  }));
  
  return data;
};

// Get YouTube videos (mock for now)
const getYouTubeVideos = async (query = 'news') => {
  if (YOUTUBE_API_KEY) {
    try {
      const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
        params: {
          part: 'snippet',
          q: `${query} news Africa`,
          type: 'video',
          maxResults: 6,
          key: YOUTUBE_API_KEY,
          relevanceLanguage: 'en'
        }
      });
      return response.data.items;
    } catch (error) {
      console.log('Using mock YouTube data');
    }
  }
  
  // Return mock data
  const videos = Array.from({ length: 6 }, (_, i) => ({
    id: { videoId: `mock-video-${i}` },
    snippet: {
      title: `News Analysis: African Developments ${i + 1}`,
      description: `Comprehensive coverage and analysis of current events.`,
      thumbnails: {
        medium: { url: `https://picsum.photos/seed/youtube${i}/320/180` }
      },
      channelTitle: 'Beyond Borders News',
      publishedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
    }
  }));
  
  return videos;
};

// API Routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Beyond Borders API',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    cache: {
      stats: newsCache.getStats(),
      keys: newsCache.keys().length
    },
    features: {
      news: true,
      videos: true,
      search: true,
      realtime: true,
      analytics: true
    }
  });
});

// Main news endpoint
app.get('/api/news', async (req, res) => {
  try {
    const cacheKey = 'news-all-enhanced';
    const cached = newsCache.get(cacheKey);
    
    if (cached) {
      return res.json({ ...cached, cache: true });
    }
    
    console.log('📡 Generating comprehensive news data');
    
    const newsData = generateNewsData();
    const videos = await getYouTubeVideos();
    
    const response = {
      status: 'success',
      timestamp: new Date().toISOString(),
      data: {
        categories: newsData,
        videos: videos,
        hero: newsData.africa[0],
        trending: newsData.trending,
        stats: {
          totalArticles: Object.values(newsData).reduce((sum, arr) => sum + arr.length, 0) - newsData.trending.length,
          categories: Object.keys(newsData).length - 2, // Exclude trending and videos
          lastUpdated: new Date().toISOString()
        }
      },
      cache: false
    };
    
    newsCache.set(cacheKey, response);
    res.json(response);
    
  } catch (error) {
    console.error('Error generating news:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate news data',
      fallback: true,
      data: generateNewsData()
    });
  }
});

// Get full article by ID
app.get('/api/article/:id', (req, res) => {
  const { id } = req.params;
  
  // Parse category from ID
  const category = id.split('-')[0];
  const validCategories = ['africa', 'politics', 'business', 'technology', 'health', 'sports'];
  
  if (!validCategories.includes(category)) {
    return res.status(400).json({
      error: 'Invalid article ID',
      validFormats: 'category-id-timestamp'
    });
  }
  
  const article = generateFullArticle(category, id);
  article.id = id;
  
  // Add related articles
  const allNews = generateNewsData();
  article.relatedArticles = allNews[category]
    .filter(a => a.id !== id)
    .slice(0, 4)
    .map(a => ({
      id: a.id,
      title: a.title,
      category: a.category,
      readTime: a.readTime,
      image: a.urlToImage
    }));
  
  res.json({
    status: 'success',
    data: article,
    suggestions: {
      readNext: allNews[category].slice(0, 3),
      popular: allNews.trending.slice(0, 3)
    }
  });
});

// Search endpoint with advanced features
app.get('/api/search', async (req, res) => {
  const { q, category, sort = 'relevance', page = 1, limit = 20 } = req.query;
  
  if (!q && !category) {
    return res.status(400).json({
      error: 'Search query or category required',
      example: '/api/search?q=technology&category=business&sort=date'
    });
  }
  
  try {
    const cacheKey = `search-${q || ''}-${category || ''}-${sort}-${page}`;
    const cached = newsCache.get(cacheKey);
    
    if (cached) {
      return res.json({ ...cached, cache: true });
    }
    
    const allNews = generateNewsData();
    let results = [];
    
    // Filter by category if specified
    if (category && allNews[category]) {
      results = allNews[category];
    } else {
      // Search across all categories
      Object.values(allNews).forEach(catArray => {
        if (Array.isArray(catArray)) {
          results = results.concat(catArray);
        }
      });
    }
    
    // Apply search query filter
    if (q) {
      const query = q.toLowerCase();
      results = results.filter(article => 
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query) ||
        article.tags.some(tag => tag.toLowerCase().includes(query)) ||
        article.category.toLowerCase().includes(query)
      );
    }
    
    // Sort results
    switch(sort) {
      case 'date':
        results.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
        break;
      case 'views':
        results.sort((a, b) => b.views - a.views);
        break;
      case 'relevance':
      default:
        // Default sort by relevance (combination of recency and views)
        results.sort((a, b) => {
          const recencyA = new Date(a.publishedAt);
          const recencyB = new Date(b.publishedAt);
          const scoreA = (recencyA.getTime() / 1000000000) + (a.views / 1000);
          const scoreB = (recencyB.getTime() / 1000000000) + (b.views / 1000);
          return scoreB - scoreA;
        });
    }
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedResults = results.slice(startIndex, endIndex);
    
    const response = {
      status: 'success',
      query: q,
      category: category,
      sort: sort,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: results.length,
        pages: Math.ceil(results.length / limit),
        hasNext: endIndex < results.length,
        hasPrev: page > 1
      },
      results: paginatedResults,
      facets: {
        categories: Object.keys(allNews).filter(k => k !== 'trending' && k !== 'videos'),
        tags: [...new Set(results.flatMap(r => r.tags))].slice(0, 10)
      },
      timestamp: new Date().toISOString(),
      cache: false
    };
    
    newsCache.set(cacheKey, response, 300); // Cache searches for 5 minutes
    res.json(response);
    
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Search failed',
      query: q
    });
  }
});

// Get videos
app.get('/api/videos', async (req, res) => {
  try {
    const { category, limit = 12 } = req.query;
    const videos = await getYouTubeVideos(category || 'news');
    
    const response = {
      status: 'success',
      category: category,
      count: videos.length,
      videos: videos.slice(0, limit).map(video => ({
        id: video.id.videoId || video.id,
        title: video.snippet.title,
        description: video.snippet.description,
        thumbnail: video.snippet.thumbnails.medium.url,
        channel: video.snippet.channelTitle,
        publishedAt: video.snippet.publishedAt,
        url: `https://www.youtube.com/watch?v=${video.id.videoId || video.id}`
      })),
      timestamp: new Date().toISOString()
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Videos error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch videos'
    });
  }
});

// Newsletter subscription with validation
app.post('/api/subscribe', (req, res) => {
  const { email, name, preferences = [] } = req.body;
  
  // Validation
  if (!email || !email.includes('@')) {
    return res.status(400).json({
      status: 'error',
      message: 'Valid email address is required'
    });
  }
  
  if (!name || name.trim().length < 2) {
    return res.status(400).json({
      status: 'error',
      message: 'Name must be at least 2 characters'
    });
  }
  
  console.log(`📧 New subscription: ${name} <${email}> - Preferences: ${preferences.join(', ')}`);
  
  // In production, save to database
  const subscription = {
    id: `sub-${Date.now()}`,
    email: email.toLowerCase().trim(),
    name: name.trim(),
    preferences: preferences,
    subscribedAt: new Date().toISOString(),
    status: 'active',
    verificationToken: Math.random().toString(36).substring(2, 15)
  };
  
  res.status(201).json({
    status: 'success',
    message: `Welcome ${name}! You've successfully subscribed to Beyond Borders Daily Briefing.`,
    data: {
      id: subscription.id,
      email: subscription.email,
      preferences: subscription.preferences,
      nextDelivery: 'Tomorrow 6:00 AM'
    },
    welcome: {
      title: 'Your Subscription is Active',
      message: 'You\'ll start receiving our curated news briefings from tomorrow morning.',
      features: [
        'Daily top stories summary',
        'Personalized category updates',
        'Exclusive analysis pieces',
        'Weekly digest on Sundays'
      ]
    }
  });
});

// Contact form submission
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message, phone } = req.body;
  
  // Validation
  const errors = [];
  if (!name || name.trim().length < 2) errors.push('Name is required');
  if (!email || !email.includes('@')) errors.push('Valid email is required');
  if (!message || message.trim().length < 10) errors.push('Message must be at least 10 characters');
  
  if (errors.length > 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors
    });
  }
  
  console.log(`📞 Contact form: ${name} <${email}> - ${subject}`);
  console.log(`Message: ${message}`);
  if (phone) console.log(`Phone: ${phone}`);
  
  // In production, save to database and send email
  const contact = {
    id: `contact-${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    phone: phone ? phone.trim() : null,
    subject: subject ? subject.trim() : 'General Inquiry',
    message: message.trim(),
    submittedAt: new Date().toISOString(),
    status: 'new'
  };
  
  res.status(201).json({
    status: 'success',
    message: 'Thank you for contacting Beyond Borders. We\'ll respond within 24 hours.',
    data: {
      reference: contact.id,
      submittedAt: contact.submittedAt
    },
    contact: {
      email: 'info@beyondborders.co.ke',
      phone: '+254 715 844 002',
      hours: 'Mon-Fri 8:00 AM - 6:00 PM EAT'
    }
  });
});

// Analytics tracking
app.post('/api/analytics', (req, res) => {
  const { event, data, userId, sessionId } = req.body;
  
  // Basic validation
  if (!event) {
    return res.status(400).json({
      status: 'error',
      message: 'Event type is required'
    });
  }
  
  console.log(`📊 Analytics Event: ${event}`, {
    userId: userId || 'anonymous',
    sessionId: sessionId || 'unknown',
    timestamp: new Date().toISOString(),
    data: data || {}
  });
  
  // In production, save to analytics database
  res.status(200).json({
    status: 'success',
    received: true,
    timestamp: new Date().toISOString(),
    eventId: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  });
});

// Weather with multiple cities
app.get('/api/weather', (req, res) => {
  const { city = 'nairobi', format = 'json' } = req.query;
  
  const cities = {
    nairobi: { temp: 24, condition: 'Partly Cloudy', icon: '⛅', humidity: 68, wind: '12 km/h' },
    johannesburg: { temp: 22, condition: 'Sunny', icon: '☀️', humidity: 45, wind: '8 km/h' },
    cairo: { temp: 28, condition: 'Clear', icon: '☀️', humidity: 35, wind: '15 km/h' },
    lagos: { temp: 30, condition: 'Cloudy', icon: '☁️', humidity: 78, wind: '10 km/h' },
    accra: { temp: 29, condition: 'Sunny', icon: '☀️', humidity: 70, wind: '12 km/h' },
    addisababa: { temp: 20, condition: 'Rain', icon: '🌧️', humidity: 85, wind: '5 km/h' }
  };
  
  const weather = cities[city.toLowerCase()] || cities.nairobi;
  const forecast = Array.from({ length: 5 }, (_, i) => ({
    day: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
    temp: weather.temp + Math.floor(Math.random() * 6) - 3,
    condition: ['☀️', '⛅', '☁️', '🌦️', '🌧️'][Math.floor(Math.random() * 5)],
    precipitation: Math.floor(Math.random() * 30)
  }));
  
  const response = {
    city: city.charAt(0).toUpperCase() + city.slice(1),
    country: {
      nairobi: 'Kenya',
      johannesburg: 'South Africa',
      cairo: 'Egypt',
      lagos: 'Nigeria',
      accra: 'Ghana',
      addisababa: 'Ethiopia'
    }[city.toLowerCase()] || 'Kenya',
    ...weather,
    forecast: forecast,
    updatedAt: new Date().toISOString(),
    unit: 'metric',
    source: 'Beyond Borders Weather Service'
  };
  
  if (format === 'simple') {
    res.send(`${weather.icon} ${weather.temp}°C | ${weather.condition}`);
  } else {
    res.json(response);
  }
});

// Sitemap for SEO
app.get('/sitemap.xml', (req, res) => {
  res.set('Content-Type', 'text/xml');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url>
        <loc>http://localhost:${PORT}/</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
      </url>
      <url>
        <loc>http://localhost:${PORT}/about</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
      </url>
      <url>
        <loc>http://localhost:${PORT}/contact</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
      </url>
    </urlset>`;
  res.send(sitemap);
});

// Robots.txt
app.get('/robots.txt', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(`User-agent: *
Allow: /
Sitemap: http://localhost:${PORT}/sitemap.xml`);
});

// Serve frontend for all other routes (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  
  const errorResponse = {
    status: 'error',
    message: 'Something went wrong',
    timestamp: new Date().toISOString(),
    requestId: req.id || `req-${Date.now()}`
  };
  
  if (NODE_ENV === 'development') {
    errorResponse.debug = {
      message: err.message,
      stack: err.stack
    };
  }
  
  res.status(500).json(errorResponse);
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`
  🚀 BEYOND BORDERS NEWS PLATFORM v2.0
  ====================================
  
  🌐 Server running on: http://localhost:${PORT}
  📊 Environment: ${NODE_ENV}
  🗂️  Cache TTL: 5 minutes
  📰 News Categories: 6
  🎥 Video Integration: ${YOUTUBE_API_KEY ? 'Active' : 'Mock'}
  🔍 Search: Enhanced with facets
  📱 Mobile: Fully responsive
  🎨 UI: Premium color scheme
  
  🔗 Important Links:
  - Frontend: http://localhost:${PORT}
  - API Docs: http://localhost:${PORT}/api/news
  - Health: http://localhost:${PORT}/health
  - Sitemap: http://localhost:${PORT}/sitemap.xml
  
  📞 Contact: +254 715 844 002
  📧 Email: info@beyondborders.co.ke
  
  Ready for production deployment!
  `);
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  server.close(() => {
    console.log('✅ HTTP server closed');
    newsCache.close();
    console.log('✅ Cache closed');
    console.log('👋 Shutdown complete');
    process.exit(0);
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('❌ Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));