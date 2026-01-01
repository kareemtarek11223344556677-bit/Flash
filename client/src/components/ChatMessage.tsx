import { type Message } from "@shared/schema";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";
import { Bot, User } from "lucide-react";
import { motion } from "framer-motion";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex w-full gap-4 px-4 py-8 group",
        isUser ? "bg-white" : "bg-zinc-50/50"
      )}
    >
      <div className="mx-auto flex w-full max-w-3xl gap-4 md:gap-6">
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-sm border shadow-sm",
            isUser 
              ? "bg-white text-zinc-500 border-zinc-200" 
              : "bg-primary text-primary-foreground border-primary"
          )}
        >
          {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </div>

        <div className="relative flex-1 overflow-hidden">
          <div className="mb-1 flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">
              {isUser ? "You" : "AI Assistant"}
            </span>
            {message.createdAt && (
              <span className="text-xs text-muted-foreground">
                {format(new Date(message.createdAt), "h:mm a")}
              </span>
            )}
          </div>
          
          <div className="prose prose-zinc prose-sm md:prose-base max-w-none dark:prose-invert break-words">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
