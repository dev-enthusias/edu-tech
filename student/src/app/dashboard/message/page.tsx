import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export default function EmptyChatPage() {
  return (
    <Card className="flex flex-col items-center justify-center h-full w-full">
      <CardContent className="flex flex-col items-center justify-center p-6 w-full">
        <MessageSquare className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold">No conversation selected</h2>
        <p className="text-muted-foreground text-center mt-2">
          Choose a conversation from the list or start a new one
        </p>
      </CardContent>
    </Card>
  );
}
