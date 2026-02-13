import { useState } from "react"
import { Button } from "@/components/ui/button"
import { MessageCircle, ChevronUp, Send } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { ClipLoader } from "react-spinners"

interface ChatData {
    title: string
    active: boolean
    canRequest: boolean
    introTitle: string
    introDetails: string
}

interface ChatCardProps {
    isDarkMode?: boolean
    chatData: ChatData
    onRequestChat: () => void
    isRequesting?: boolean
}

export function ChatCard({ isDarkMode = false, chatData, onRequestChat, isRequesting = false }: ChatCardProps) {
    const [isExpanded, setIsExpanded] = useState(false)

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50">
            <div className="max-w-6xl mx-auto px-4">
                <motion.div
                    initial={{ y: 100 }}
                    animate={{ y: 0 }}
                    className={`
                        rounded-t-3xl overflow-hidden shadow-2xl
                        ${isDarkMode
                            ? "bg-zinc-900/95 border-t border-x border-zinc-800"
                            : "bg-white/95 border-t border-x border-border/40"
                        }
                        backdrop-blur-xl
                    `}
                >
                    {/* Header - Always visible */}
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className={`
                            w-full px-6 py-4 flex items-center justify-between
                            ${isDarkMode ? "hover:bg-zinc-800/50" : "hover:bg-muted/50"}
                            transition-colors
                        `}
                    >
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 flex items-center justify-center">
                                    <MessageCircle className="h-5 w-5 text-white" />
                                </div>
                                {chatData.active && (
                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                                )}
                            </div>
                            <div className="text-left">
                                <h3 className={`font-semibold ${isDarkMode ? "text-white" : "text-foreground"}`}>
                                    {chatData.title}
                                </h3>
                                <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-muted-foreground"}`}>
                                    {chatData.canRequest ? "Send a chat invitation" : "Chat in progress"}
                                </p>
                            </div>
                        </div>
                        <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ChevronUp className={`h-5 w-5 ${isDarkMode ? "text-gray-400" : "text-muted-foreground"}`} />
                        </motion.div>
                    </button>

                    {/* Expandable Content */}
                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                            >
                                <div className={`px-6 pb-6 pt-2 border-t ${isDarkMode ? "border-zinc-800" : "border-border/40"}`}>
                                    <div className={`p-4 rounded-2xl ${isDarkMode ? "bg-zinc-800/50" : "bg-muted/30"}`}>
                                        <h4 className={`font-semibold mb-2 ${isDarkMode ? "text-white" : "text-foreground"}`}>
                                            {chatData.introTitle}
                                        </h4>
                                        <p className={`text-sm leading-relaxed ${isDarkMode ? "text-gray-300" : "text-muted-foreground"}`}>
                                            {chatData.introDetails}
                                        </p>
                                    </div>

                                    {chatData.canRequest && (
                                        <Button
                                            onClick={onRequestChat}
                                            disabled={isRequesting}
                                            className="w-full mt-4 h-12 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                                        >
                                            {isRequesting ? (
                                                <span className="flex items-center gap-2">
                                                    <ClipLoader size={16} color="#fff" />
                                                    Sending...
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-2">
                                                    <Send className="h-4 w-4" />
                                                    Send Chat Invitation
                                                </span>
                                            )}
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    )
}
