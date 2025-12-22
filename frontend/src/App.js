import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search, Sparkles, Filter, Download, Heart, GitCompare, Moon, Sun,
  Zap, Box, Clock, PlayCircle, ChevronDown, ChevronRight, X, Copy,
  Check, ExternalLink, Loader2, BookOpen, Layers, ArrowRight, Star,
  TrendingUp, Code2, Workflow, RefreshCw, Plus, FolderOpen
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// API Service
const api = {
  async get(endpoint) {
    const response = await fetch(`${BACKEND_URL}/api${endpoint}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  async post(endpoint, data) {
    const response = await fetch(`${BACKEND_URL}/api${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
};

// Badge Component
const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    primary: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
    success: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
    warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
    danger: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

// Button Component
const Button = ({ children, variant = 'default', size = 'md', className = '', ...props }) => {
  const variants = {
    default: 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700',
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/25',
    ghost: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Select Component
const Select = ({ value, onChange, options, placeholder, className = '' }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={`px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${className}`}
  >
    <option value="all">{placeholder}</option>
    {options.map((opt) => (
      <option key={opt.value || opt} value={opt.value || opt}>
        {opt.label || opt}
      </option>
    ))}
  </select>
);

// Workflow Card Component
const WorkflowCard = ({ workflow, onView, onAddToCollection, isSelected, onSelect }) => {
  const complexityColors = {
    low: 'text-green-500',
    medium: 'text-amber-500',
    high: 'text-red-500',
  };

  const triggerIcons = {
    Webhook: <Zap className="w-4 h-4" />,
    Scheduled: <Clock className="w-4 h-4" />,
    Manual: <PlayCircle className="w-4 h-4" />,
    Triggered: <Workflow className="w-4 h-4" />,
  };

  return (
    <div
      data-testid={`workflow-card-${workflow.filename}`}
      className={`group relative bg-white dark:bg-gray-800 rounded-xl border transition-all duration-300 hover:shadow-xl hover:border-blue-400 dark:hover:border-blue-500 cursor-pointer ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-200 dark:border-gray-700'
      }`}
      onClick={() => onView(workflow)}
    >
      {/* Selection checkbox */}
      <div
        className="absolute top-3 left-3 z-10"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(workflow.filename);
        }}
      >
        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
          isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
        }`}>
          {isSelected && <Check className="w-3 h-3 text-white" />}
        </div>
      </div>

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <Badge variant={workflow.active ? 'success' : 'default'}>
              {workflow.active ? 'Active' : 'Inactive'}
            </Badge>
            <Badge variant="primary" className="flex items-center gap-1">
              {triggerIcons[workflow.trigger_type] || <Workflow className="w-3 h-3" />}
              {workflow.trigger_type}
            </Badge>
          </div>
          <div className={`flex items-center gap-1 ${complexityColors[workflow.complexity]}`}>
            <div className="flex">
              {[...Array(workflow.complexity === 'low' ? 1 : workflow.complexity === 'medium' ? 2 : 3)].map((_, i) => (
                <Box key={i} className="w-3 h-3" />
              ))}
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {workflow.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
          {workflow.description || 'No description available'}
        </p>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
          <span className="flex items-center gap-1">
            <Layers className="w-4 h-4" />
            {workflow.node_count} nodes
          </span>
          <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">
            {workflow.category}
          </span>
        </div>

        {/* Integrations */}
        {workflow.integrations?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {workflow.integrations.slice(0, 4).map((integration, i) => (
              <span
                key={i}
                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs text-gray-600 dark:text-gray-300"
              >
                {integration}
              </span>
            ))}
            {workflow.integrations.length > 4 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs text-gray-500">
                +{workflow.integrations.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Actions overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white dark:from-gray-800 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="primary"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              onView(workflow);
            }}
          >
            View Details
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCollection(workflow.filename);
            }}
          >
            <Heart className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

// AI Search Component
const AISearchBar = ({ onSearch, isSearching }) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = [
    'Send Slack notifications when GitHub issues are created',
    'Sync Google Sheets with Airtable automatically',
    'Create Discord alerts for new Stripe payments',
    'Backup emails to Google Drive daily',
    'Auto-post to Twitter when blog is published',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setShowSuggestions(false);
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            {isSearching ? (
              <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5 text-blue-500" />
            )}
          </div>
          <input
            data-testid="ai-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Describe what you want to automate... (AI-powered)"
            className="w-full pl-12 pr-32 py-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none text-lg transition-all"
          />
          <div className="absolute inset-y-0 right-2 flex items-center">
            <Button
              data-testid="ai-search-button"
              type="submit"
              variant="primary"
              disabled={isSearching || !query.trim()}
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search with AI
            </Button>
          </div>
        </div>
      </form>

      {/* Suggestions dropdown */}
      {showSuggestions && !query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl z-20 overflow-hidden">
          <div className="p-3 border-b border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">Try searching for:</p>
          </div>
          {suggestions.map((suggestion, i) => (
            <button
              key={i}
              className="w-full px-4 py-3 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors"
              onClick={() => {
                setQuery(suggestion);
                setShowSuggestions(false);
              }}
            >
              <ArrowRight className="w-4 h-4 text-gray-400" />
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Click outside to close */}
      {showSuggestions && (
        <div className="fixed inset-0 z-10" onClick={() => setShowSuggestions(false)} />
      )}
    </div>
  );
};

// Workflow Detail Modal
const WorkflowDetailModal = ({ workflow, onClose, onDownload }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [rawJson, setRawJson] = useState(null);
  const [diagram, setDiagram] = useState(null);
  const [similarWorkflows, setSimilarWorkflows] = useState([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const [detailRes, diagramRes, similarRes] = await Promise.all([
          api.get(`/workflows/${workflow.filename}`),
          api.get(`/workflows/${workflow.filename}/diagram`),
          api.get(`/workflows/${workflow.filename}/similar?limit=3`),
        ]);
        setRawJson(detailRes.raw_json);
        setDiagram(diagramRes.diagram);
        setSimilarWorkflows(similarRes.similar_workflows || []);
      } catch (err) {
        console.error('Error loading workflow details:', err);
      }
      setLoading(false);
    };
    loadDetails();
  }, [workflow.filename]);

  const copyToClipboard = async (text) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'diagram', label: 'Diagram', icon: Workflow },
    { id: 'json', label: 'JSON', icon: Code2 },
    { id: 'similar', label: 'Similar', icon: GitCompare },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {workflow.name}
              </h2>
              <div className="flex flex-wrap gap-2">
                <Badge variant={workflow.active ? 'success' : 'default'}>
                  {workflow.active ? 'Active' : 'Inactive'}
                </Badge>
                <Badge variant="primary">{workflow.trigger_type}</Badge>
                <Badge>{workflow.complexity} complexity</Badge>
                <Badge>{workflow.node_count} nodes</Badge>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                      Description
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300">
                      {workflow.description || 'No description available'}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                      Integrations ({workflow.integrations?.length || 0})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {workflow.integrations?.map((integration, i) => (
                        <Badge key={i} variant="primary">{integration}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                      Category
                    </h3>
                    <Badge>{workflow.category}</Badge>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="primary"
                      onClick={() => onDownload(workflow.filename)}
                    >
                      <Download className="w-4 h-4" />
                      Download JSON
                    </Button>
                    <Button
                      variant="default"
                      onClick={() => copyToClipboard(JSON.stringify(rawJson, null, 2))}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Copied!' : 'Copy JSON'}
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === 'diagram' && diagram && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 overflow-auto">
                  <pre className="mermaid text-sm">{diagram}</pre>
                </div>
              )}

              {activeTab === 'json' && rawJson && (
                <div className="relative">
                  <Button
                    size="sm"
                    variant="default"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(JSON.stringify(rawJson, null, 2))}
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <pre className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 overflow-auto text-sm text-gray-700 dark:text-gray-300 max-h-96">
                    {JSON.stringify(rawJson, null, 2)}
                  </pre>
                </div>
              )}

              {activeTab === 'similar' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Workflows with similar integrations:
                  </p>
                  {similarWorkflows.length > 0 ? (
                    similarWorkflows.map((wf, i) => (
                      <div
                        key={i}
                        className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700"
                      >
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">{wf.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{wf.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {wf.integrations?.slice(0, 5).map((int, j) => (
                            <Badge key={j} variant="default">{int}</Badge>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400">No similar workflows found</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// AI Results Panel
const AIResultsPanel = ({ results, onClose, onViewWorkflow }) => {
  if (!results) return null;

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-8 border border-blue-200 dark:border-blue-800 animate-slide-up">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500 rounded-xl">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">AI Analysis</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Based on: &ldquo;{results.query}&rdquo;</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/50 rounded-lg">
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl p-4 mb-4">
        <p className="text-gray-700 dark:text-gray-300">{results.ai_interpretation}</p>
      </div>

      {results.suggested_keywords?.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Suggested keywords:</p>
          <div className="flex flex-wrap gap-2">
            {results.suggested_keywords.map((kw, i) => (
              <Badge key={i} variant="primary">{kw}</Badge>
            ))}
          </div>
        </div>
      )}

      <p className="text-sm text-gray-600 dark:text-gray-400">
        {results.explanation}
      </p>

      <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-4">
        Found {results.total_found} matching workflows
      </p>
    </div>
  );
};

// Main App Component
function App() {
  const [darkMode, setDarkMode] = useState(() => 
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  const [stats, setStats] = useState(null);
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiResults, setAiResults] = useState(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [selectedWorkflows, setSelectedWorkflows] = useState(new Set());
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [filters, setFilters] = useState({
    trigger: 'all',
    complexity: 'all',
    category: 'all',
    integration: 'all',
  });

  // Toggle dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [statsRes, categoriesRes, integrationsRes] = await Promise.all([
          api.get('/stats'),
          api.get('/categories'),
          api.get('/integrations'),
        ]);
        setStats(statsRes);
        setCategories(categoriesRes.categories || []);
        setIntegrations(integrationsRes.integrations || []);
      } catch (err) {
        console.error('Error loading initial data:', err);
      }
    };
    loadInitialData();
  }, []);

  // Load workflows
  const loadWorkflows = useCallback(async (resetPage = false) => {
    setLoading(true);
    const currentPage = resetPage ? 1 : page;
    if (resetPage) setPage(1);

    try {
      const params = new URLSearchParams({
        q: searchQuery,
        trigger: filters.trigger,
        complexity: filters.complexity,
        category: filters.category,
        integration: filters.integration,
        page: currentPage,
        per_page: 20,
      });

      const res = await api.get(`/workflows?${params}`);
      setWorkflows(res.workflows || []);
      setTotalPages(res.pages || 1);
    } catch (err) {
      console.error('Error loading workflows:', err);
    }
    setLoading(false);
  }, [searchQuery, filters, page]);

  // Trigger workflow loading when dependencies change
  useEffect(() => {
    // Using an async IIFE to handle the async call
    const fetchWorkflows = async () => {
      await loadWorkflows();
    };
    fetchWorkflows();
  }, [searchQuery, filters.trigger, filters.complexity, filters.category, filters.integration, page]); // eslint-disable-line react-hooks/exhaustive-deps

  // AI Search
  const handleAISearch = async (query) => {
    setSearching(true);
    setAiResults(null);
    try {
      const res = await api.post('/ai-search', { query, max_results: 20 });
      setAiResults(res);
      setWorkflows(res.workflows || []);
    } catch (err) {
      console.error('AI search error:', err);
      // Fallback to regular search
      setSearchQuery(query);
    }
    setSearching(false);
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setAiResults(null);
    setPage(1);
  };

  // Download workflow
  const handleDownload = (filename) => {
    window.open(`${BACKEND_URL}/api/workflows/${filename}/download`, '_blank');
  };

  // Toggle workflow selection
  const toggleWorkflowSelection = (filename) => {
    setSelectedWorkflows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(filename)) {
        newSet.delete(filename);
      } else {
        newSet.add(filename);
      }
      return newSet;
    });
  };

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300`}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">AutoFlow</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">AI-Powered Automation</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {stats && (
                <div className="hidden md:flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <div className="font-bold text-blue-600 dark:text-blue-400">{stats.total?.toLocaleString()}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">Workflows</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-green-600 dark:text-green-400">{stats.unique_integrations}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">Integrations</div>
                  </div>
                </div>
              )}
              
              <button
                data-testid="theme-toggle"
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Find Your Perfect Automation
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Search {stats?.total?.toLocaleString() || '4,000+'} n8n workflows using natural language
          </p>

          {/* AI Search Bar */}
          <AISearchBar onSearch={handleAISearch} isSearching={searching} />

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm">
            {stats?.top_integrations?.slice(0, 5).map((int, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
                <TrendingUp className="w-4 h-4" />
                <span>{int.name}</span>
                <span className="text-blue-200">({int.count})</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* AI Results Panel */}
        {aiResults && (
          <AIResultsPanel
            results={aiResults}
            onClose={() => setAiResults(null)}
            onViewWorkflow={setSelectedWorkflow}
          />
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Filters:</span>
          </div>

          <Select
            value={filters.trigger}
            onChange={(v) => handleFilterChange('trigger', v)}
            options={['Webhook', 'Scheduled', 'Manual', 'Triggered']}
            placeholder="All Triggers"
          />

          <Select
            value={filters.complexity}
            onChange={(v) => handleFilterChange('complexity', v)}
            options={[
              { value: 'low', label: 'Low (≤5 nodes)' },
              { value: 'medium', label: 'Medium (6-15 nodes)' },
              { value: 'high', label: 'High (16+ nodes)' },
            ]}
            placeholder="All Complexity"
          />

          <Select
            value={filters.category}
            onChange={(v) => handleFilterChange('category', v)}
            options={categories}
            placeholder="All Categories"
          />

          <Select
            value={filters.integration}
            onChange={(v) => handleFilterChange('integration', v)}
            options={integrations.slice(0, 50).map(i => ({ value: i.name, label: `${i.name} (${i.count})` }))}
            placeholder="All Integrations"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilters({ trigger: 'all', complexity: 'all', category: 'all', integration: 'all' });
              setSearchQuery('');
              setAiResults(null);
            }}
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </Button>
        </div>

        {/* Selected workflows actions */}
        {selectedWorkflows.size > 0 && (
          <div className="flex items-center gap-4 mb-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
              {selectedWorkflows.size} workflow(s) selected
            </span>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                // Compare functionality
                console.log('Compare:', Array.from(selectedWorkflows));
              }}
            >
              <GitCompare className="w-4 h-4" />
              Compare
            </Button>
            <Button
              size="sm"
              variant="default"
              onClick={() => setSelectedWorkflows(new Set())}
            >
              Clear Selection
            </Button>
          </div>
        )}

        {/* Results count */}
        <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          {loading ? 'Loading...' : `Showing ${workflows.length} workflows`}
        </div>

        {/* Workflow Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl animate-shimmer" />
            ))}
          </div>
        ) : workflows.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflows.map((workflow) => (
              <WorkflowCard
                key={workflow.filename}
                workflow={workflow}
                onView={setSelectedWorkflow}
                onAddToCollection={() => console.log('Add to collection:', workflow.filename)}
                isSelected={selectedWorkflows.has(workflow.filename)}
                onSelect={toggleWorkflowSelection}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <FolderOpen className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">No workflows found</h3>
            <p className="text-gray-500 dark:text-gray-500">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="default"
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
            >
              Previous
            </Button>
            <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="default"
              disabled={page >= totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </main>

      {/* Workflow Detail Modal */}
      {selectedWorkflow && (
        <WorkflowDetailModal
          workflow={selectedWorkflow}
          onClose={() => setSelectedWorkflow(null)}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}

export default App;
