import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type Message } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useChatHistory() {
  return useQuery({
    queryKey: [api.chat.history.path],
    queryFn: async () => {
      const res = await fetch(api.chat.history.path);
      if (!res.ok) throw new Error("Failed to fetch chat history");
      const data = await res.json();
      return api.chat.history.responses[200].parse(data);
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(api.chat.send.path, {
        method: api.chat.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        throw new Error("Failed to send message");
      }
      
      const data = await res.json();
      return api.chat.send.responses[200].parse(data);
    },
    onMutate: async (newContent) => {
      await queryClient.cancelQueries({ queryKey: [api.chat.history.path] });
      const previousMessages = queryClient.getQueryData<Message[]>([api.chat.history.path]);

      if (previousMessages) {
        const optimisticMessage: Message = {
          id: -Date.now(),
          content: newContent,
          role: "user",
          createdAt: new Date(),
        };

        queryClient.setQueryData<Message[]>(
          [api.chat.history.path],
          [...previousMessages, optimisticMessage]
        );
      }

      return { previousMessages };
    },
    onError: (err, _content, context) => {
      if (context?.previousMessages) {
        queryClient.setQueryData(
          [api.chat.history.path],
          context.previousMessages
        );
      }
      toast({
        title: "Error sending message",
        description: err.message,
        variant: "destructive",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.chat.history.path] });
    },
  });
}
