import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Upload, FileText, Trash2, Search, Plus, Loader2 } from "lucide-react";
import { uploadDocument, getDocuments, deleteDocument, Document } from "../utils/api";

interface DocumentManagerProps {
  accessToken: string | null;
}

export function DocumentManager({ accessToken }: DocumentManagerProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Load documents when accessToken changes
  useEffect(() => {
    if (accessToken) {
      loadDocuments();
    } else {
      setDocuments([]);
    }
  }, [accessToken]);

  const loadDocuments = async () => {
    if (!accessToken) return;
    
    setIsLoading(true);
    try {
      const docs = await getDocuments(accessToken);
      setDocuments(docs);
    } catch (error) {
      console.error("Failed to load documents:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || !accessToken) return;

    setIsUploading(true);
    
    try {
      for (const file of Array.from(files)) {
        const document = await uploadDocument(file, accessToken);
        setDocuments(prev => [...prev, document]);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }

    // Reset the input
    event.target.value = "";
  };

  const handleDelete = async (id: string) => {
    if (!accessToken) return;
    
    try {
      await deleteDocument(id, accessToken);
      setDocuments(prev => prev.filter(doc => doc.id !== id));
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: Document["status"]) => {
    switch (status) {
      case "ready": return "bg-green-100 text-green-800";
      case "processing": return "bg-yellow-100 text-yellow-800";
      case "error": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-medium">Knowledge Base</h2>
            <p className="text-muted-foreground">Manage your document collection</p>
          </div>
          <div className="flex gap-2">
            <input
              type="file"
              id="file-upload"
              multiple
              accept=".pdf,.doc,.docx,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              onClick={() => document.getElementById("file-upload")?.click()}
              size="sm"
              disabled={!accessToken || isUploading}
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Documents
            </Button>
          </div>
        </div>
        
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="w-8 h-8 mx-auto animate-spin text-muted-foreground" />
            <p className="text-muted-foreground mt-2">Loading documents...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-8">
            {documents.length === 0 ? (
              <div className="space-y-4">
                <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                <div>
                  <h3 className="font-medium">
                    {accessToken ? "No documents uploaded" : "Sign in to upload documents"}
                  </h3>
                  <p className="text-muted-foreground">
                    {accessToken ? "Upload documents to build your knowledge base" : "Create an account to start building your RAG knowledge base"}
                  </p>
                </div>
                {accessToken && (
                  <Button onClick={() => document.getElementById("file-upload")?.click()}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Documents
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">No documents match your search</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocuments.map((doc) => (
              <Card key={doc.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium truncate">{doc.name}</h3>
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${getStatusColor(doc.status)}`}
                        >
                          {doc.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{doc.name.split('.').pop()?.toUpperCase()}</span>
                        <span>{(doc.size / 1024 / 1024).toFixed(1)} MB</span>
                        <span>{new Date(doc.uploadDate).toLocaleDateString()}</span>
                        {doc.status === "ready" && (
                          <span>{doc.chunkCount} chunks</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(doc.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t bg-muted/20">
        <div className="text-sm text-muted-foreground">
          <strong>{documents.filter(d => d.status === "ready").length}</strong> documents ready, 
          <strong> {documents.filter(d => d.status === "processing").length}</strong> processing
        </div>
      </div>
    </Card>
  );
}