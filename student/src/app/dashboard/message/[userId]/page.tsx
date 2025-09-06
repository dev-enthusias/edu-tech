"use client";

import { useState, useRef, useEffect } from "react";
import { useUserStore } from "@/lib/userStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
// import io, { Socket } from "socket.io-client";
import { Message } from "@/types/Message";
import { User } from "@/types/User";
import { toast } from "sonner";
import { createMessage, getMessages } from "@/functions/Message";
import { getUserById } from "@/functions/User";

// let socket: Socket;

export default function ChatPage() {
    const { userId } = useParams();
    const { user, loadUserFromCookie } = useUserStore();
    const [otherUser, setOtherUser] = useState<User>();

    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [typing, setTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messageContainerRef = useRef<HTMLDivElement>(null);

    // useEffect(() => {
    //   if (user && otherUser) {
    //     socket = io({ path: "/socket.io" });
    //     socket.emit("join", user._id);
    //     socket.on("receiveMessage", (message: Message) => {
    //       setMessages((prev) => [...prev, message]);
    //     });
    //     return () => {
    //       socket.disconnect();
    //     };
    //   }
    // }, [user, otherUser]);

    useEffect(() => {
        if (!user) loadUserFromCookie();
    }, [user, loadUserFromCookie]);

    useEffect(() => {
        async function fetchData() {
            if (typeof userId !== "string") return;
            await Promise.all([
                getMessages(userId)
                    .then((messages) => setMessages(messages))
                    .catch((error) => toast.error((error as Error).message)),
                getUserById(userId)
                    .then((user) => setOtherUser(user))
                    .catch((error) => toast.error((error as Error).message)),
            ]);
        }
        fetchData();
    }, [userId]);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (typeof userId !== "string") return;
        if (!newMessage.trim()) return;
        if (user && otherUser) {
            await createMessage(userId, newMessage).then((message) => {
                setNewMessage("");
                setMessages([...messages, message]);
                getMessages(userId).then((messages) => setMessages(messages));
                // socket.emit("sendMessage", {
                //   ...messages,
                //   _id: message._id,
                // });
            });
        }
    };

    const formatTime = (date: Date | string) => {
        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };
    return (
        <div className="flex flex-col h-full w-full">
            <Card className="flex flex-col h-full bg-white">
                <CardHeader className="border-b flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={otherUser?.photo} />
                            <AvatarFallback>
                                {otherUser?.fullName
                                    .split(" ")
                                    .splice(0, 2)
                                    .map((n) => n[0])
                                    .join("")}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-lg">
                                {otherUser?.fullName}
                            </CardTitle>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="overflow-y-auto p-4">
                    <div className="space-y-4">
                        {messages.map((message, i) => {
                            const isCurrentUser =
                                message.sender._id === user?.userId._id;
                            const sender =
                                message.sender._id === user?.userId._id
                                    ? user.userId
                                    : otherUser;

                            return (
                                <div
                                    key={i}
                                    className={`flex ${
                                        isCurrentUser
                                            ? "justify-end"
                                            : "justify-start"
                                    }`}
                                >
                                    <div className="flex items-end gap-2 max-w-[80%]">
                                        {!isCurrentUser && (
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage
                                                    src={sender?.photo}
                                                />
                                                <AvatarFallback>
                                                    {sender?.fullName
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")}
                                                </AvatarFallback>
                                            </Avatar>
                                        )}

                                        <div
                                            className={`rounded-lg p-3 ${
                                                isCurrentUser
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-muted"
                                            }`}
                                        >
                                            <p className="break-words">
                                                {message.content}
                                            </p>
                                            <div className="flex justify-end items-center gap-1 mt-1">
                                                <span className="text-xs opacity-70">
                                                    {formatTime(
                                                        message.createdAt,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        {isCurrentUser && (
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage
                                                    src={sender?.photo}
                                                />
                                                <AvatarFallback>
                                                    {sender?.fullName
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")}
                                                </AvatarFallback>
                                            </Avatar>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />

                        {typing && (
                            <div className="flex justify-start">
                                <div className="flex items-end gap-2 max-w-[80%]">
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback>
                                            {otherUser?.fullName[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="rounded-lg p-3 bg-muted">
                                        <div className="flex space-x-1">
                                            <div
                                                className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                                                style={{
                                                    animationDelay: "0ms",
                                                }}
                                            ></div>
                                            <div
                                                className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                                                style={{
                                                    animationDelay: "300ms",
                                                }}
                                            ></div>
                                            <div
                                                className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
                                                style={{
                                                    animationDelay: "600ms",
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>

                <div className="p-4 border-t flex-shrink-0">
                    <form
                        className="flex items-center space-x-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSendMessage();
                        }}
                    >
                        <Input
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            className="flex-grow"
                        />
                        <Button type="submit" size="icon">
                            <Send className="h-4 w-4" />
                        </Button>
                    </form>
                </div>
            </Card>
        </div>
    );
}
