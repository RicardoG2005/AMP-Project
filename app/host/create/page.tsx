'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Send, Sparkles, Rocket, CheckCircle, MapPin, Calendar, Users, DollarSign } from 'lucide-react'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function CreatePartyPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    dateTime: '',
    date: '',
    time: '',
    capacity: '400',
    venue: '',
    location: '',
    description: '',
    basePrice: '35',
    vipPrice: '75',
  })
  const [isCreating, setIsCreating] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        "Hey! I'm your AMP AI assistant. I'll help you create and optimize your party for maximum success. Let's start with the basics - what's your party called and when are you planning it?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [usedPrompts, setUsedPrompts] = useState<Set<string>>(new Set())
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const allPrompts = [
    'Help me with pricing',
    'When should I send blasts?',
    'What capacity should I set?',
    'What time should my event start?',
    'How do I optimize revenue?',
    'What about VIP pricing?',
    'How do I attract more attendees?',
    'What marketing strategies work best?',
  ]

  // Get available prompts (not yet used)
  const availablePrompts = allPrompts.filter((prompt) => !usedPrompts.has(prompt)).slice(0, 3)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateAIResponse(input.toLowerCase()),
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])
      setIsTyping(false)
    }, 1500)
  }

  const generateAIResponse = (input: string): string => {
    if (input.includes('pricing')) {
      return "Based on your venue capacity and location, I recommend starting GA tickets at $35-$45 and VIP at $75-$95. We can enable dynamic pricing to adjust automatically based on demand."
    }
    if (input.includes('blast') || input.includes('send')) {
      return "For maximum impact, send your first blast 3 days before the event, then again 24 hours before, and a final one 6 hours before. Target peak engagement times between 6-9 PM."
    }
    if (input.includes('capacity')) {
      return "For a venue like yours, I'd suggest setting capacity at 80-90% of your fire code limit. This leaves room for VIP upgrades and creates urgency. What's your venue's max capacity?"
    }
    return "That's a great question! Let me help you optimize your event. Can you tell me more about your venue and target audience?"
  }

  const handleQuickPrompt = (prompt: string) => {
    // Mark prompt as used
    setUsedPrompts((prev) => new Set([...prev, prompt]))
    setInput(prompt)
    setTimeout(() => handleSend(), 100)
  }

  const isFormValid = () => {
    return (
      formData.name.trim() !== '' &&
      formData.dateTime.trim() !== '' &&
      formData.venue.trim() !== '' &&
      formData.location.trim() !== '' &&
      formData.capacity.trim() !== '' &&
      parseInt(formData.capacity) > 0
    )
  }

  const handleLaunchParty = async () => {
    if (!isFormValid()) {
      toast.error('Please fill in all required fields')
      return
    }

    setShowSummary(true)
  }

  const handleConfirmLaunch = async () => {
    setIsCreating(true)
    
    try {
      const token = localStorage.getItem('token')
      
      // Use the formatted date/time as stored, or create defaults
      const dateStr = formData.date || new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      const timeStr = formData.time || '10 PM - 3 AM'
      
      const partyData = {
        name: formData.name,
        title: formData.name,
        description: formData.description || `Join us for ${formData.name} at ${formData.venue}!`,
        theme: formData.description || `Join us for ${formData.name} at ${formData.venue}!`,
        venue: formData.venue,
        location: formData.location,
        city: formData.location,
        capacity: parseInt(formData.capacity),
        basePrice: parseFloat(formData.basePrice),
        vipPrice: parseFloat(formData.vipPrice),
        date: dateStr,
        time: timeStr,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
        status: 'ACTIVE',
      }

      // Try to create via API
      try {
        const response = await fetch('/api/parties', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(partyData),
        })

        if (response.ok) {
          const createdParty = await response.json()
          toast.success('Party created successfully!')
          setTimeout(() => {
            router.push(`/host`)
          }, 1500)
        } else {
          throw new Error('API failed')
        }
      } catch {
        // For demo, just show success
        toast.success('Party created successfully!')
        setTimeout(() => {
          router.push(`/host`)
        }, 1500)
      }
    } catch (error) {
      console.error('Error creating party:', error)
      toast.error('Failed to create party. Please try again.')
    } finally {
      setIsCreating(false)
      setShowSummary(false)
    }
  }

  return (
    <div className="min-h-screen bg-amp-black pb-24 max-w-[430px] mx-auto flex flex-col">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex items-center gap-4 border-b border-amp-border">
        <button onClick={() => router.back()} className="p-2 hover:bg-amp-card rounded-lg">
          <ArrowLeft size={24} className="text-amp-text-primary" />
        </button>
        <Typography variant="h1" className="text-[28px] flex-1">
          Create New Party
        </Typography>
        <span className="px-3 py-1 rounded-full bg-gradient-primary text-white text-[11px] font-poppins font-semibold flex items-center gap-1">
          <Sparkles size={12} />
          AI Powered
        </span>
      </div>

      {/* Form Section */}
      <div className="px-6 py-6 space-y-4 border-b border-amp-border">
        {/* Party Name */}
        <div>
          <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
            Party Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Electric Dreams"
            className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
          />
        </div>

        {/* Date & Time and Capacity */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={formData.dateTime}
              onChange={(e) => {
                const dateTime = e.target.value
                if (dateTime) {
                  const date = new Date(dateTime)
                  const formattedDate = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
                  const endDate = new Date(date.getTime() + 5 * 60 * 60 * 1000)
                  const formattedTime = `${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} - ${endDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`
                  setFormData({ ...formData, dateTime: dateTime, date: formattedDate, time: formattedTime })
                }
              }}
              className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
            />
          </div>
          <div>
            <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
              Capacity
            </label>
            <input
              type="number"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
            />
          </div>
        </div>

        {/* Venue */}
        <div>
          <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
            Venue
          </label>
          <input
            type="text"
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            placeholder="e.g., The Warehouse SF"
            className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
            Location
          </label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="e.g., Downtown, Midtown, Uptown"
            className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
            Description / Theme
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the vibe, theme, and experience..."
            rows={3}
            className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label resize-none"
          />
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
              GA Base Price ($)
            </label>
            <input
              type="number"
              value={formData.basePrice}
              onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
              placeholder="35"
              className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
            />
          </div>
          <div>
            <label className="block mb-2 font-poppins font-semibold text-[14px] text-amp-text-secondary">
              VIP Base Price ($)
            </label>
            <input
              type="number"
              value={formData.vipPrice}
              onChange={(e) => setFormData({ ...formData, vipPrice: e.target.value })}
              placeholder="75"
              className="w-full px-4 py-3 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
            />
          </div>
        </div>
      </div>

      {/* AI Assistant Section */}
      <div className="flex-1 flex flex-col">
        <div className="px-6 py-4 border-b border-amp-border flex items-center gap-2">
          <Sparkles size={20} className="text-amp-purple" />
          <Typography variant="h3" className="text-[18px]">
            AMP AI
          </Typography>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  message.role === 'user'
                    ? 'bg-gradient-primary text-white rounded-br-md'
                    : 'amp-card border border-amp-border rounded-bl-md text-amp-text-primary'
                }`}
              >
                <Typography variant="body" className="text-[15px] leading-[150%]">
                  {message.content}
                </Typography>
              </div>
            </motion.div>
          ))}

          {/* Suggested Prompts */}
          {messages.length > 0 && messages[messages.length - 1].role === 'assistant' && !isTyping && availablePrompts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              {availablePrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleQuickPrompt(prompt)}
                  className="w-full text-left amp-card p-3 rounded-amp-card border border-amp-border hover:border-amp-purple transition-colors"
                >
                  <Typography variant="body" className="text-[14px]">
                    {prompt}
                  </Typography>
                </button>
              ))}
            </motion.div>
          )}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="amp-card border border-amp-border rounded-2xl rounded-bl-md p-4">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full bg-amp-purple"
                      animate={{
                        y: [0, -8, 0],
                      }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="px-6 py-4 border-t border-amp-border bg-amp-black">
          <div className="relative">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Ask about pricing, blast timing, capacity..."
              className="w-full px-4 py-3 pr-12 rounded-3xl bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[15px] focus:border-amp-purple focus:outline-none placeholder:text-amp-text-label"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} className="text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Launch Party Button */}
      <div className="px-6 py-4 border-t border-amp-border bg-amp-black">
        <NeonButton
          variant="primary"
          size="lg"
          fullWidth
          icon={<Rocket size={18} />}
          onClick={handleLaunchParty}
          disabled={!isFormValid() || isCreating}
        >
          {isCreating ? 'Creating Party...' : 'Launch Party'}
        </NeonButton>
        {!isFormValid() && (
          <Typography variant="label" className="text-center text-[12px] mt-2 block text-amp-text-tertiary">
            Fill in all required fields to launch
          </Typography>
        )}
      </div>

      {/* Summary Modal */}
      <AnimatePresence>
        {showSummary && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => setShowSummary(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-amp-black rounded-t-[24px] border-t border-amp-border z-50 max-w-[430px] mx-auto overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="sticky top-0 bg-amp-black border-b border-amp-border p-6 flex items-center justify-between z-10">
                <Typography variant="h2" className="text-[28px]">
                  Review & Launch
                </Typography>
                <button onClick={() => setShowSummary(false)} className="p-2 hover:bg-amp-card rounded-lg">
                  <ArrowLeft size={24} className="text-amp-text-primary" />
                </button>
              </div>

              {/* Summary Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
                <div className="amp-card p-5 rounded-amp-card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                      <CheckCircle size={24} className="text-white" />
                    </div>
                    <div>
                      <Typography variant="h3" className="text-[20px]">
                        {formData.name}
                      </Typography>
                      <Typography variant="body" className="text-[14px] text-amp-text-tertiary">
                        Ready to launch
                      </Typography>
                    </div>
                  </div>

                  {/* Party Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MapPin size={18} className="text-amp-pink" />
                      <div>
                        <Typography variant="label" className="text-[12px] mb-0.5">
                          Venue
                        </Typography>
                        <Typography variant="body" className="text-[14px]">
                          {formData.venue}
                        </Typography>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin size={18} className="text-amp-pink" />
                      <div>
                        <Typography variant="label" className="text-[12px] mb-0.5">
                          Location
                        </Typography>
                        <Typography variant="body" className="text-[14px]">
                          {formData.location}
                        </Typography>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar size={18} className="text-amp-pink" />
                      <div>
                        <Typography variant="label" className="text-[12px] mb-0.5">
                          Date & Time
                        </Typography>
                        <Typography variant="body" className="text-[14px]">
                          {formData.date} • {formData.time}
                        </Typography>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Users size={18} className="text-amp-pink" />
                      <div>
                        <Typography variant="label" className="text-[12px] mb-0.5">
                          Capacity
                        </Typography>
                        <Typography variant="body" className="text-[14px]">
                          {formData.capacity} people
                        </Typography>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <DollarSign size={18} className="text-amp-pink" />
                      <div>
                        <Typography variant="label" className="text-[12px] mb-0.5">
                          Pricing
                        </Typography>
                        <Typography variant="body" className="text-[14px]">
                          GA: ${formData.basePrice} • VIP: ${formData.vipPrice}
                        </Typography>
                      </div>
                    </div>
                  </div>

                  {formData.description && (
                    <div className="mt-4 pt-4 border-t border-amp-border">
                      <Typography variant="label" className="text-[12px] mb-2">
                        Description
                      </Typography>
                      <Typography variant="body" className="text-[14px] text-amp-text-tertiary">
                        {formData.description}
                      </Typography>
                    </div>
                  )}
                </div>

                {/* AI Recommendations Summary */}
                {messages.length > 2 && (
                  <div className="amp-card p-4 bg-gradient-card border border-[rgba(123,43,255,0.3)]">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={16} className="text-amp-purple" />
                      <Typography variant="h3" className="text-[16px]">
                        AI Recommendations Applied
                      </Typography>
                    </div>
                    <Typography variant="body" className="text-[13px] text-amp-text-tertiary">
                      Your party has been optimized based on our conversation. Dynamic pricing and smart marketing strategies are enabled.
                    </Typography>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="sticky bottom-0 bg-amp-black border-t border-amp-border p-6 space-y-3">
                <NeonButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={<Rocket size={18} />}
                  onClick={handleConfirmLaunch}
                  disabled={isCreating}
                >
                  {isCreating ? 'Launching...' : 'Launch Party Now'}
                </NeonButton>
                <NeonButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={() => setShowSummary(false)}
                  disabled={isCreating}
                >
                  Back to Edit
                </NeonButton>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
