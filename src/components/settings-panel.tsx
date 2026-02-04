import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Settings, Brain, Zap, Shield } from "lucide-react";
import { ErrorBoundary } from "./error-boundary";

interface SettingsPanelProps {
  settings: any;
  onSettingsChange: (settings: any) => void;
}

export function SettingsPanel({ settings: initialSettings, onSettingsChange }: SettingsPanelProps) {
  const [settings, setSettings] = useState({
    model: "deepseek-chat",
    temperature: [0.7],
    maxTokens: [2048],
    similarityThreshold: [0.8],
    maxDocuments: [5],
    enableCitations: true,
    enableStreaming: true,
    systemPrompt: "你是可达鸭，专业的雅思口语陪练老师。请根据学生的个人背景提供个性化的英语口语指导和雅思备考建议。",
  });

  useEffect(() => {
    if (initialSettings) {
      setSettings(prev => ({
        ...prev,
        model: initialSettings.model || prev.model,
        temperature: Array.isArray(initialSettings.temperature) ? initialSettings.temperature : [initialSettings.temperature || 0.7],
        maxTokens: Array.isArray(initialSettings.maxTokens) ? initialSettings.maxTokens : [initialSettings.maxTokens || 2048],
        maxDocuments: Array.isArray(initialSettings.maxDocuments) ? initialSettings.maxDocuments : [initialSettings.maxDocuments || 5],
        similarityThreshold: Array.isArray(initialSettings.similarityThreshold) ? initialSettings.similarityThreshold : [initialSettings.similarityThreshold || 0.8],
        enableCitations: initialSettings.enableCitations !== undefined ? initialSettings.enableCitations : prev.enableCitations,
        enableStreaming: initialSettings.enableStreaming !== undefined ? initialSettings.enableStreaming : prev.enableStreaming,
        systemPrompt: initialSettings.systemPrompt || prev.systemPrompt,
      }));
    }
  }, [initialSettings]);

  const handleSliderChange = (key: string, value: number[]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSwitchChange = (key: string, checked: boolean) => {
    setSettings(prev => ({ ...prev, [key]: checked }));
  };

  return (
    <Card className="h-full">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          <h2 className="font-medium">RAG Configuration</h2>
        </div>
        <p className="text-muted-foreground">Configure your RAG bot behavior</p>
      </div>

      <div className="p-4 space-y-6">
        {/* Model Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            <h3 className="font-medium">Model Settings</h3>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="model">Language Model</Label>
            <Select value={settings.model} onValueChange={(value) => setSettings(prev => ({ ...prev, model: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="deepseek-chat">🧠 DeepSeek Chat (Recommended)</SelectItem>
                <SelectItem value="deepseek-coder">💻 DeepSeek Coder</SelectItem>
                <SelectItem value="gpt-4">GPT-4</SelectItem>
                <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                <SelectItem value="claude-3">Claude 3</SelectItem>
                <SelectItem value="llama-2">Llama 2</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Temperature</Label>
              <Badge variant="secondary">{settings.temperature[0]}</Badge>
            </div>
            <Slider
              value={settings.temperature}
              onValueChange={(value) => handleSliderChange("temperature", value)}
              max={2}
              min={0}
              step={0.1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Controls randomness in responses (0 = deterministic, 2 = very creative)
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Max Tokens</Label>
              <Badge variant="secondary">{settings.maxTokens[0]}</Badge>
            </div>
            <Slider
              value={settings.maxTokens}
              onValueChange={(value) => handleSliderChange("maxTokens", value)}
              max={4096}
              min={256}
              step={256}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Maximum length of generated responses
            </p>
          </div>
        </div>

        {/* Retrieval Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <h3 className="font-medium">Retrieval Settings</h3>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Similarity Threshold</Label>
              <Badge variant="secondary">{settings.similarityThreshold[0]}</Badge>
            </div>
            <Slider
              value={settings.similarityThreshold}
              onValueChange={(value) => handleSliderChange("similarityThreshold", value)}
              max={1}
              min={0}
              step={0.1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Minimum similarity score for relevant documents
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Max Documents</Label>
              <Badge variant="secondary">{settings.maxDocuments[0]}</Badge>
            </div>
            <Slider
              value={settings.maxDocuments}
              onValueChange={(value) => handleSliderChange("maxDocuments", value)}
              max={10}
              min={1}
              step={1}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Maximum number of documents to retrieve per query
            </p>
          </div>
        </div>

        {/* System Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <h3 className="font-medium">System Settings</h3>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Enable Citations</Label>
              <p className="text-xs text-muted-foreground">Show source documents in responses</p>
            </div>
            <Switch
              checked={settings.enableCitations}
              onCheckedChange={(checked) => handleSwitchChange("enableCitations", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Enable Streaming</Label>
              <p className="text-xs text-muted-foreground">Stream responses as they're generated</p>
            </div>
            <Switch
              checked={settings.enableStreaming}
              onCheckedChange={(checked) => handleSwitchChange("enableStreaming", checked)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="system-prompt">System Prompt</Label>
            <Textarea
              id="system-prompt"
              value={settings.systemPrompt}
              onChange={(e) => setSettings(prev => ({ ...prev, systemPrompt: e.target.value }))}
              placeholder="Enter system prompt..."
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              Instructions that guide the AI's behavior and response style
            </p>
          </div>
        </div>

        <div className="pt-4 border-t">
          <Button 
            className="w-full"
            onClick={() => onSettingsChange({
              model: settings.model,
              temperature: settings.temperature[0],
              maxTokens: settings.maxTokens[0],
              maxDocuments: settings.maxDocuments[0],
              similarityThreshold: settings.similarityThreshold[0],
              enableCitations: settings.enableCitations,
              enableStreaming: settings.enableStreaming,
              systemPrompt: settings.systemPrompt,
            })}
          >
            Save Configuration
          </Button>
        </div>
      </div>
    </Card>
  );
}