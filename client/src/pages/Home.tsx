import { useEffect, useRef } from "react";
import { useChatHistory, useSendMessage } from "@/hooks/use-chat";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";
import { Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: messages, isLoading, isError, refetch } = useChatHistory();
  const { mutate: sendMessage, isPending } = useSendMessage();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isPending]);

  const handleSend = (content: string) => {
    sendMessage(content);
  };

  if (isError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-zinc-50 p-4">
        <div className="rounded-full bg-destructive/10 p-4 text-destructive">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-semibold">Failed to load chat</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          Something went wrong while connecting to the server. Please try again.
        </p>
        <Button onClick={() => refetch()} variant="outline">
          Retry Connection
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-white/80 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary p-1.5 text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <h1 className="font-semibold text-sm tracking-tight">AI Assistant</h1>
          </div>
          <div className="text-xs text-muted-foreground font-medium px-2 py-1 bg-zinc-100 rounded-full">
            GPT-2 Inspired
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="relative flex-1 overflow-hidden">
        <div 
          ref={scrollRef}
          className="h-full overflow-y-auto scroll-smooth pb-32"
        >
          {isLoading ? (
            <div className="flex h-full items-center justify-center p-8">
              <div className="animate-pulse space-y-4 text-center">
                <div className="h-12 w-12 bg-zinc-200 rounded-full mx-auto mb-4"></div>
                <div className="h-4 w-32 bg-zinc-200 rounded mx-auto"></div>
              </div>
            </div>
          ) : messages && messages.length > 0 ? (
            <div className="flex flex-col min-h-full">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isPending && <TypingIndicator />}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-4 text-center">
              <div className="mb-6 rounded-2xl bg-zinc-50 p-6 shadow-sm border border-zinc-100">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="mb-2 text-lg font-semibold">How can I help you today?</h2>
                <p className="max-w-xs text-sm text-muted-foreground">
                  I can help you write code, draft emails, or explain complex concepts.
                </p>
              </div>
              
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 max-w-2xl w-full">
                {["Explain quantum computing", "Write a python script", "Draft a professional email", "Tell me a joke"].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="rounded-lg border bg-white px-4 py-3 text-left text-sm text-zinc-600 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300"
                  >
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Floating Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white to-transparent pt-10 pb-2">
          <ChatInput onSend={handleSend} disabled={isPending} />
        </div>
      </main>
    </div>
  );
}
