import { useState, useRef, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { MessageSquare, Send, Loader2, BarChart3, PieChart, LineChart, Table2 } from 'lucide-react';
import { askAI } from '@/lib/api';
import type { AIChatResponse } from '@/types/api';
import {
  BarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  response?: AIChatResponse;
}

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I can help you analyze your organization\'s data. Try asking:\n- "What\'s my total revenue?"\n- "Show me marketing campaigns by channel"\n- "List my top projects by revenue"\n- "What\'s my total bookings this month?"',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState<AIChatResponse | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setCurrentResponse(null);

    try {
      const response = await askAI(input.trim());
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer || 'Query executed successfully.',
        response,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setCurrentResponse(response);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Failed to process query'}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const renderChart = (response: AIChatResponse) => {
    if (!response.chart || !response.chart.data || response.chart.data.length === 0) {
      return null;
    }

    const { type, x, y, data } = response.chart;
    const chartData = data.map((row) => ({
      name: String(row[x] || ''),
      value: Number(row[y] || 0),
      [y]: Number(row[y] || 0),
    }));

    const colors = [
      'hsl(var(--chart-1))',
      'hsl(var(--chart-2))',
      'hsl(var(--chart-3))',
      'hsl(var(--chart-4))',
      'hsl(var(--chart-5))',
    ];

    const yLabel = y.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

    switch (type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={y} fill="hsl(var(--chart-1))" name={yLabel} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={y} stroke="hsl(var(--chart-1))" name={yLabel} />
            </RechartsLineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  const renderTable = (response: AIChatResponse) => {
    if (!response.table || !response.table.columns || response.table.columns.length === 0) {
      return null;
    }

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted">
            <tr>
              {response.table.columns.map((col, idx) => (
                <th
                  key={idx}
                  className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  {col.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-background divide-y divide-border">
            {response.table.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-muted/50">
                {row.map((cell, cellIdx) => (
                  <td key={cellIdx} className="px-4 py-3 whitespace-nowrap text-sm text-foreground">
                    {typeof cell === 'number' ? cell.toLocaleString() : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <DashboardLayout currentPage="AI Chat">
      <div className="flex h-[calc(100vh-8rem)] gap-4">
        {/* Chat Sidebar */}
        <div className="w-96 flex flex-col border-r border-border bg-card">
          {/* Chat Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">AI Chat</h2>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Ask questions about your data
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-3 py-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content Area - Response Display */}
        <div className="flex-1 overflow-y-auto">
          {currentResponse ? (
            <div className="space-y-6">
              {/* Answer */}
              {currentResponse.answer && (
                <Card className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">Answer</h3>
                      <p className="text-muted-foreground whitespace-pre-wrap">
                        {currentResponse.answer}
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {/* Chart */}
              {currentResponse.chart && (
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    {currentResponse.chart.type === 'bar' && <BarChart3 className="w-5 h-5 text-primary" />}
                    {currentResponse.chart.type === 'line' && <LineChart className="w-5 h-5 text-primary" />}
                    {currentResponse.chart.type === 'pie' && <PieChart className="w-5 h-5 text-primary" />}
                    <h3 className="font-semibold">
                      {currentResponse.chart.type.charAt(0).toUpperCase() + currentResponse.chart.type.slice(1)} Chart
                    </h3>
                  </div>
                  <div className="h-96">{renderChart(currentResponse)}</div>
                </Card>
              )}

              {/* Table */}
              {currentResponse.table && currentResponse.table.columns.length > 0 && (
                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Table2 className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">Data Table</h3>
                  </div>
                  {renderTable(currentResponse)}
                </Card>
              )}

              {/* Query Plan (Debug) */}
              {currentResponse.plan && process.env.NODE_ENV === 'development' && (
                <Card className="p-6 bg-muted/50">
                  <details>
                    <summary className="cursor-pointer text-sm text-muted-foreground">
                      Query Plan (Debug)
                    </summary>
                    <pre className="mt-2 text-xs overflow-auto">
                      {JSON.stringify(currentResponse.plan, null, 2)}
                    </pre>
                  </details>
                </Card>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Start a conversation</h3>
                <p className="text-muted-foreground">
                  Ask a question in the chat panel to see results here
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
