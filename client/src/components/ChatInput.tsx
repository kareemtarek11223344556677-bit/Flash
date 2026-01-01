import { useState, useRef, useEffect } from "react";
import { SendHorizontal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || disabled) return;
    
    onSend(input);
    setInput("");
    
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  return (
    <div className="mx-auto w-full max-w-3xl p-4">
      <div className="relative flex items-end w-full p-3 bg-white border border-zinc-200 shadow-lg shadow-zinc-100/50 rounded-xl focus-within:ring-2 focus-within:ring-primary/10 focus-within:border-primary/50 transition-all duration-200">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message AI Assistant..."
          disabled={disabled}
          className="w-full max-h-[200px] bg-transparent border-none focus:ring-0 resize-none py-3 px-2 min-h-[52px] text-sm md:text-base placeholder:text-zinc-400 outline-none"
          rows={1}
        />
        <div className="pb-2 pr-1">
          <Button
            size="icon"
            onClick={() => handleSubmit()}
            disabled={!input.trim() || disabled}
            className={`
              h-8 w-8 rounded-lg transition-all duration-200
              ${!input.trim() || disabled 
                ? 'bg-zinc-100 text-zinc-400 hover:bg-zinc-100' 
                : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md'}
            `}
          >
            {disabled ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <SendHorizontal className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
      <div className="mt-2 text-center">
        <p className="text-xs text-zinc-400">
          AI can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  );
}
