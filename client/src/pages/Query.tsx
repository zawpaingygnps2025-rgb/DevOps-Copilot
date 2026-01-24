import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useConversations, useCreateConversation, useChatStream, useConversation, useDeleteConversation, type Message } from "@/hooks/use-chat";
import { useClusters } from "@/hooks/use-clusters";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Plus, MessageSquare, Bot, User, Trash2, Cpu } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Query() {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [selectedCluster, setSelectedCluster] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Data Fetching
  const { data: conversations, isLoading: loadingConvos } = useConversations();
  const { data: activeConversation, isLoading: loadingMessages } = useConversation(activeId);
  const { data: clusters } = useClusters();
  
  // Mutations
  const { mutateAsync: createConversation } = useCreateConversation();
  const { mutate: deleteConversation } = useDeleteConversation();
  const { sendMessage, streamingMessage, isStreaming } = useChatStream(activeId || 0);

  // Initialize from URL params or create default
  const [location, setLocation] = useLocation();
  
  useEffect(() => {
    // If no conversations and not loading, create one
    if (!loadingConvos && conversations && conversations.length === 0) {
      handleNewChat();
    } else if (conversations && conversations.length > 0 && !activeId) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, loadingConvos, activeId]);

  // Parse cluster from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const clusterId = params.get("cluster");
    if (clusterId) setSelectedCluster(clusterId);
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeConversation?.messages, streamingMessage]);

  const handleNewChat = async () => {
    const chat = await createConversation("New Query");
    setActiveId(chat.id);
  };

  const handleSend = async () => {
    if (!input.trim() || !activeId) return;
    
    // Add cluster context if selected
    let content = input;
    if (selectedCluster) {
      const cluster = clusters?.find(c => c.id.toString() === selectedCluster);
      if (cluster) {
        content = `[Context: Cluster ${cluster.name} (${cluster.version || 'unknown'})]\n${input}`;
      }
    }
    
    setInput("");
    await sendMessage(content);
    
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-[calc(100vh-2rem)] gap-6">
      {/* Sidebar - Chat History */}
      <div className="hidden lg:flex w-64 flex-col gap-4 bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
        <Button 
          onClick={handleNewChat}
          className="bg-primary hover:bg-primary/90 text-white w-full justify-start gap-2 shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" /> New Query
        </Button>

        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {conversations?.map((chat) => (
            <div 
              key={chat.id}
              className={cn(
                "group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 border",
                activeId === chat.id 
                  ? "bg-slate-800 border-slate-700 text-white shadow-sm" 
                  : "hover:bg-slate-800/50 border-transparent text-slate-400 hover:text-slate-200"
              )}
              onClick={() => setActiveId(chat.id)}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageSquare className={cn("w-4 h-4 flex-shrink-0", activeId === chat.id ? "text-primary" : "text-slate-600")} />
                <span className="text-sm font-medium truncate">{chat.title}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 hover:bg-red-400/10"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(chat.id);
                  if (activeId === chat.id) setActiveId(null);
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/20">
        {/* Chat Header */}
        <div className="h-14 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-3">
            <Bot className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-white">DevOps Assistant</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <Select value={selectedCluster} onValueChange={setSelectedCluster}>
              <SelectTrigger className="w-[200px] bg-slate-950 border-slate-800 text-slate-200 h-9 font-mono text-xs">
                <Cpu className="w-3 h-3 mr-2 text-slate-500" />
                <SelectValue placeholder="Select Cluster Context" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
                <SelectItem value="">No Context</SelectItem>
                {clusters?.map(c => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Messages */}
        <div 
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth" 
          ref={scrollRef}
        >
          {(!activeConversation?.messages?.length && !isStreaming) && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 select-none pointer-events-none">
              <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-6 border border-slate-800">
                <Bot className="w-12 h-12 text-slate-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">How can I help you today?</h3>
              <p className="text-slate-400 max-w-sm">
                Ask about pod status, diagnose crash loops, or get help with kubectl commands.
              </p>
            </div>
          )}

          <AnimatePresence initial={false}>
            {activeConversation?.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isStreaming && (
              <MessageBubble 
                message={{
                  id: -1,
                  role: "assistant",
                  content: streamingMessage,
                  createdAt: new Date().toISOString()
                }} 
                isStreaming
              />
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <div className="relative max-w-4xl mx-auto">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                // Auto-grow
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your cluster..."
              className="bg-slate-900/50 border-slate-800 focus:border-primary/50 rounded-xl pr-14 min-h-[56px] max-h-[200px] py-4 text-slate-200 resize-none font-mono text-sm shadow-inner"
            />
            <Button
              disabled={!input.trim() || isStreaming}
              onClick={handleSend}
              size="icon"
              className="absolute right-2 bottom-2 bg-primary hover:bg-primary/90 text-white w-10 h-10 rounded-lg shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-600 font-mono">
              AI can make mistakes. Check important info.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, isStreaming = false }: { message: Message, isStreaming?: boolean }) {
  const isUser = message.role === "user";
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex gap-4 max-w-4xl mx-auto",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0 mt-1">
          <Bot className="w-5 h-5 text-primary" />
        </div>
      )}

      <div className={cn(
        "max-w-[85%] rounded-2xl p-4 shadow-md text-sm",
        isUser 
          ? "bg-primary text-primary-foreground rounded-tr-none" 
          : "bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none"
      )}>
        {isUser ? (
          <div className="whitespace-pre-wrap leading-relaxed font-medium">{message.content}</div>
        ) : (
          <div className="prose prose-invert max-w-none text-sm leading-relaxed">
            <ReactMarkdown>{message.content}</ReactMarkdown>
            {isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 bg-primary align-middle animate-pulse" />
            )}
          </div>
        )}
        
        <div className={cn(
          "text-[10px] mt-2 opacity-50 font-mono",
          isUser ? "text-primary-foreground" : "text-slate-500"
        )}>
          {format(new Date(message.createdAt), "HH:mm")}
        </div>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-slate-700 border border-slate-600 flex items-center justify-center shrink-0 mt-1">
          <User className="w-5 h-5 text-slate-300" />
        </div>
      )}
    </motion.div>
  );
}
